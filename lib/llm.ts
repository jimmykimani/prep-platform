import OpenAI from 'openai';
import { z } from 'zod';

/**
 * LLM Client Wrapper
 * Handles OpenAI/Groq API calls with strict JSON validation and retry logic
 */

const provider = process.env.LLM_PROVIDER || 'openai';

// Initialize client based on provider
const getClient = () => {
    if (provider === 'groq') {
        return new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        });
    }

    return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY || 'not-provided-using-groq',
    });
};

const client = getClient();

// Model selection based on provider
const getModel = () => {
    if (provider === 'groq') {
        return 'llama-3.3-70b-versatile'; // Groq's best model for JSON
    }
    return 'gpt-4o-mini'; // OpenAI's efficient model
};

/**
 * Call LLM with strict JSON schema validation and repair logic
 */
export async function callLLMWithSchema<T>(
    systemPrompt: string,
    userPrompt: string,
    schema: z.ZodSchema<T>,
    maxRetries = 2
): Promise<T> {
    let lastError: Error | null = null;
    let rawResponse = '';

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

            if (attempt === 0) {
                // Initial attempt
                const finalSystemPrompt = provider === 'groq'
                    ? `${systemPrompt}\n\nIMPORTANT: Return ONLY valid JSON. Do not include any markdown formatting, backticks, or explanation. The response must start with '{' and end with '}'.`
                    : systemPrompt;

                messages.push({ role: 'system', content: finalSystemPrompt });
                messages.push({ role: 'user', content: userPrompt });
            } else {
                // Repair attempt (Requirement 7)
                messages.push({
                    role: 'system',
                    content: "You fix and output valid JSON only. Do not add any extra keys. Ensure it matches the given schema exactly."
                });
                messages.push({
                    role: 'user',
                    content: `The following content is supposed to be JSON but is invalid or does not match the schema.
Fix it to be valid JSON and match the schema exactly. Return JSON only.

BROKEN OUTPUT:
${rawResponse}

ERROR:
${lastError?.message}`
                });
            }

            const completion = await client.chat.completions.create({
                model: getModel(),
                messages,
                temperature: attempt === 0 ? 0.7 : 0.2, // Very low temperature for repair
                response_format: { type: 'json_object' }, // Force JSON mode
            });

            rawResponse = completion.choices[0]?.message?.content || '{}';

            // Parse and validate
            const parsed = JSON.parse(rawResponse);
            const validated = schema.parse(parsed);

            console.log('[LLM] Success on attempt', attempt + 1);
            return validated;
        } catch (error) {
            lastError = error as Error;
            console.error(`[LLM] Attempt ${attempt + 1} failed:`, error);

            if (attempt === maxRetries) {
                throw new Error(
                    `LLM failed after ${maxRetries + 1} attempts. Last error: ${lastError.message}`
                );
            }

            // Wait before retry
            await new Promise((resolve) => setTimeout(resolve, 500 * Math.pow(2, attempt)));
        }
    }

    throw new Error('Unexpected error in LLM call');
}

/**
 * Simple LLM call without schema validation
 */
export async function callLLM(
    systemPrompt: string,
    userPrompt: string,
    temperature = 0.7
): Promise<string> {
    const completion = await client.chat.completions.create({
        model: getModel(),
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ],
        temperature,
    });

    return completion.choices[0]?.message?.content || '';
}

/**
 * Get token count estimate (rough estimation)
 */
export function estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
}
