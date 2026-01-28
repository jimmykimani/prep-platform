import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const StartRequestSchema = z.object({
    track: z.enum(['frontend', 'fullstack']),
    level: z.enum(['mid', 'senior', 'junior']).default('mid'),
    focusAreas: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { track, level, focusAreas } = StartRequestSchema.parse(body);

        const session = await prisma.practiceSession.create({
            data: {
                track,
                level,
                selectedFocusAreas: focusAreas.join(','),
                status: 'active',
            },
        });

        return NextResponse.json({ sessionId: session.id });
    } catch (error) {
        console.error('[Prep API] Start session error:', error);
        return NextResponse.json({ error: 'Failed to start practice session' }, { status: 500 });
    }
}
