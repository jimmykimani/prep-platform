import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testNextQuestion(sessionId: string) {
    const session = await prisma.interviewSession.findUnique({
        where: { id: sessionId },
        include: {
            turns: {
                orderBy: { createdAt: 'desc' },
            },
        },
    });

    if (!session) {
        console.log('Session not found');
        return;
    }

    const answeredIds = session.turns.map((t) => t.questionId);
    const answeredTexts = session.turns.map((t) => t.questionTextSnapshot);

    console.log('Answered IDs:', answeredIds);
    console.log('Answered Texts:', answeredTexts);

    const candidates = await prisma.question.findMany({
        where: {
            status: 'active',
            id: { notIn: answeredIds },
            questionText: { notIn: answeredTexts },
            OR: [
                { track: session.track },
                { track: 'both' }
            ],
        },
        take: 5
    });

    console.log(`Found ${candidates.length} candidates.`);
    candidates.forEach(q => {
        console.log(`- ${q.id}: ${q.questionText}`);
    });

    const duplicates = candidates.filter(c => answeredTexts.includes(c.questionText));
    if (duplicates.length > 0) {
        console.log('FAIL: Found candidates with already answered text!');
    } else {
        console.log('SUCCESS: No candidates with already answered text found.');
    }
}

const sessionId = '6e6651ba-3f5e-4e2a-81fa-ea3c1b6f8774';
testNextQuestion(sessionId).catch(console.error).finally(() => prisma.$disconnect());
