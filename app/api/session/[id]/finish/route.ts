import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { callLLMWithSchema } from '@/lib/llm';
import { FinalReportSchema } from '@/lib/schemas';

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: sessionId } = await params;

        // Get session with all turns
        const session = await prisma.interviewSession.findUnique({
            where: { id: sessionId },
            include: {
                turns: {
                    include: { question: true },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        if (session.turns.length === 0) {
            return NextResponse.json({ error: 'No answers to evaluate' }, { status: 400 });
        }

        // Prepare turn summaries for LLM
        const turnSummaries = session.turns.map((turn, idx) => ({
            number: idx + 1,
            category: turn.question.category,
            questionText: turn.questionTextSnapshot,
            userAnswer: turn.userAnswerText,
            userCode: turn.userCode,
            evaluation: turn.evaluationJson,
        }));

        const systemPrompt = `You are generating a comprehensive technical interview report.

REQUIREMENTS:
- Aggregate evidence from all turns
- Be consistent with individual evaluations
- Identify mandatory vs good-to-have skills for ${session.level} ${session.track} role
- Provide actionable next steps with specific drills and resources
- Overall score should reflect aggregated performance
- Recommendation must be realistic (strong_yes/yes/lean_yes/lean_no/no)
- Return JSON only following the Final Report schema exactly

For ${session.track} ${session.level}:
MANDATORY SKILLS:
${session.track === 'frontend'
                ? '- JavaScript fundamentals\n- React core concepts\n- Web fundamentals\n- Performance awareness\n- Testing basics'
                : '- JavaScript fundamentals\n- React core concepts\n- Node.js/API design\n- Database basics\n- System design thinking'
            }

GOOD-TO-HAVE SKILLS:
- Advanced patterns
- Security knowledge
- Accessibility
- Framework comparisons
- Tooling expertise

SCHEMA EXPECTATIONS:
- questions_asked: Must be an array of objects, e.g. [{"category": "react", "question": "..."}]
- summary_of_answers: Must be an ARRAY of strings (bullet points), not a single paragraph.
- skills_to_assess: Array of top 5 relevant skills.
- mandatory_skills / good_to_have_skills: Array of objects with "meets", "partial", or "missing".
- overall_score: Integer 0-100.
- recommendation: Exactly one of: strong_yes, yes, lean_yes, lean_no, no.
- next_actions: Array of objects with "topic", "drills" (array), and "resources" (array).

JSON TEMPLATE EXAMPLE:
{
  "skills_to_assess": ["React", "JavaScript"],
  "questions_asked": [{"category": "frontend", "question": "..."}],
  "summary_of_answers": ["Candidate explained closures well.", "Struggled with Redux."],
  "mandatory_skills": [{"skill": "JS", "rating": "meets", "notes": "..."}],
  "good_to_have_skills": [{"skill": "TS", "rating": "partial", "notes": "..."}],
  "overall_score": 80,
  "recommendation": "yes",
  "next_actions": [{"topic": "State", "drills": ["..."], "resources": ["..."]}]
}`;

        const userPrompt = `
INTERVIEW DETAILS:
Track: ${session.track}
Level: ${session.level}
Focus Tags: ${session.focusTags || 'General'}
Total Questions: ${session.turns.length}

TURNS:
${turnSummaries.map((t) => `
---
Turn ${t.number}: ${t.category}
Q: ${t.questionText}
A: ${t.userAnswer.substring(0, 200)}...
${t.userCode ? `Code: ${t.userCode.substring(0, 100)}...` : ''}
Evaluation: Score ${(t.evaluation as any)?.score}, Skills: ${(t.evaluation as any)?.skill_tags?.join(', ')}, Gaps: ${(t.evaluation as any)?.gaps?.join('; ')}
`).join('\n')}

Generate the complete interview report.`;

        const report = await callLLMWithSchema(
            systemPrompt,
            userPrompt,
            FinalReportSchema
        );

        // Update session with report
        await prisma.interviewSession.update({
            where: { id: sessionId },
            data: {
                status: 'completed',
                completedAt: new Date(),
                overallScore: report.overall_score,
                recommendation: report.recommendation,
                reportJson: report as any,
            },
        });

        return NextResponse.json({
            report,
            overallScore: report.overall_score,
        });
    } catch (error) {
        console.error('[API] Finish session error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
