import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: questionId } = await params;
        const userId = 'prod-user-123'; // Hardcoded for MVP

        const [question, attempts] = await Promise.all([
            prisma.question.findUnique({ where: { id: questionId } }),
            prisma.practiceAttempt.findMany({
                where: { userId, questionId },
                orderBy: { createdAt: 'desc' }
            })
        ]);

        if (!question) {
            return NextResponse.json({ error: 'Question not found' }, { status: 404 });
        }

        return NextResponse.json({ question, attempts });
    } catch (error) {
        console.error('[Prep API] Question details error:', error);
        return NextResponse.json({ error: 'Failed to fetch question details' }, { status: 500 });
    }
}
