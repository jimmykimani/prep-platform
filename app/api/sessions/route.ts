import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
    try {
        // For MVP, return all sessions (in production, filter by userId from auth)
        const sessions = await prisma.interviewSession.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { turns: true },
                },
            },
        });

        return NextResponse.json({ sessions });
    } catch (error) {
        console.error('[API] List sessions error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
