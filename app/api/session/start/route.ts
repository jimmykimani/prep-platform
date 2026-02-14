import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const StartSessionSchema = z.object({
    track: z.enum(['frontend', 'fullstack']),
    level: z.enum(['mid', 'senior']),
    focusTags: z.array(z.string()).optional().default([]),
    userId: z.string().uuid().optional(),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { track, level, focusTags, userId } = StartSessionSchema.parse(body);

        const session = await prisma.interviewSession.create({
            data: {
                track,
                level,
                focusTags: focusTags.join(','),
                userId,
                status: 'in_progress',
            },
        });

        return NextResponse.json({ sessionId: session.id }, { status: 201 });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: 'Invalid request', details: error.issues }, { status: 400 });
        }

        // Prisma Error Handling
        if (error.code === 'P2021') {
            console.error('[API] CRITICAL: Interview Session table not found. Run `npx prisma db push`.');
            return NextResponse.json({ error: 'Database not initialized (Missing Tables)' }, { status: 500 });
        }
        if (error.code === 'P2002') {
            console.error('[API] Constraint violation:', error.meta);
            return NextResponse.json({ error: 'Data conflict' }, { status: 409 });
        }

        console.error('[API] Start session error:', error);
        return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
    }
}
