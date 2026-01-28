import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { evaluateAnswer } from '@/lib/evaluation-utils';
import { updateSkillProgress, updateReviewQueue } from '@/lib/learning';
import { z } from 'zod';

const SubmitAttemptSchema = z.object({
    questionId: z.string().uuid(),
    answerText: z.string(),
    code: z.string().optional(),
    timeSpentSeconds: z.number().optional(),
});

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: sessionId } = await params;
        const body = await req.json();
        const { questionId, answerText, code, timeSpentSeconds } = SubmitAttemptSchema.parse(body);

        const [session, question] = await Promise.all([
            prisma.practiceSession.findUnique({ where: { id: sessionId } }),
            prisma.question.findUnique({ where: { id: questionId } }),
        ]);

        if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 });

        const evaluation = await evaluateAnswer(session.track, session.level, question, answerText, code);

        // For now, use a constant user ID since full auth isn't implemented in the MVP
        const userId = session.userId || 'prod-user-123';

        // Ensure user exists (Fix for P2003 error)
        await prisma.user.upsert({
            where: { id: userId },
            update: {},
            create: { id: userId, name: 'Demo User' }
        });

        const attemptCountAtQuestion = await prisma.practiceAttempt.count({
            where: { userId, questionId }
        });

        const attempt = await prisma.practiceAttempt.create({
            data: {
                userId,
                sessionId,
                questionId,
                answerText,
                codeText: code,
                evaluationJson: evaluation as any,
                score: evaluation.score,
                timeSpentSeconds,
                attemptNumber: attemptCountAtQuestion + 1
            }
        });

        // Update learning stats
        await updateSkillProgress(userId, question, evaluation);
        await updateReviewQueue(userId, questionId, evaluation.score);

        return NextResponse.json({ attempt, evaluation });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: 'Invalid request', details: error.issues }, { status: 400 });
        }
        console.error('[Prep API] Submit attempt error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
