import { Question } from '@prisma/client';
import { callLLMWithSchema } from './llm';
import { EvaluationSchema } from './schemas';

export async function evaluateAnswer(
    track: string,
    level: string,
    question: Question,
    answerText: string,
    code?: string
) {
    const systemPrompt = `You are a senior technical interviewer and mentor evaluating a candidate for mid-level and senior Frontend and Fullstack roles.

You must:
- Evaluate the candidate answer against the rubric points.
- Be strict but fair.
- Return ONLY valid JSON that matches the schema exactly.
- Always include "ideal_answer" and "learning_v2" even if the answer is empty.
- Keep bullet arrays short and actionable.
- No links. No markdown. No extra keys. No additional commentary outside JSON.

Bullets constraints:
- ideal_answer arrays: max 6 bullets each, <= 20 words per bullet
- learning_v2.why_missed: 2–4 bullets
- learning_v2.senior_insight: 2–4 bullets
- learning_v2.quick_recap: exactly 3 bullets

For learning_v2.concept_breakdown.mental_model:
- This must be a VIVID REAL-WORLD ANALOGY.
- Do NOT use technical terms (e.g., don't say "stack", "context", "memory").
- Describe a physical scenario (e.g., a restaurant, a valet service, a construction site).
- Explain WHY it relates in 2-4 sentences of storytelling.

For coding_review:
- If not a coding question, set correctness/complexity to "n/a" and keep notes arrays empty.
- If code exists, evaluate correctness, complexity, edge cases, readability.

SCORING:
90-100: senior-level, complete, tradeoffs + practical details
70-89: solid, minor gaps
50-69: partial, notable omissions
1-49: weak/incorrect
0: blank/irrelevant

Return JSON only.`;

    const userPrompt = `TRACK: ${track}
LEVEL: ${level}

QUESTION:
${question.questionText}

CATEGORY:
${question.category}

DIFFICULTY:
${question.difficulty}/5

RUBRIC POINTS:
${question.rubricPoints.split('|').map((p, i) => `${i + 1}. ${p}`).join('\n')}

MODEL ANSWER:
${question.modelAnswer}

CANDIDATE ANSWER:
${answerText || '(NO ANSWER PROVIDED)'}

CANDIDATE CODE:
${code || '(NO CODE PROVIDED)'}

Return JSON exactly matching this schema (no extra keys):
{
  "score": number,
  "skill_tags": string[],
  "strengths": string[],
  "gaps": string[],
  "better_answer_outline": string[],
  "follow_ups": string[],
  "coding_review": {
    "correctness": "n/a" | "poor" | "fair" | "good" | "excellent",
    "complexity": "n/a" | "too_slow" | "acceptable" | "optimal",
    "edge_cases_missed": string[],
    "readability_notes": string[]
  },
  "ideal_answer": {
    "direct": string[],
    "deep_dive": string[],
    "practical_examples": string[],
    "common_mistakes": string[],
    "mini_drills": string[]
  },
  "learning_v2": {
    "why_missed": string[],
    "interview_ready_answer": string,
    "before_after": { "before": string, "after": string },
    "senior_insight": string[],
    "quick_recap": string[],
    "concept_breakdown": {
      "title": string,
      "essentials": string[],
      "mental_model": string,
      "code_example": string
    }
  }
}`;

    const evaluation = await callLLMWithSchema(
        systemPrompt,
        userPrompt,
        EvaluationSchema
    );

    // Quality Guardrails
    const processBullets = (bullets: string[], max: number) => {
        return Array.from(new Set(bullets))
            .map(b => b.trim())
            .filter(b => b.length > 0)
            .slice(0, max);
    };

    evaluation.ideal_answer.direct = processBullets(evaluation.ideal_answer.direct, 6);
    evaluation.ideal_answer.deep_dive = processBullets(evaluation.ideal_answer.deep_dive, 6);
    evaluation.ideal_answer.practical_examples = processBullets(evaluation.ideal_answer.practical_examples, 6);
    evaluation.ideal_answer.common_mistakes = processBullets(evaluation.ideal_answer.common_mistakes, 6);
    evaluation.ideal_answer.mini_drills = processBullets(evaluation.ideal_answer.mini_drills, 6);

    evaluation.learning_v2.why_missed = processBullets(evaluation.learning_v2.why_missed, 4);
    evaluation.learning_v2.senior_insight = processBullets(evaluation.learning_v2.senior_insight, 4);

    let recap = processBullets(evaluation.learning_v2.quick_recap, 5);
    if (recap.length > 3) {
        recap = recap.slice(0, 3);
    } else if (recap.length < 3) {
        const padding = ["Review core principles.", "Apply trade-off analysis.", "Analyze production patterns."];
        while (recap.length < 3) {
            recap.push(padding[recap.length]);
        }
    }
    evaluation.learning_v2.quick_recap = recap as [string, string, string];

    if (!evaluation.learning_v2.concept_breakdown) {
        evaluation.learning_v2.concept_breakdown = {
            title: question.category.replace('_', ' '),
            essentials: ["Understand the core syntax.", "Analyze the runtime behavior.", "Consider performance impacts."],
            mental_model: "Think of it as a specialized tool in your engineering kit.",
            code_example: "// Code example pending analysis..."
        };
    }

    return evaluation;
}
