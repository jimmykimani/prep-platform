import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { selectPrepQuestion } from '@/lib/learning';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: sessionId } = await params;

        const [session, attempts] = await Promise.all([
            prisma.practiceSession.findUnique({
                where: { id: sessionId },
            }),
            prisma.practiceAttempt.findMany({
                where: { sessionId },
                select: { questionId: true }
            })
        ]);

        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        const excludedIds = attempts.map((a: { questionId: string }) => a.questionId);

        const question = await selectPrepQuestion(session.userId, {
            track: session.track,
            level: session.level,
            focusAreas: session.selectedFocusAreas ? session.selectedFocusAreas.split(',') : [],
            excludeIds: excludedIds
        });

        if (!question) {
            return NextResponse.json({ error: 'No questions found matching criteria' }, { status: 404 });
        }

        return NextResponse.json(question);
    } catch (error) {
        console.error('[Prep API] Next question error:', error);
        return NextResponse.json({ error: 'Failed to fetch next question' }, { status: 500 });
    }
}
