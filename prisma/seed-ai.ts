import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';
import { z } from 'zod';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const prisma = new PrismaClient();

const provider = process.env.LLM_PROVIDER || 'openai';

const getClient = () => {
    if (provider === 'groq') {
        return new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1',
        });
    }
    return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
};

const client = getClient();

const getModel = () => {
    if (provider === 'groq') return 'llama-3.3-70b-versatile';
    return 'gpt-4o-mini';
};

const GeneratedQuestionSchema = z.object({
    category: z.enum(['conceptual', 'coding', 'reasoning']),
    difficulty: z.number().min(1).max(5),
    tags: z.array(z.string()),
    focusArea: z.string(),
    questionText: z.string(),
    rubricPoints: z.array(z.string()),
    modelAnswer: z.string(),
    starterCode: z.string().nullable().optional(),
    estimatedMinutes: z.number().default(10),
});

const GeneratedQuestionsListSchema = z.object({
    questions: z.array(GeneratedQuestionSchema),
});

async function callLLMSeeding(track: string, focusArea: string, count: number) {
    const systemPrompt = `You are a senior technical interviewer. Generate exactly ${count} high-quality interview questions for a ${track} role focusing on ${focusArea}.
    
    CRITICAL: You must return a JSON object with a "questions" key containing an array of objects.
    Each object must have these EXACT fields:
    - category: string (MUST be one of: "conceptual", "coding", "reasoning")
    - difficulty: number (1-5)
    - tags: array of strings
    - focusArea: string
    - questionText: string
    - rubricPoints: array of strings
    - modelAnswer: string
    - starterCode: string (optional, use null if not applicable)
    - estimatedMinutes: number
    
    Focus on senior-level depth (V8 internals, architectural trade-offs, production reliability).
    Return ONLY valid JSON.`;

    const userPrompt = `Generate ${count} questions for ${track} track with focus on ${focusArea}.`;

    const completion = await client.chat.completions.create({
        model: getModel(),
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
    });

    const content = completion.choices[0]?.message?.content || '{}';
    return GeneratedQuestionsListSchema.parse(JSON.parse(content));
}

async function seed() {
    console.log('--- MASSIVE AI SEEDING STARTED (100+ QUESTIONS PER AREA) ---');

    // Clear existing
    await prisma.turn.deleteMany();
    await prisma.interviewSession.deleteMany();
    await prisma.question.deleteMany();

    const config = [
        { track: 'frontend', area: 'JavaScript Internals', target: 20 },
        { track: 'frontend', area: 'React Architecture', target: 20 },
        { track: 'frontend', area: 'Browser Performance', target: 20 },
        { track: 'fullstack', area: 'System Design', target: 20 },
        { track: 'fullstack', area: 'Node.js Internals', target: 20 },
    ];

    const BATCH_SIZE = 10;

    for (const item of config) {
        console.log(`\n>>> STARTING AREA: ${item.area} (Target: ${item.target})`);
        const totalBatches = Math.ceil(item.target / BATCH_SIZE);

        for (let b = 0; b < totalBatches; b++) {
            console.log(`[${item.area}] Batch ${b + 1}/${totalBatches} starting...`);
            try {
                const result = await callLLMSeeding(item.track, item.area, BATCH_SIZE);

                const created = await Promise.all(
                    result.questions.map(q =>
                        prisma.question.create({
                            data: {
                                track: item.track,
                                focusArea: q.focusArea || item.area,
                                category: q.category,
                                difficulty: q.difficulty,
                                tags: q.tags.join(','),
                                questionText: q.questionText,
                                rubricPoints: q.rubricPoints.join('|'),
                                modelAnswer: q.modelAnswer,
                                starterCode: q.starterCode,
                                estimatedMinutes: q.estimatedMinutes,
                                status: 'active'
                            }
                        })
                    )
                );
                console.log(`[${item.area}] Batch ${b + 1} completed. Added ${created.length} questions.`);

                // Small sleep to avoid rate limits
                await new Promise(r => setTimeout(r, 1000));
            } catch (err) {
                console.error(`[${item.area}] Batch ${b + 1} failed:`, err);
            }
        }
    }

    console.log('\n--- MASSIVE SEEDING COMPLETED ---');
}

seed().catch(console.error).finally(() => prisma.$disconnect());
