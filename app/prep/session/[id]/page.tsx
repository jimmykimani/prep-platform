'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Editor from '@monaco-editor/react';
import {
    ChevronRight, Brain, Code2, AlertCircle, ArrowRight, CheckCircle2,
    XCircle, Lightbulb, Zap, BookOpen, Target, Settings2, Sparkles, GraduationCap,
    Copy, Check, ArrowDown, History, BarChart3, ShieldCheck, RefreshCcw,
    ZapIcon, LayoutDashboard, MessageSquareQuote, RotateCcw, Plus
} from 'lucide-react';

type Evaluation = any; // Reusing complex schema from interview page
type Question = any;

export default function PrepSessionPage() {
    const params = useParams();
    const router = useRouter();
    const sessionId = params.id as string;
    const scrollRef = useRef<HTMLDivElement>(null);

    const [question, setQuestion] = useState<Question | null>(null);
    const [answerText, setAnswerText] = useState('');
    const [code, setCode] = useState('');
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState('upgrade');
    const [startTime, setStartTime] = useState<number>(Date.now());

    const fetchNextQuestion = async () => {
        setLoading(true);
        setEvaluation(null);
        setAnswerText('');
        setStartTime(Date.now());

        try {
            const res = await fetch(`/api/prep/session/${sessionId}/next-question`);

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || errData.details || 'Failed to fetch next question');
            }

            const data = await res.json();
            setQuestion(data);
            setCode(data.starterCode || '// Write your code here\n');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error: any) {
            console.error(error);
            alert(error.message || 'Failed to load question');
        } finally {
            setLoading(false);
        }
    };

    const submitAnswer = async () => {
        setLoading(true);
        const timeSpentSeconds = Math.floor((Date.now() - startTime) / 1000);

        try {
            const res = await fetch(`/api/prep/session/${sessionId}/submit-attempt`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    questionId: question?.id,
                    answerText,
                    code: code !== (question?.starterCode || '// Write your code here\n') ? code : undefined,
                    timeSpentSeconds
                }),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || errData.details || 'Failed to submit answer');
            }

            const { evaluation: evalData } = await res.json();
            setEvaluation(evalData);
            setActiveTab('upgrade'); // Focus on mentorship in prep mode

            setTimeout(() => {
                scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } catch (error: any) {
            console.error(error);
            alert(error.message || 'Failed to submit attempt');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNextQuestion();
    }, []);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-slate-950 pb-20 text-white">
            {/* Header */}
            <div className="sticky top-0 z-50 border-b border-white/5 md:py-4 py-3 px-4 md:px-6 mb-4 md:mb-8 flex justify-between items-center bg-slate-950/80 backdrop-blur-md">
                <div className="flex items-center gap-3 md:gap-4">
                    <div className="bg-blue-600 p-1.5 md:p-2 rounded-xl cursor-pointer" onClick={() => router.push('/prep')}>
                        <GraduationCap className="w-5 h-5 md:w-6 md:h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="font-black text-sm md:text-lg leading-none tracking-tight">Prep Session</h2>
                        <p className="hidden md:block text-[10px] text-blue-500 font-black tracking-widest uppercase mt-1">Mastery Mode v2.1</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 md:gap-4">
                    <Button onClick={() => router.push('/prep')} variant="ghost" className="text-slate-400 hover:text-white font-black text-[9px] md:text-[10px] uppercase tracking-widest px-2">
                        Exit
                    </Button>
                </div>
            </div>

            <main className="container mx-auto px-4 max-w-5xl">
                {!question && loading ? (
                    <div className="flex flex-col items-center justify-center py-40">
                        <Zap className="w-12 h-12 text-blue-500 mb-4 animate-pulse" />
                        <h2 className="text-xl font-black tracking-tight text-white uppercase">Selecting Best Challenge...</h2>
                    </div>
                ) : question && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                        {/* Question Card */}
                        <Card className="bg-slate-900/50 border-white/5 border-l-4 border-l-blue-600 relative overflow-hidden group rounded-3xl">
                            <CardHeader className="p-6 md:p-8">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex gap-2">
                                        <Badge className="bg-blue-600/20 text-blue-400 border-blue-500/20 capitalize font-black px-3 py-1 text-[8px] md:text-[10px]">
                                            {question.category.replace('_', ' ')}
                                        </Badge>
                                        <Badge variant="outline" className="font-bold text-[8px] md:text-[10px] border-white/10 text-slate-400">
                                            Lvl {question.difficulty}
                                        </Badge>
                                    </div>
                                    <Badge variant="outline" className="hidden sm:block text-[8px] font-black opacity-30 uppercase tracking-widest">ID: {question.id.substring(0, 8)}</Badge>
                                </div>
                                <CardTitle className="text-2xl md:text-5xl font-black leading-tight tracking-tight text-white">
                                    {question.questionText}
                                </CardTitle>
                            </CardHeader>
                        </Card>

                        {/* Input Area */}
                        {!evaluation ? (
                            <div className="grid gap-6">
                                <Card className="bg-slate-900/50 border-white/5 rounded-3xl overflow-hidden">
                                    <CardHeader className="pb-3 flex flex-row items-center justify-between px-6 md:px-8 pt-8">
                                        <div>
                                            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Draft your answer</CardTitle>
                                        </div>
                                        <MessageSquareQuote className="w-4 h-4 md:w-5 md:h-5 text-blue-500 opacity-50" />
                                    </CardHeader>
                                    <CardContent className="px-6 md:px-8 pb-8">
                                        <Textarea
                                            value={answerText}
                                            onChange={(e) => setAnswerText(e.target.value)}
                                            placeholder="Explain your approach..."
                                            className="min-h-[200px] md:min-h-[300px] text-base md:text-lg font-medium bg-slate-900/80 text-white border-white/5 focus:border-blue-500/50 transition-all resize-none rounded-2xl p-4 md:p-6"
                                        />
                                    </CardContent>
                                </Card>

                                {question.category === 'coding' && (
                                    <Card className="bg-slate-900/50 border-white/10 overflow-hidden rounded-3xl">
                                        <CardHeader className="py-4 px-8 border-b border-white/5 bg-slate-900/80 flex flex-row items-center justify-between">
                                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                                <Code2 className="w-4 h-4 text-purple-500" /> Implementation Playground
                                            </CardTitle>
                                            <Badge variant="outline" className="text-[8px] font-mono border-white/10 text-slate-500">JS / TS</Badge>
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
                                                    fontFamily: 'monospace',
                                                    scrollBeyondLastLine: false,
                                                    padding: { top: 20 },
                                                    lineNumbers: 'on',
                                                }}
                                            />
                                        </CardContent>
                                    </Card>
                                )}

                                <Button
                                    onClick={submitAnswer}
                                    disabled={loading || (answerText.length === 0 && !code)}
                                    className="h-16 md:h-20 text-lg md:text-xl font-black bg-blue-600 hover:bg-blue-700 text-white rounded-3xl shadow-2xl shadow-blue-500/10 transition-all hover:scale-[1.01] active:scale-[0.99] group"
                                >
                                    {loading ? (
                                        <RefreshCcw className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <div className="flex items-center gap-3 uppercase tracking-widest">
                                            Submit Attempt
                                            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    )}
                                </Button>
                            </div>
                        ) : (
                            /* Learning Feedback (Same as interview page but adapted for Prep) */
                            <div ref={scrollRef} className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                    <TabsList className="flex w-full h-14 md:h-16 bg-slate-900/50 p-1 md:p-2 mb-6 md:mb-8 rounded-2xl border border-white/5">
                                        <TabsTrigger value="upgrade" className="flex-1 data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-xl font-black text-[9px] md:text-xs uppercase tracking-widest flex items-center justify-center gap-1 md:gap-2 transition-all">
                                            <Sparkles className="w-3 h-3 md:w-4 md:h-4" /> <span className="hidden sm:inline">Mentor Mode</span><span className="sm:hidden">Mentor</span>
                                        </TabsTrigger>
                                        <TabsTrigger value="feedback" className="flex-1 data-[state=active]:bg-white data-[state=active]:text-slate-950 rounded-xl font-black text-[9px] md:text-xs uppercase tracking-widest transition-all">
                                            Metrics
                                        </TabsTrigger>
                                        <TabsTrigger value="ideal-answer" className="flex-1 data-[state=active]:bg-orange-500 data-[state=active]:text-white rounded-xl font-black text-[9px] md:text-xs uppercase tracking-widest transition-all">
                                            Knowledge
                                        </TabsTrigger>
                                    </TabsList>

                                    {/* Evaluation content (copied from interview page style for consistency) */}
                                    <TabsContent value="upgrade">
                                        {/* Mentorship Column 2 from interview page */}
                                        <div className="grid lg:grid-cols-3 gap-8">
                                            <div className="lg:col-span-1 space-y-6">
                                                <Card className="bg-slate-900/50 border-white/5 border-l-4 border-l-rose-600 rounded-2xl">
                                                    <CardHeader className="pb-4">
                                                        <CardTitle className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                                                            <XCircle className="w-4 h-4" /> Why you missed
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <ul className="space-y-4 text-xs font-bold text-slate-400">
                                                            {evaluation.learning_v2.why_missed.map((m: any, i: number) => (
                                                                <li key={i} className="flex gap-2">
                                                                    <div className="w-1 h-1 bg-rose-500 rounded-full mt-1.5 shrink-0" />
                                                                    {m}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </CardContent>
                                                </Card>

                                                <Card className="bg-slate-900/50 border-white/5 border-l-4 border-l-indigo-600 rounded-2xl">
                                                    <CardHeader className="pb-4">
                                                        <CardTitle className="text-[10px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-2">
                                                            <History className="w-4 h-4" /> Mastery Drill
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="space-y-4">
                                                            {evaluation.learning_v2.quick_recap.map((r: any, i: number) => (
                                                                <p key={i} className="text-xs font-black text-slate-300">
                                                                    <span className="text-indigo-500 mr-2">{i + 1}.</span>
                                                                    {r}
                                                                </p>
                                                            ))}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </div>

                                            <div className="lg:col-span-2 space-y-6">
                                                <Card className="bg-white text-slate-950 rounded-3xl overflow-hidden border-0 shadow-2xl">
                                                    <div className="bg-slate-950 text-white p-6 flex justify-between items-center">
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">The Senior-Grade Answer</span>
                                                        <Button variant="ghost" className="h-8 p-2" onClick={() => copyToClipboard(evaluation.learning_v2.interview_ready_answer)}>
                                                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                                        </Button>
                                                    </div>
                                                    <CardContent className="p-8">
                                                        <p className="text-xl font-bold leading-relaxed italic">
                                                            "{evaluation.learning_v2.interview_ready_answer}"
                                                        </p>
                                                    </CardContent>
                                                </Card>

                                                <div className="grid sm:grid-cols-1 gap-6">
                                                    <Card className="bg-slate-900/50 border-white/5 rounded-3xl overflow-hidden mt-4">
                                                        <div className="p-8 space-y-6">
                                                            <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] flex items-center gap-3">
                                                                <Lightbulb className="w-5 h-5" /> Senior Perspective
                                                            </h4>
                                                            <div className="grid sm:grid-cols-2 gap-8">
                                                                {evaluation.learning_v2.senior_insight.map((insight: any, idx: number) => (
                                                                    <div key={idx} className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                                                        <p className="text-xs font-bold text-slate-300 leading-relaxed">
                                                                            {insight}
                                                                        </p>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </Card>
                                                </div>

                                                {evaluation.learning_v2.concept_breakdown && (
                                                    <Card className="bg-slate-900 border-white/5 rounded-3xl overflow-hidden mt-8">
                                                        <div className="bg-blue-600/10 p-8 border-b border-white/5">
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] flex items-center gap-2 mb-2">
                                                                        <BookOpen className="w-4 h-4" /> The First Principles
                                                                    </h3>
                                                                    <p className="text-2xl font-black text-white leading-tight">
                                                                        {evaluation.learning_v2.concept_breakdown.title}
                                                                    </p>
                                                                </div>
                                                                <Brain className="w-8 h-8 text-blue-600 opacity-50" />
                                                            </div>
                                                        </div>
                                                        <CardContent className="p-8 space-y-8">
                                                            <div>
                                                                <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Core Essentials</h4>
                                                                <div className="grid sm:grid-cols-2 gap-4">
                                                                    {evaluation.learning_v2.concept_breakdown.essentials.map((item: string, i: number) => (
                                                                        <div key={i} className="flex gap-3 items-start p-3 bg-white/5 rounded-xl">
                                                                            <div className="w-5 h-5 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center font-black text-[10px] shrink-0">
                                                                                {i + 1}
                                                                            </div>
                                                                            <p className="text-xs font-bold text-slate-300 leading-relaxed">{item}</p>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>

                                                            {evaluation.learning_v2.concept_breakdown.code_example && (
                                                                <div className="space-y-4">
                                                                    <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Mastery Implementation</h4>
                                                                    <div className="rounded-2xl overflow-hidden border border-white/5 bg-slate-950">
                                                                        <Editor
                                                                            height="180px"
                                                                            defaultLanguage="javascript"
                                                                            value={evaluation.learning_v2.concept_breakdown.code_example}
                                                                            theme="vs-dark"
                                                                            options={{
                                                                                readOnly: true,
                                                                                minimap: { enabled: false },
                                                                                fontSize: 13,
                                                                                fontFamily: 'monospace',
                                                                                scrollBeyondLastLine: false,
                                                                                lineNumbers: 'on',
                                                                            }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}

                                                            <div className="p-6 bg-blue-600/5 rounded-2xl border border-blue-600/10">
                                                                <h4 className="text-[9px] font-black text-blue-500 uppercase tracking-widest mb-3">Vivid Analogy</h4>
                                                                <div className="flex gap-4 items-center">
                                                                    <Sparkles className="w-6 h-6 text-blue-500 shrink-0" />
                                                                    <p className="text-lg font-black italic text-slate-200 leading-snug">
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

                                    {/* Metrics and Ideal Answer similar but condensed */}
                                    <TabsContent value="feedback">
                                        <Card className="bg-slate-900/50 border-white/5 rounded-3xl overflow-hidden p-8">
                                            <div className="flex flex-col md:flex-row gap-12 items-center">
                                                <div className="text-center space-y-2">
                                                    <div className="text-7xl font-black text-white">{evaluation.score}</div>
                                                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mastery Score</div>
                                                </div>
                                                <div className="flex-1 grid sm:grid-cols-2 gap-8">
                                                    <div className="space-y-4">
                                                        <h4 className="text-xs font-black text-green-500 uppercase tracking-widest border-b border-green-500/20 pb-2">Strengths</h4>
                                                        <ul className="space-y-2 text-xs font-bold text-slate-400">
                                                            {evaluation.strengths.map((s: any, i: number) => <li key={i}>• {s}</li>)}
                                                        </ul>
                                                    </div>
                                                    <div className="space-y-4">
                                                        <h4 className="text-xs font-black text-rose-500 uppercase tracking-widest border-b border-rose-500/20 pb-2">Growth Areas</h4>
                                                        <ul className="space-y-2 text-xs font-bold text-slate-400">
                                                            {evaluation.gaps.map((g: any, i: number) => <li key={i}>• {g}</li>)}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </TabsContent>

                                    <TabsContent value="ideal-answer">
                                        <div className="grid md:grid-cols-2 gap-6">
                                            <Card className="bg-slate-900/50 border-white/5 rounded-3xl p-8 space-y-4">
                                                <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                                    <Target className="w-4 h-4" /> Core Rubric
                                                </h4>
                                                <ul className="space-y-3 text-sm font-bold text-slate-400">
                                                    {evaluation.ideal_answer.direct.map((p: any, i: number) => <li key={i}>• {p}</li>)}
                                                </ul>
                                            </Card>
                                            <Card className="bg-slate-900 border-white/5 rounded-3xl p-8 space-y-4">
                                                <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                                    <BookOpen className="w-4 h-4" /> Tech Deep Dive
                                                </h4>
                                                <ul className="space-y-3 text-sm font-bold text-slate-300">
                                                    {evaluation.ideal_answer.deep_dive.map((p: any, i: number) => <li key={i}>• {p}</li>)}
                                                </ul>
                                            </Card>
                                        </div>
                                    </TabsContent>
                                </Tabs>

                                {/* Action Buttons for Prep Mode */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 pt-10 border-t border-white/5">
                                    <Button
                                        onClick={fetchNextQuestion}
                                        className="h-16 md:h-20 text-lg md:text-xl font-black bg-white text-slate-950 hover:bg-slate-100 rounded-2xl md:rounded-3xl shadow-2xl flex gap-3"
                                    >
                                        Next Question
                                        <ArrowRight className="w-5 h-5 md:w-6 md:h-6" />
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            setEvaluation(null);
                                            setAnswerText('');
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                        variant="outline"
                                        className="h-16 md:h-20 font-black uppercase tracking-widest text-[9px] md:text-[10px] border-white/5 bg-slate-900/50 hover:bg-white/5 rounded-2xl md:rounded-3xl gap-3 text-white"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                        Retry Challenge
                                    </Button>
                                    <Button
                                        onClick={fetchNextQuestion}
                                        variant="outline"
                                        className="h-16 md:h-20 font-black uppercase tracking-widest text-[9px] md:text-[10px] border-white/5 bg-slate-900/50 hover:bg-white/5 rounded-2xl md:rounded-3xl gap-3 text-white"
                                    >
                                        <Brain className="w-4 h-4 text-blue-500" />
                                        Next (Similar)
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
