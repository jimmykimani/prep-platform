import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { callLLMWithSchema } from '@/lib/llm';
import { z } from 'zod';

const GenerateRequestSchema = z.object({
    track: z.enum(['frontend', 'fullstack']),
    focusArea: z.string(),
    count: z.number().default(10),
});

const GeneratedQuestionSchema = z.object({
    category: z.enum(['conceptual', 'coding', 'reasoning']),
    difficulty: z.number().min(1).max(5),
    tags: z.array(z.string()),
    questionText: z.string(),
    rubricPoints: z.array(z.string()),
    modelAnswer: z.string(),
    starterCode: z.string().optional(),
    estimatedMinutes: z.number().default(10),
});

const GeneratedQuestionsListSchema = z.object({
    questions: z.array(GeneratedQuestionSchema),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { track, focusArea, count } = GenerateRequestSchema.parse(body);

        const systemPrompt = `You are an expert technical interviewer at a top-tier tech company (FAANG/Big Tech).
Your task is to generate high-quality technical interview questions for the ${track} track focused on ${focusArea}.

Each question must:
- Be industry-accurate and challenging
- Include a specific, detailed rubric
- Include a comprehensive model answer
- Be relevant for 2026 standards

Return JSON following the schema exactly:
{
  "questions": [
    {
      "category": "conceptual" | "coding" | "reasoning",
      "difficulty": 1-5,
      "tags": ["..."],
      "questionText": "...",
      "rubricPoints": ["Point 1", "Point 2"],
      "modelAnswer": "...",
      "starterCode": "...",
      "estimatedMinutes": 10
    }
  ]
}`;

        const userPrompt = `Generate ${count} diverse and deep questions for ${track} track with focus on ${focusArea}. 
Focus on 2026 industry standards, deep JavaScript internals, and architectural trade-offs.`;

        const response = await callLLMWithSchema(
            systemPrompt,
            userPrompt,
            GeneratedQuestionsListSchema
        );

        // Store as DRAFT (Requirement 5)
        const createdQuestions = await Promise.all(
            response.questions.map(q =>
                prisma.question.create({
                    data: {
                        track,
                        focusArea,
                        category: q.category,
                        difficulty: q.difficulty,
                        tags: q.tags.join(','),
                        questionText: q.questionText,
                        rubricPoints: q.rubricPoints.join('|'),
                        modelAnswer: q.modelAnswer,
                        starterCode: q.starterCode,
                        status: 'draft', // Critical requirement
                        estimatedMinutes: q.estimatedMinutes,
                    }
                })
            )
        );

        return NextResponse.json({
            success: true,
            count: createdQuestions.length,
            message: `${createdQuestions.length} questions generated as DRAFT.`
        });

    } catch (error) {
        console.error('[Admin] Generation error:', error);
        return NextResponse.json({ error: 'Failed to generate questions' }, { status: 500 });
    }
}
