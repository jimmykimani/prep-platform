import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const questions = await prisma.question.findMany();
    console.log(`Total questions: ${questions.length}`);
    if (questions.length > 0) {
        console.log('Sample question:', JSON.stringify(questions[0], null, 2));
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
