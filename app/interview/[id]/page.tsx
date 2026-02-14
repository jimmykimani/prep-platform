'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Editor from '@monaco-editor/react';
import {
    ChevronRight, Brain, Code2, AlertCircle, ArrowRight, CheckCircle2,
    XCircle, Lightbulb, Zap, BookOpen, Target, Settings2, Sparkles, GraduationCap,
    Copy, Check, ArrowDown, History, BarChart3, ShieldCheck, RefreshCcw,
    ZapIcon, LayoutDashboard, MessageSquareQuote
} from 'lucide-react';

type IdealAnswer = {
    direct: string[];
    deep_dive: string[];
    practical_examples: string[];
    common_mistakes: string[];
    mini_drills: string[];
};

type LearningV2 = {
    why_missed: string[];
    interview_ready_answer: string;
    before_after: { before: string, after: string };
    senior_insight: string[];
    quick_recap: string[];
    concept_breakdown?: {
        title: string;
        essentials: string[];
        mental_model: string;
        code_example?: string;
    };
};

type Evaluation = {
    score: number;
    skill_tags: string[];
    strengths: string[];
    gaps: string[];
    better_answer_outline: string[];
    follow_ups: string[];
    coding_review: {
        correctness: string;
        complexity: string;
        edge_cases_missed: string[];
        readability_notes: string[];
    };
    ideal_answer: IdealAnswer;
    learning_v2: LearningV2;
};

type Question = {
    questionId: string;
    questionText: string;
    category: string;
    difficulty: number;
    starterCode?: string;
    reason?: string;
};

export default function InterviewPage() {
    const params = useParams();
    const router = useRouter();
    const sessionId = params.id as string;
    const scrollRef = useRef<HTMLDivElement>(null);

    const [question, setQuestion] = useState<Question | null>(null);
    const [answerText, setAnswerText] = useState('');
    const [code, setCode] = useState('');
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
    const [loading, setLoading] = useState(false);
    const [questionCount, setQuestionCount] = useState(0);
    const [copied, setCopied] = useState(false);

    // Learning Mode
    const [learningMode, setLearningMode] = useState(false);
    const [activeTab, setActiveTab] = useState('feedback');

    useEffect(() => {
        const savedMode = localStorage.getItem('learningMode');
        if (savedMode === 'true') {
            setLearningMode(true);
        }
    }, []);

    const toggleLearningMode = () => {
        const newMode = !learningMode;
        setLearningMode(newMode);
        localStorage.setItem('learningMode', String(newMode));
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const fetchNextQuestion = async () => {
        setLoading(true);
        setEvaluation(null);
        setAnswerText('');
        setActiveTab('feedback');

        try {
            const res = await fetch(`/api/session/${sessionId}/next-question`, {
                method: 'POST',
            });

            if (!res.ok) {
                if (res.status === 404) {
                    await finishInterview();
                    return;
                }
                const errorData = await res.json().catch(() => ({}));
                const errorMessage = errorData.details || errorData.error || 'Failed to fetch question';
                throw new Error(errorMessage);
            }

            const data = await res.json();
            setQuestion(data);
            setCode(data.starterCode || '// Write your code here\n');
            setQuestionCount((prev) => prev + 1);

            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error: any) {
            console.error(error);
            alert(error.message || 'Failed to load next question');
        } finally {
            setLoading(false);
        }
    };

    const submitAnswer = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/session/${sessionId}/submit-answer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    questionId: question?.questionId,
                    answerText,
                    code: code !== (question?.starterCode || '// Write your code here\n') ? code : undefined,
                }),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || errData.details || 'Failed to submit answer');
            }

            const { evaluation: evalData } = await res.json();
            setEvaluation(evalData);

            // Auto open "Answer Upgrade" if learning mode is ON
            if (learningMode) {
                setActiveTab('upgrade');
            }

            setTimeout(() => {
                scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } catch (error: any) {
            console.error(error);
            alert(error.message || 'Failed to submit answer');
        } finally {
            setLoading(false);
        }
    };

    const finishInterview = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/session/${sessionId}/finish`, {
                method: 'POST',
            });

            if (!res.ok) throw new Error('Failed to finish interview');

            router.push(`/report/${sessionId}`);
        } catch (error) {
            console.error(error);
            alert('Failed to finish interview');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNextQuestion();
    }, []);

    const progress = Math.min((questionCount / 8) * 100, 100);

    // Calculate Clarity Mock Confidence Score (0-5)
    const confidenceScore = evaluation ? Math.min(Math.floor(evaluation.score / 20) + 1, 5) : 0;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
            {/* Header / Nav */}
            <div className="sticky top-0 z-50 glass-panel border-x-0 border-t-0 py-4 px-4 md:px-6 mb-8 flex justify-between items-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <div className="bg-blue-600 p-2 rounded-lg cursor-pointer" onClick={() => router.push('/')}>
                        <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="font-bold text-lg leading-none">AI Technical Interview</h2>
                        <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase mt-1">Mentor Edition v2</p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={toggleLearningMode}
                        className={`hidden sm:flex gap-2 transition-all rounded-full px-4 ${learningMode ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600' : 'text-slate-500'}`}
                    >
                        <GraduationCap className="w-4 h-4" />
                        Mentor Mode: {learningMode ? 'ON' : 'OFF'}
                    </Button>

                    <div className="hidden md:flex flex-col items-end w-40 space-y-1">
                        <div className="flex justify-between w-full text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            <span>Round {questionCount} of 8</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5 w-full bg-slate-200 dark:bg-slate-800" />
                    </div>
                    <Button onClick={finishInterview} variant="ghost" className="text-slate-400 hover:text-red-500 font-bold text-xs uppercase tracking-widest">
                        Exit
                    </Button>
                </div>
            </div>

            <main className="container mx-auto px-4 max-w-5xl">
                {!question && loading ? (
                    <div className="flex flex-col items-center justify-center py-40">
                        <div className="relative">
                            <Brain className="w-16 h-16 text-blue-500 mb-4 animate-bounce" />
                            <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
                        </div>
                        <h2 className="text-2xl font-black tracking-tight text-slate-800 dark:text-slate-200">Generating the next challenge...</h2>
                        <p className="text-slate-500 font-medium mt-2">The mentor is analyzing your gaps...</p>
                    </div>
                ) : question && (
                    <div className="space-y-8 animate-in duration-500 slide-in-from-bottom-4">
                        {/* Question Card */}
                        <Card className="glass-panel border-0 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600 transition-all group-hover:w-2"></div>
                            <CardHeader className="pb-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex gap-2">
                                        <Badge variant="secondary" className="bg-blue-600/10 text-blue-600 dark:text-blue-400 capitalize font-black px-3 py-1 text-[10px]">
                                            {question.category.replace('_', ' ')}
                                        </Badge>
                                        <Badge variant="outline" className="font-bold text-[10px] border-slate-200 dark:border-slate-800">
                                            Difficulty {question.difficulty}/5
                                        </Badge>
                                    </div>
                                    <Badge variant="outline" className="text-[10px] font-bold opacity-50">#Q-{question.questionId.substring(0, 4)}</Badge>
                                </div>
                                <CardTitle className="text-2xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
                                    {question.questionText}
                                </CardTitle>
                            </CardHeader>
                        </Card>

                        {/* Input Area */}
                        {!evaluation ? (
                            <div className="grid gap-6">
                                <Card className="glass-card border-slate-200 dark:border-slate-800">
                                    <CardHeader className="pb-3 flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-400">Your Technical Response</CardTitle>
                                            <CardDescription className="text-[10px] font-medium text-slate-500 mt-1 uppercase">Be specific about trade-offs and edge cases.</CardDescription>
                                        </div>
                                        <div className="bg-blue-500/10 p-2 rounded-full">
                                            <MessageSquareQuote className="w-4 h-4 text-blue-500" />
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <Textarea
                                            value={answerText}
                                            onChange={(e) => setAnswerText(e.target.value)}
                                            placeholder="Example: I would use a Map here instead of an Object because... however, we should consider..."
                                            className="min-h-[250px] text-lg font-medium bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white border-slate-200 dark:border-slate-800 focus:ring-blue-500/20 transition-all resize-none"
                                        />
                                    </CardContent>
                                </Card>

                                {question.category === 'coding' && (
                                    <Card className="glass-card overflow-hidden border-slate-200 dark:border-slate-800 shadow-xl">
                                        <CardHeader className="py-4 border-b bg-slate-50 dark:bg-slate-900/50 flex flex-row items-center justify-between">
                                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                                <Code2 className="w-4 h-4 text-purple-500" /> Implementation Playground
                                            </CardTitle>
                                            <Badge variant="outline" className="text-[10px] font-mono">JS / TS</Badge>
                                        </CardHeader>
                                        <CardContent className="p-0">
                                            <Editor
                                                height="400px"
                                                defaultLanguage="javascript"
                                                value={code}
                                                onChange={(value) => setCode(value || '')}
                                                theme="vs-dark"
                                                options={{
                                                    minimap: { enabled: false },
                                                    fontSize: 16,
                                                    fontFamily: 'var(--font-geist-mono)',
                                                    scrollBeyondLastLine: false,
                                                    padding: { top: 20 },
                                                    lineNumbers: 'on',
                                                    roundedSelection: true,
                                                }}
                                            />
                                        </CardContent>
                                    </Card>
                                )}

                                <Button
                                    onClick={submitAnswer}
                                    disabled={loading || (answerText.length === 0 && !code)}
                                    className="h-20 text-xl font-black bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-2xl shadow-blue-500/20 group relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99]"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                    {loading ? (
                                        <div className="flex items-center gap-3">
                                            <RefreshCcw className="w-6 h-6 animate-spin" />
                                            Evaluating with AI Mentor...
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3 font-black uppercase tracking-widest">
                                            Submit for Mentorship
                                            <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    )}
                                </Button>
                            </div>
                        ) : (
                            /* Results & Mentor Mode Support (Requirement 4) */
                            <div ref={scrollRef} className="space-y-6 animate-in slide-in-from-bottom-8 duration-700">
                                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                    <TabsList className="flex w-full h-16 glass-panel p-2 mb-8 bg-slate-100/50 dark:bg-slate-900/50 border-0">
                                        <TabsTrigger value="feedback" className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:text-blue-600 data-[state=active]:shadow-xl rounded-xl font-black text-xs uppercase tracking-widest transition-all">
                                            Performance
                                        </TabsTrigger>
                                        <TabsTrigger value="upgrade" className="flex-1 data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-indigo-500/30 rounded-xl font-black text-xs uppercase tracking-widest flex gap-2 transition-all">
                                            <Sparkles className="w-4 h-4" /> Mentor Upgrade
                                        </TabsTrigger>
                                        <TabsTrigger value="ideal-answer" className="flex-1 data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-orange-500/30 rounded-xl font-black text-xs uppercase tracking-widest transition-all">
                                            Core Knowledge
                                        </TabsTrigger>
                                    </TabsList>

                                    {/* Feedback Tab */}
                                    <TabsContent value="feedback" className="space-y-6 animate-in fade-in duration-500">
                                        <Card className="glass-panel border-0 shadow-2xl overflow-hidden min-h-[300px] flex flex-col justify-center">
                                            <div className="absolute top-0 right-0 p-10 opacity-[0.03] scale-150 rotate-12">
                                                <BarChart3 className="w-64 h-64" />
                                            </div>
                                            <CardContent className="pt-10">
                                                <div className="grid md:grid-cols-4 gap-12">
                                                    <div className="md:col-span-1 flex flex-col items-center justify-center border-r border-slate-100 dark:border-slate-800 pr-8">
                                                        <div className="relative w-32 h-32 flex items-center justify-center">
                                                            <svg className="w-full h-full transform -rotate-90">
                                                                <circle cx="64" cy="64" r="58" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
                                                                <circle
                                                                    cx="64" cy="64" r="58" fill="transparent" stroke="currentColor" strokeWidth="10"
                                                                    strokeDasharray={364.4} strokeDashoffset={364.4 - (364.4 * evaluation.score) / 100}
                                                                    className={`${evaluation.score > 80 ? 'text-green-500' : evaluation.score > 50 ? 'text-blue-500' : 'text-orange-500'} transition-all duration-1000 ease-out`}
                                                                    strokeLinecap="round"
                                                                />
                                                            </svg>
                                                            <div className="absolute flex flex-col items-center">
                                                                <span className="text-4xl font-black leading-none">{evaluation.score}</span>
                                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mt-1">Score</span>
                                                            </div>
                                                        </div>
                                                        <div className="mt-6 flex flex-col items-center gap-1">
                                                            <div className="flex gap-0.5">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <ZapIcon key={i} className={`w-3 h-3 ${i < confidenceScore ? 'text-yellow-500 fill-yellow-500' : 'text-slate-200 dark:text-slate-700'}`} />
                                                                ))}
                                                            </div>
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confidence Level</p>
                                                        </div>
                                                    </div>

                                                    <div className="md:col-span-3 space-y-8">
                                                        <div className="flex gap-3 flex-wrap">
                                                            {evaluation.skill_tags.map((tag) => (
                                                                <Badge key={tag} variant="secondary" className="px-4 py-1.5 rounded-full border-0 bg-blue-500/5 text-blue-600 dark:text-blue-400 font-bold text-[10px] uppercase tracking-wider">
                                                                    {tag}
                                                                </Badge>
                                                            ))}
                                                        </div>

                                                        <div className="grid sm:grid-cols-2 gap-8">
                                                            <div className="space-y-4">
                                                                <h4 className="font-black text-green-600 dark:text-green-400 flex items-center gap-2 text-xs uppercase tracking-[0.2em] border-b border-green-500/10 pb-2">
                                                                    <CheckCircle2 className="w-4 h-4" /> Strong Assets
                                                                </h4>
                                                                <ul className="text-sm space-y-3 text-slate-600 dark:text-slate-300">
                                                                    {evaluation.strengths.map((s, i) => (
                                                                        <li key={i} className="flex gap-3 leading-relaxed">
                                                                            <span className="text-green-500 font-bold">•</span>
                                                                            {s}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                            <div className="space-y-4">
                                                                <h4 className="font-black text-orange-600 dark:text-orange-400 flex items-center gap-2 text-xs uppercase tracking-[0.2em] border-b border-orange-500/10 pb-2">
                                                                    <AlertCircle className="w-4 h-4" /> Skill Nuances
                                                                </h4>
                                                                <ul className="text-sm space-y-3 text-slate-600 dark:text-slate-300">
                                                                    {evaluation.gaps.map((g, i) => (
                                                                        <li key={i} className="flex gap-3 leading-relaxed">
                                                                            <span className="text-orange-500 font-bold">•</span>
                                                                            {g}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {evaluation.coding_review.correctness !== 'n/a' && (
                                            <Card className="glass-card shadow-xl border-0 overflow-hidden group">
                                                <div className="bg-slate-900 px-6 py-3 flex items-center justify-between">
                                                    <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
                                                        <Code2 className="w-4 h-4" /> Expert Code Diagnostics
                                                    </CardTitle>
                                                    <Badge className="bg-white/10 hover:bg-white/20 border-0 text-[8px] font-black">JS ENVIRONMENT</Badge>
                                                </div>
                                                <CardContent className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
                                                    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border-0 text-center transition-all hover:bg-white dark:hover:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800">
                                                        <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Logic Correctness</p>
                                                        <p className={`font-black uppercase text-xl ${evaluation.coding_review.correctness === 'excellent' ? 'text-green-500' : 'text-blue-600'}`}>
                                                            {evaluation.coding_review.correctness}
                                                        </p>
                                                    </div>
                                                    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border-0 text-center transition-all hover:bg-white dark:hover:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800">
                                                        <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Complexity Analysis</p>
                                                        <p className="font-black text-blue-600 uppercase text-lg">
                                                            {evaluation.coding_review.complexity.replace('_', ' ')}
                                                        </p>
                                                    </div>
                                                    <div className="md:col-span-2 p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border-0 transition-all hover:bg-white dark:hover:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800">
                                                        <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Readability & Patterns</p>
                                                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed italic">
                                                            "{evaluation.coding_review.readability_notes[0] || 'Clean, idiomatic structure identified.'}"
                                                        </p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )}
                                    </TabsContent>

                                    {/* Answer Upgrade Tab (Requirement 4) */}
                                    <TabsContent value="upgrade" className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                                        <div className="grid md:grid-cols-3 gap-8">
                                            {/* Column 1: Personalized Mentorship */}
                                            <div className="md:col-span-1 space-y-6">
                                                <Card className="glass-panel border-0 border-l-[6px] border-l-red-500 shadow-xl overflow-hidden bg-white dark:bg-slate-900">
                                                    <CardHeader className="pb-4 pt-6">
                                                        <CardTitle className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] flex items-center gap-2">
                                                            <XCircle className="w-4 h-4" /> Why you missed
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="pb-8">
                                                        <ul className="space-y-4 text-sm font-medium text-slate-600 dark:text-slate-400">
                                                            {evaluation.learning_v2.why_missed.length > 0 ? (
                                                                evaluation.learning_v2.why_missed.map((m, i) => (
                                                                    <li key={i} className="leading-relaxed flex gap-3">
                                                                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 shrink-0 shadow-lg shadow-red-500/50" />
                                                                        {m}
                                                                    </li>
                                                                ))
                                                            ) : (
                                                                <li className="italic flex flex-col items-center gap-2 text-center py-4">
                                                                    <Sparkles className="w-8 h-8 text-green-500 mb-2" />
                                                                    No significant misses. Your answer was robust.
                                                                </li>
                                                            )}
                                                        </ul>
                                                    </CardContent>
                                                </Card>

                                                <Card className="glass-panel border-0 border-l-[6px] border-l-indigo-600 shadow-xl overflow-hidden bg-indigo-600/5">
                                                    <CardHeader className="pb-4 pt-6">
                                                        <CardTitle className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] flex items-center gap-2">
                                                            <History className="w-4 h-4" /> Learning Flashcard
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="pb-8">
                                                        <div className="space-y-4">
                                                            {evaluation.learning_v2.quick_recap.map((r, i) => (
                                                                <div key={i} className="group relative pl-10">
                                                                    <div className="absolute left-0 top-0 w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-xs shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform">
                                                                        {i + 1}
                                                                    </div>
                                                                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight pt-1.5">
                                                                        {r}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </div>

                                            {/* Column 2: The Upgrade */}
                                            <div className="md:col-span-2 space-y-8">
                                                <Card className="border-0 shadow-2xl overflow-hidden bg-slate-950 border-indigo-500/20">
                                                    <div className="bg-indigo-500/10 border-b border-white/10 flex flex-row items-center justify-between py-5 px-8">
                                                        <CardTitle className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-3">
                                                            <Zap className="w-4 h-4 animate-pulse" /> Interview Gold Answer
                                                        </CardTitle>
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() => copyToClipboard(evaluation.learning_v2.interview_ready_answer)}
                                                            className="flex gap-2 rounded-full h-8 px-4 font-black text-[10px] uppercase shadow-lg active:scale-95 transition-all bg-white text-slate-900 hover:bg-slate-100"
                                                        >
                                                            {copied ? (
                                                                <>
                                                                    <Check className="w-3 h-3 text-green-500" />
                                                                    Copied
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Copy className="w-3 h-3" />
                                                                    Copy Answer
                                                                </>
                                                            )}
                                                        </Button>
                                                    </div>
                                                    <CardContent className="p-10">
                                                        <div className="relative">
                                                            <MessageSquareQuote className="absolute -top-6 -left-6 w-12 h-12 text-white/5 rotate-12" />
                                                            <p className="text-xl md:text-2xl font-bold leading-relaxed text-white indent-8 selection:bg-indigo-500 selection:text-white">
                                                                {evaluation.learning_v2.interview_ready_answer}
                                                            </p>
                                                        </div>
                                                    </CardContent>
                                                </Card>

                                                <div className="grid sm:grid-cols-2 gap-6 relative">
                                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden sm:block">
                                                        <div className="bg-indigo-600 p-2 rounded-full shadow-2xl">
                                                            <ArrowRight className="w-6 h-6 text-white" />
                                                        </div>
                                                    </div>

                                                    <Card className="glass-panel border-0 shadow-lg bg-slate-100/50 dark:bg-slate-900/50 opacity-70 border border-slate-200 dark:border-slate-800">
                                                        <CardHeader className="py-2 px-6 border-b border-slate-200 dark:border-slate-800 flex flex-row items-center justify-between">
                                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Typical Entry Level Answer</span>
                                                            <XCircle className="w-3 h-3 text-slate-300" />
                                                        </CardHeader>
                                                        <CardContent className="pt-6 px-6 pb-6">
                                                            <p className="text-xs text-slate-500 font-medium italic underline decoration-slate-300 underline-offset-4">
                                                                "{evaluation.learning_v2.before_after.before}"
                                                            </p>
                                                        </CardContent>
                                                    </Card>

                                                    <Card className="glass-panel border-0 shadow-2xl bg-white dark:bg-slate-900 border-l-[6px] border-green-500 ring-2 ring-green-500/5">
                                                        <CardHeader className="py-2 px-6 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
                                                            <span className="text-[9px] font-black text-green-600 uppercase tracking-widest flex items-center gap-1">
                                                                Mentor Approved
                                                            </span>
                                                            <CheckCircle2 className="w-3 h-3 text-green-500" />
                                                        </CardHeader>
                                                        <CardContent className="pt-6 px-6 pb-6">
                                                            <p className="text-xs font-black text-slate-900 dark:text-slate-100 leading-relaxed">
                                                                "{evaluation.learning_v2.before_after.after}"
                                                            </p>
                                                        </CardContent>
                                                    </Card>
                                                </div>

                                                <Card className="border-0 shadow-xl overflow-hidden bg-gradient-to-br from-indigo-600 to-indigo-900 text-white mt-8">
                                                    <CardHeader className="pb-4 pt-8 px-10">
                                                        <CardTitle className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.4em] flex items-center gap-3">
                                                            <Settings2 className="w-5 h-5 text-indigo-300" /> Senior Engineer Nuances (Architectural)
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="px-10 pb-10 grid sm:grid-cols-2 gap-8">
                                                        {evaluation.learning_v2.senior_insight.map((insight, idx) => (
                                                            <div key={idx} className="group p-4 bg-white/5 rounded-2xl transition-all hover:bg-white/10 border border-white/5">
                                                                <div className="flex gap-4">
                                                                    <div className="p-2 bg-indigo-400/20 rounded-lg shrink-0 h-fit">
                                                                        <Lightbulb className="w-4 h-4 text-indigo-300" />
                                                                    </div>
                                                                    <p className="text-sm font-semibold text-slate-200 leading-relaxed md:pt-1">
                                                                        {insight}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </CardContent>
                                                </Card>

                                                {evaluation.learning_v2.concept_breakdown && (
                                                    <Card className="border-0 shadow-2xl overflow-hidden bg-white dark:bg-slate-900 border-t-[6px] border-t-blue-500 mt-8">
                                                        <div className="bg-blue-500/5 py-6 px-10 border-b border-slate-100 dark:border-slate-800">
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] flex items-center gap-2 mb-2">
                                                                        <BookOpen className="w-4 h-4" /> The First Principles
                                                                    </h3>
                                                                    <p className="text-2xl font-black text-slate-900 dark:text-white leading-tight">
                                                                        {evaluation.learning_v2.concept_breakdown.title}
                                                                    </p>
                                                                </div>
                                                                <div className="hidden sm:flex bg-blue-100 dark:bg-blue-900/30 p-3 rounded-2xl">
                                                                    <Brain className="w-8 h-8 text-blue-600" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <CardContent className="p-10 divide-y divide-slate-100 dark:divide-slate-800">
                                                            <div className="pb-8">
                                                                <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-6">How it works (Essentials)</h4>
                                                                <div className="grid sm:grid-cols-2 gap-6">
                                                                    {evaluation.learning_v2.concept_breakdown.essentials.map((item, i) => (
                                                                        <div key={i} className="flex gap-4 items-start group">
                                                                            <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black text-[10px] shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                                                                {i + 1}
                                                                            </div>
                                                                            <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                                                                                {item}
                                                                            </p>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>

                                                            {evaluation.learning_v2.concept_breakdown.code_example && (
                                                                <div className="py-8 border-t border-slate-100 dark:border-slate-800">
                                                                    <div className="flex items-center justify-between mb-4">
                                                                        <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Practical Implementation</h4>
                                                                        <Badge variant="outline" className="text-[8px] font-bold opacity-50">CODE EXPLORER</Badge>
                                                                    </div>
                                                                    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-slate-950">
                                                                        <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/5 bg-white/5">
                                                                            <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
                                                                            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20" />
                                                                            <div className="w-2.5 h-2.5 rounded-full bg-green-500/20" />
                                                                            <span className="ml-2 text-[10px] font-mono text-slate-500 tracking-tight flex items-center gap-2">
                                                                                <Code2 className="w-3 h-3" /> implementation.js
                                                                            </span>
                                                                        </div>
                                                                        <Editor
                                                                            height="200px"
                                                                            defaultLanguage="javascript"
                                                                            value={evaluation.learning_v2.concept_breakdown.code_example}
                                                                            theme="vs-dark"
                                                                            options={{
                                                                                readOnly: true,
                                                                                minimap: { enabled: false },
                                                                                fontSize: 14,
                                                                                fontFamily: 'var(--font-geist-mono)',
                                                                                scrollBeyondLastLine: false,
                                                                                padding: { top: 15, bottom: 15 },
                                                                                lineNumbers: 'on',
                                                                                renderLineHighlight: 'none',
                                                                                scrollbar: {
                                                                                    vertical: 'hidden',
                                                                                    horizontal: 'auto'
                                                                                }
                                                                            }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}
                                                            <div className="pt-8 bg-slate-50/50 dark:bg-slate-800/10 -mx-10 px-10 pb-10">
                                                                <h4 className="text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-4">Mental Model (Vivid Analogy)</h4>
                                                                <div className="flex gap-6 items-center">
                                                                    <div className="bg-indigo-500/10 p-4 rounded-3xl">
                                                                        <Sparkles className="w-8 h-8 text-indigo-500" />
                                                                    </div>
                                                                    <p className="text-lg font-black italic text-slate-800 dark:text-slate-200 leading-tight">
                                                                        "{evaluation.learning_v2.concept_breakdown.mental_model}"
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                )}
                                            </div>
                                        </div>
                                    </TabsContent>

                                    {/* Ideal Answer Tab (Legacy Content) */}
                                    <TabsContent value="ideal-answer" className="space-y-6 animate-in slide-in-from-left-4 duration-500">
                                        <div className="grid sm:grid-cols-2 gap-8">
                                            <Card className="glass-panel border-0 shadow-lg bg-white dark:bg-slate-900">
                                                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                                                    <CardTitle className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
                                                        <Target className="w-4 h-4" /> Comprehensive Rubric
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="pt-6">
                                                    <ul className="space-y-4">
                                                        {evaluation.ideal_answer.direct.map((p, i) => (
                                                            <li key={i} className="text-sm font-medium text-slate-600 dark:text-slate-400 flex gap-3 leading-snug">
                                                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 shrink-0" />
                                                                {p}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </CardContent>
                                            </Card>
                                            <Card className="glass-panel border-0 shadow-lg bg-slate-900 text-white">
                                                <CardHeader className="pb-3 border-b border-white/5">
                                                    <CardTitle className="text-xs font-black text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                                        <BookOpen className="w-4 h-4" /> Technical Deep-Dive
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="pt-6">
                                                    <ul className="space-y-4">
                                                        {evaluation.ideal_answer.deep_dive.map((p, i) => (
                                                            <li key={i} className="text-sm font-medium text-slate-300 flex gap-3 leading-snug">
                                                                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                                                                {p}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-8">
                                            <Card className="glass-card border-none bg-green-500/5 shadow-2xl">
                                                <CardHeader className="pb-4">
                                                    <CardTitle className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em]">Practical Scenarios</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <ul className="space-y-3">
                                                        {evaluation.ideal_answer.practical_examples.map((ex, i) => (
                                                            <li key={i} className="text-xs font-bold text-slate-600 dark:text-slate-400">
                                                                <span className="text-green-500 mr-2">E.X.</span>
                                                                {ex}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </CardContent>
                                            </Card>
                                            <Card className="glass-card border-none bg-red-500/5 shadow-2xl">
                                                <CardHeader className="pb-4">
                                                    <CardTitle className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em]">Production Risks</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <ul className="space-y-3">
                                                        {evaluation.ideal_answer.common_mistakes.map((mis, i) => (
                                                            <li key={i} className="text-xs font-bold text-slate-600 dark:text-slate-400">
                                                                <span className="text-red-500 mr-2">AVOID:</span>
                                                                {mis}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </TabsContent>
                                </Tabs>

                                <div className="flex flex-col sm:flex-row gap-6 pt-12 border-t-2 border-slate-200 dark:border-slate-800">
                                    <Button
                                        onClick={fetchNextQuestion}
                                        disabled={loading}
                                        className="flex-[2] h-20 text-xl font-black bg-slate-950 hover:bg-black text-white dark:bg-white dark:text-black dark:hover:bg-slate-100 group gap-6 transition-all rounded-2xl shadow-2xl shadow-slate-200 dark:shadow-none"
                                    >
                                        Proceed to Round {questionCount + 1}
                                        <ArrowRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            setEvaluation(null);
                                            setAnswerText('');
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                        variant="outline"
                                        className="flex-1 h-20 px-8 font-black uppercase tracking-widest text-xs border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-2xl gap-3"
                                    >
                                        <RefreshCcw className="w-4 h-4" />
                                        Redo Attempt
                                    </Button>
                                    <Button onClick={() => setActiveTab('upgrade')} variant="ghost" className="hidden lg:flex flex-col items-center justify-center p-0 w-20 h-20 text-indigo-600 hover:bg-indigo-50 rounded-2xl gap-1">
                                        <ShieldCheck className="w-6 h-6" />
                                        <span className="text-[8px] font-black uppercase">Analysis</span>
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
