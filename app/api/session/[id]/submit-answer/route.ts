import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { evaluateAnswer } from '@/lib/evaluation-utils';
import { z } from 'zod';

const SubmitAnswerSchema = z.object({
    questionId: z.string().uuid(),
    answerText: z.string(),
    code: z.string().optional(),
});

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: sessionId } = await params;
        const body = await req.json();
        const { questionId, answerText, code } = SubmitAnswerSchema.parse(body);

        // Get session and question
        const [session, question] = await Promise.all([
            prisma.interviewSession.findUnique({ where: { id: sessionId } }),
            prisma.question.findUnique({ where: { id: questionId } }),
        ]);

        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        if (!question) {
            return NextResponse.json({ error: 'Question not found' }, { status: 404 });
        }

        const evaluation = await evaluateAnswer(session.track, session.level, question, answerText, code);


        // Create turn record
        const turn = await prisma.turn.create({
            data: {
                sessionId,
                questionId,
                questionTextSnapshot: question.questionText,
                userAnswerText: answerText,
                userCode: code,
                evaluationJson: evaluation as any,
            },
        });

        return NextResponse.json({ evaluation });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: 'Invalid request', details: error.issues }, { status: 400 });
        }
        console.error('[API] Submit answer error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
