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
    } catch (error: any) {
        console.error('[Prep API] Start session error:', error);

        if (error.code === 'P2021') {
            console.error('[Prep API] CRITICAL: Practice Session table not found. Run `npx prisma db push`.');
            return NextResponse.json({ error: 'Database not initialized (Missing Tables)' }, { status: 500 });
        }

        return NextResponse.json({ error: 'Failed to start practice session', details: error.message }, { status: 500 });
    }
}
