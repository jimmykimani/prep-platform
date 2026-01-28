import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await prisma.interviewSession.findUnique({
            where: { id },
            include: {
                turns: {
                    include: { question: true },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        return NextResponse.json({ session });
    } catch (error) {
        console.error('[API] Get session error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
