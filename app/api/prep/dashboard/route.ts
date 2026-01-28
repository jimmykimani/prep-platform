import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateStreak } from '@/lib/learning';

export async function GET(req: NextRequest) {
    try {
        const userId = 'prod-user-123'; // Hardcoded for MVP

        // Ensure user exists
        await prisma.user.upsert({
            where: { id: userId },
            update: {},
            create: { id: userId, name: 'Demo User' }
        });

        const [streak, totalAttempts, avgScoreData, skillProgress, dueToday] = await Promise.all([
            calculateStreak(userId),
            prisma.practiceAttempt.count({ where: { userId } }),
            prisma.practiceAttempt.aggregate({
                where: { userId },
                _avg: { score: true }
            }),
            prisma.skillProgress.findMany({
                where: { userId },
                orderBy: { averageScore: 'asc' }
            }),
            prisma.reviewQueueItem.findMany({
                where: {
                    userId,
                    dueAt: { lte: new Date() }
                },
                include: { question: true }
            })
        ]);

        const weakestArea = skillProgress.length > 0 ? skillProgress[0] : null;

        return NextResponse.json({
            stats: {
                streak,
                attempts: totalAttempts,
                avgScore: avgScoreData._avg.score || 0,
                weakestArea: weakestArea?.focusArea || 'None yet'
            },
            mastery: skillProgress,
            dueToday,
            recommendations: skillProgress.slice(0, 3) // Top 3 weakest as recommendations
        });
    } catch (error) {
        console.error('[Prep API] Dashboard data error:', error);
        return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
    }
}
