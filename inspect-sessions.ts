import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const sessions = await prisma.interviewSession.findMany({
        include: {
            turns: {
                orderBy: { createdAt: 'desc' },
            }
        },
        orderBy: { createdAt: 'desc' },
        take: 5
    });

    console.log('Recent Sessions:');
    sessions.forEach(s => {
        console.log(`\nSession ID: ${s.id}`);
        console.log(`Track: ${s.track}, Level: ${s.level}`);
        console.log(`Turns: ${s.turns.length}`);
        s.turns.forEach((t, i) => {
            console.log(`  Turn ${i + 1}: Question ID ${t.questionId}`);
        });
    });
}

main().catch(console.error).finally(() => prisma.$disconnect());
