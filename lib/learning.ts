import { Question } from '@prisma/client';
import { prisma } from './prisma';

export type MasteryLevel = 'beginner' | 'developing' | 'proficient' | 'strong' | 'interview_ready';

export function calculateMasteryLevel(score: number): MasteryLevel {
    if (score < 45) return 'beginner';
    if (score < 65) return 'developing';
    if (score < 80) return 'proficient';
    if (score < 90) return 'strong';
    return 'interview_ready';
}

export function calculateConfidence(attemptsCount: number): 'low' | 'medium' | 'high' {
    if (attemptsCount < 3) return 'low';
    if (attemptsCount < 7) return 'medium';
    return 'high';
}

export function calculateTrend(lastScore: number, ema: number): 'improving' | 'stable' | 'declining' {
    const diff = lastScore - ema;
    if (diff > 5) return 'improving';
    if (diff < -5) return 'declining';
    return 'stable';
}

/**
 * Update SkillProgress after an attempt
 */
export async function updateSkillProgress(userId: string, question: Question, evaluation: any) {
    const score = evaluation.score;
    const focusArea = question.focusArea;
    const category = question.category;
    const track = question.track;

    const existing = await prisma.skillProgress.findUnique({
        where: {
            userId_focusArea_category: {
                userId,
                focusArea,
                category,
            },
        }
    });

    let newEma = score;
    let attemptsCount = 1;

    if (existing) {
        // ema = 0.7 * oldEma + 0.3 * newScore
        newEma = 0.7 * existing.averageScore + 0.3 * score;
        attemptsCount = existing.attemptsCount + 1;
    }

    return await prisma.skillProgress.upsert({
        where: {
            userId_focusArea_category: {
                userId,
                focusArea,
                category,
            },
        },
        update: {
            averageScore: newEma,
            lastScore: score,
            attemptsCount,
            lastPracticedAt: new Date(),
            masteryLevel: calculateMasteryLevel(newEma),
        },
        create: {
            userId,
            track,
            focusArea,
            category,
            averageScore: newEma,
            lastScore: score,
            attemptsCount,
            lastPracticedAt: new Date(),
            masteryLevel: calculateMasteryLevel(newEma),
        },
    });
}

/**
 * Update Review Queue (Spaced Repetition)
 */
export async function updateReviewQueue(userId: string, questionId: string, score: number) {
    let intervalDays = 1;

    if (score < 60) intervalDays = 2;
    else if (score < 80) intervalDays = 5;
    else if (score < 85) intervalDays = 10;
    else {
        // If score >= 85, check if this is the second time achieving >= 85
        const highScores = await prisma.practiceAttempt.count({
            where: {
                userId,
                questionId,
                score: { gte: 85 }
            }
        });

        intervalDays = highScores >= 2 ? 21 : 10;
    }

    const dueAt = new Date();
    dueAt.setDate(dueAt.getDate() + intervalDays);

    return await prisma.reviewQueueItem.upsert({
        where: {
            userId_questionId: { userId, questionId },
        },
        update: {
            dueAt,
            intervalDays,
            reason: score < 60 ? 'low_score' : 'weak_area',
        },
        create: {
            userId,
            questionId,
            dueAt,
            intervalDays,
            reason: score < 60 ? 'low_score' : 'weak_area',
        },
    });
}

/**
 * Calculate Streak
 */
export async function calculateStreak(userId: string): Promise<number> {
    const attempts = await prisma.practiceAttempt.findMany({
        where: { userId },
        select: { createdAt: true },
        orderBy: { createdAt: 'desc' }
    });

    if (attempts.length === 0) return 0;

    const uniqueDays = new Set<string>();
    attempts.forEach((a: { createdAt: Date }) => {
        uniqueDays.add(a.createdAt.toISOString().split('T')[0]);
    });

    const sortedDays = Array.from(uniqueDays).sort((a, b) => b.localeCompare(a));

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // If no attempt today or yesterday, streak is broken
    if (sortedDays[0] !== today && sortedDays[0] !== yesterdayStr) {
        return 0;
    }

    let streak = 0;
    let currentDate = new Date(sortedDays[0]);

    for (const dayStr of sortedDays) {
        const dayDate = new Date(dayStr);
        const diffDays = Math.floor((currentDate.getTime() - dayDate.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays <= 1) {
            streak++;
            currentDate = dayDate;
        } else {
            break;
        }
    }

    return streak;
}

/**
 * Select questions for Prep Mode
 */
export async function selectPrepQuestion(
    userId: string | null,
    options: { track: string; level: string; focusAreas: string[]; excludeIds?: string[] }
) {
    const { excludeIds = [] } = options;

    // 1. Check review queue if userId is provided
    if (userId) {
        const dueReview = await prisma.reviewQueueItem.findFirst({
            where: {
                userId,
                dueAt: { lte: new Date() },
                questionId: { notIn: excludeIds },
                question: {
                    track: { in: [options.track, 'both'] },
                    focusArea: options.focusAreas.length > 0 ? { in: options.focusAreas } : undefined
                }
            },
            include: { question: true },
            orderBy: { dueAt: 'asc' }
        });

        if (dueReview) return dueReview.question;

        // 2. weakest focus areas
        const weakestSkills = await prisma.skillProgress.findMany({
            where: {
                userId,
                track: options.track,
                focusArea: options.focusAreas.length > 0 ? { in: options.focusAreas } : undefined
            },
            orderBy: { averageScore: 'asc' },
            take: 3
        });

        for (const skill of weakestSkills) {
            const question = await prisma.question.findFirst({
                where: {
                    id: { notIn: excludeIds },
                    track: { in: [options.track, 'both'] },
                    focusArea: skill.focusArea,
                    status: 'active'
                }
            });
            if (question) return question;
        }
    }

    // 3. Random but balanced from selected focus areas
    const count = await prisma.question.count({
        where: {
            id: { notIn: excludeIds },
            track: { in: [options.track, 'both'] },
            focusArea: options.focusAreas.length > 0 ? { in: options.focusAreas } : undefined,
            status: 'active'
        }
    });

    if (count > 0) {
        const skip = Math.floor(Math.random() * count);
        const randomQuestion = await prisma.question.findFirst({
            where: {
                id: { notIn: excludeIds },
                track: { in: [options.track, 'both'] },
                focusArea: options.focusAreas.length > 0 ? { in: options.focusAreas } : undefined,
                status: 'active'
            },
            skip
        });
        if (randomQuestion) return randomQuestion;
    }

    // Fallback to any active question not attempted
    return await prisma.question.findFirst({
        where: {
            status: 'active',
            id: { notIn: excludeIds }
        }
    });
}

