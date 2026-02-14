import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { callLLMWithSchema } from '@/lib/llm';
import { NextQuestionSelectionSchema } from '@/lib/schemas';

export async function POST(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    let sId = "unknown";
    try {
        const { id: sessionId } = await context.params;
        sId = sessionId;

        const session = await prisma.interviewSession.findUnique({
            where: { id: sessionId },
            include: {
                turns: {
                    include: { question: true },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        const answeredIds = session.turns.map((t) => t.questionId);
        const answeredTexts = session.turns.map((t) => t.questionTextSnapshot);
        const focusAreas = session.focusTags
            ? session.focusTags.split(',').map(s => s.trim()).filter(Boolean)
            : [];

        // 1. Fetch Candidate Questions (Industry-accurate filtering)
        let candidates = await prisma.question.findMany({
            where: {
                status: 'active',
                id: { notIn: answeredIds },
                questionText: { notIn: answeredTexts },
                OR: [
                    { track: session.track },
                    { track: 'both' }
                ],
                ...(focusAreas.length > 0 ? {
                    focusArea: { in: focusAreas }
                } : {})
            },
            take: 15,
            orderBy: { createdAt: 'desc' }
        });

        // Safe fallback if target focus area questions are exhausted or missing
        if (candidates.length === 0) {
            candidates = await prisma.question.findMany({
                where: {
                    status: 'active',
                    id: { notIn: answeredIds },
                    questionText: { notIn: answeredTexts },
                    OR: [
                        { track: session.track },
                        { track: 'both' }
                    ]
                },
                take: 12
            });
        }

        if (candidates.length === 0) {
            return NextResponse.json({ error: 'No more questions available' }, { status: 404 });
        }

        // Aggregate recent performance gaps for LLM context
        const recentGaps = session.turns
            .slice(0, 3)
            .map((t: any) => t.evaluationJson?.gaps || [])
            .flat();

        // 2. Safe AI Selection
        const systemPrompt = `You are a senior technical interviewer. Choose exactly ONE questionId from candidates.
Rules:
- Balance category coverage
- Target candidate weaknesses based on RECENT GAPS
- Match level difficulty (${session.level})
- Avoid repeats
Return JSON only:
{ "questionId": "...", "reason": "...", "difficulty": number }`;

        const userPrompt = `TRACK: ${session.track}
LEVEL: ${session.level}
FOCUS: ${focusAreas.join(', ')}
RECENT GAPS: ${recentGaps.join(', ') || 'None'}
CANDIDATES: ${JSON.stringify(candidates.map(q => ({
            id: q.id,
            category: q.category,
            difficulty: q.difficulty,
            focusArea: q.focusArea,
            text: q.questionText.substring(0, 100) + '...'
        })))}`;

        let selection;
        try {
            selection = await callLLMWithSchema(
                systemPrompt,
                userPrompt,
                NextQuestionSelectionSchema
            );
        } catch (llmError: any) {
            console.error(`[Selector] ${sId} - LLM Selection failed, using first-match fallback:`, llmError.message);
            selection = {
                questionId: candidates[0].id,
                reason: 'Fallback selection due to AI timeout/error.',
                difficulty: candidates[0].difficulty
            };
        }

        const selectedQuestion = candidates.find((q) => q.id === selection.questionId) || candidates[0];

        return NextResponse.json({
            questionId: selectedQuestion.id,
            questionText: selectedQuestion.questionText,
            category: selectedQuestion.category,
            difficulty: selectedQuestion.difficulty,
            starterCode: selectedQuestion.starterCode,
            reason: selection.reason,
            estimatedMinutes: selectedQuestion.estimatedMinutes,
        });

    } catch (err: any) {
        console.error(`[Selector] ${sId} - CRITICAL FAILURE:`, err);

        // Prisma Error Handling
        if (err.code === 'P2021') {
            console.error('[API] CRITICAL: Table not found during question selection.');
            return NextResponse.json({ error: 'Database not initialized (Missing Tables)' }, { status: 500 });
        }

        return NextResponse.json({
            error: 'Internal server error',
            details: err.message,
            sessionId: sId
        }, { status: 500 });
    }
}
