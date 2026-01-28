import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
    try {
        const userId = 'prod-user-123'; // Hardcoded for MVP

        const [skillProgress, attempts] = await Promise.all([
            prisma.skillProgress.findMany({
                where: { userId },
                orderBy: { averageScore: 'desc' }
            }),
            prisma.practiceAttempt.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: 50
            })
        ]);

        const strengths = skillProgress.filter(s => s.averageScore >= 80);
        const weaknesses = skillProgress.filter(s => s.averageScore < 60);

        // Simple plan generation logic
        const plan = weaknesses.length > 0
            ? weaknesses.map(w => `Focus on ${w.focusArea} (${w.category}) drills.`)
            : ["Excellent progress! Try increasing the difficulty or exploring new tracks."];

        return NextResponse.json({
            mastery: skillProgress,
            strengths,
            weaknesses,
            plan,
            totalAttempts: attempts.length,
            scoreTrend: attempts.map(a => ({ score: a.score, date: a.createdAt }))
        });
    } catch (error) {
        console.error('[Prep API] Report error:', error);
        return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
    }
}
