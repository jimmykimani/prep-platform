import { z } from 'zod';

/**
 * Coding Review Schema
 */
export const CodingReviewSchema = z.object({
    correctness: z.enum(['n/a', 'poor', 'fair', 'good', 'excellent']),
    complexity: z.enum(['n/a', 'too_slow', 'acceptable', 'optimal']),
    edge_cases_missed: z.array(z.string()),
    readability_notes: z.array(z.string()),
});

export type CodingReview = z.infer<typeof CodingReviewSchema>;

/**
 * Ideal Answer Schema (Detailed)
 */
export const IdealAnswerSchema = z.object({
    direct: z.array(z.string()),
    deep_dive: z.array(z.string()),
    practical_examples: z.array(z.string()),
    common_mistakes: z.array(z.string()),
    mini_drills: z.array(z.string()),
});

export type IdealAnswer = z.infer<typeof IdealAnswerSchema>;

/**
 * Learning V2 Schema (Requirement 3)
 */
export const LearningV2Schema = z.object({
    why_missed: z.array(z.string()),
    interview_ready_answer: z.string().min(10),
    before_after: z.object({
        before: z.string(),
        after: z.string(),
    }),
    senior_insight: z.array(z.string()),
    quick_recap: z.array(z.string()).length(3), // Exactly 3 items per requirement
    concept_breakdown: z.object({
        title: z.string(),
        essentials: z.array(z.string()),
        mental_model: z.string(),
        code_example: z.string().optional(),
    }).optional(),
});

export type LearningV2 = z.infer<typeof LearningV2Schema>;

/**
 * Evaluation JSON Schema
 */
export const EvaluationSchema = z.object({
    score: z.number().min(0).max(100),
    skill_tags: z.array(z.string()),
    strengths: z.array(z.string()),
    gaps: z.array(z.string()),
    better_answer_outline: z.array(z.string()),
    follow_ups: z.array(z.string()),
    coding_review: CodingReviewSchema,
    ideal_answer: IdealAnswerSchema,
    learning_v2: LearningV2Schema,
});

export type Evaluation = z.infer<typeof EvaluationSchema>;

/**
 * Mandatory Skill Schema
 */
export const MandatorySkillSchema = z.object({
    skill: z.string(),
    rating: z.enum(['meets', 'partial', 'missing']),
    notes: z.string(),
});

export type MandatorySkill = z.infer<typeof MandatorySkillSchema>;

/**
 * Good to Have Skill Schema
 */
export const GoodToHaveSkillSchema = z.object({
    skill: z.string(),
    rating: z.enum(['meets', 'partial', 'missing']),
    notes: z.string(),
});

export type GoodToHaveSkill = z.infer<typeof GoodToHaveSkillSchema>;

/**
 * Question Asked Schema
 */
export const QuestionAskedSchema = z.object({
    category: z.string(),
    question: z.string(),
});

export type QuestionAsked = z.infer<typeof QuestionAskedSchema>;

/**
 * Next Action Schema
 */
export const NextActionSchema = z.object({
    topic: z.string(),
    drills: z.array(z.string()),
    resources: z.array(z.string()),
});

export type NextAction = z.infer<typeof NextActionSchema>;

/**
 * Final Report JSON Schema
 */
export const FinalReportSchema = z.object({
    skills_to_assess: z.array(z.string()),
    questions_asked: z.array(QuestionAskedSchema),
    summary_of_answers: z.array(z.string()),
    mandatory_skills: z.array(MandatorySkillSchema),
    good_to_have_skills: z.array(GoodToHaveSkillSchema),
    overall_score: z.number().min(0).max(100),
    recommendation: z.enum(['strong_yes', 'yes', 'lean_yes', 'lean_no', 'no']),
    next_actions: z.array(NextActionSchema),
});

export type FinalReport = z.infer<typeof FinalReportSchema>;

/**
 * Next Question Selection Schema
 */
export const NextQuestionSelectionSchema = z.object({
    questionId: z.string(), // Relaxed to string for resilience
    reason: z.string(),
    difficulty: z.number().min(1).max(5).optional(),
});

export type NextQuestionSelection = z.infer<typeof NextQuestionSelectionSchema>;
