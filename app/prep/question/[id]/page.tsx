'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft,
    History,
    Target,
    TrendingUp,
    Clock,
    CheckCircle2,
    MessageSquareQuote,
    ChevronRight,
    Zap,
    AlertCircle
} from 'lucide-react';

export default function QuestionReviewPage() {
    const params = useParams();
    const router = useRouter();
    const questionId = params.id as string;
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await fetch(`/api/prep/question/${questionId}`);
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><Zap className="animate-pulse text-blue-600" /></div>;
    if (!data) return <div>Not found</div>;

    const { question, attempts } = data;
    const bestAttempt = attempts.reduce((prev: any, current: any) => (prev.score > current.score) ? prev : current, attempts[0]);

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
            <div className="max-w-5xl mx-auto space-y-10">
                <Button variant="ghost" className="text-slate-500 hover:text-white" onClick={() => router.back()}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> back to dashboard
                </Button>

                <div className="space-y-4">
                    <div className="flex gap-2">
                        <Badge className="bg-blue-600/20 text-blue-400 border-blue-500/20">{question.focusArea}</Badge>
                        <Badge variant="outline" className="border-white/10 text-slate-500">{question.category}</Badge>
                    </div>
                    <h1 className="text-3xl md:text-6xl font-black text-white leading-tight">
                        {question.questionText}
                    </h1>
                </div>

                <div className="grid md:grid-cols-12 gap-8">
                    {/* Left: Attempt History */}
                    <div className="md:col-span-12 space-y-6">
                        <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                            <History className="w-5 h-5 text-blue-600" />
                            Attempt History
                        </h3>
                        <div className="space-y-4">
                            {attempts.map((attempt: any, i: number) => (
                                <Card key={i} className="bg-slate-900/50 border-white/5 rounded-2xl overflow-hidden hover:bg-slate-900/80 transition-all">
                                    <CardContent className="p-6 flex items-center justify-between">
                                        <div className="flex gap-6 items-center">
                                            <div className="text-center">
                                                <div className="text-2xl font-black text-white">{attempt.score}</div>
                                                <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Score</div>
                                            </div>
                                            <div className="h-10 w-px bg-white/5" />
                                            <div>
                                                <div className="text-sm font-black text-white flex items-center gap-2">
                                                    Attempt #{attempt.attemptNumber}
                                                    {attempt.id === bestAttempt.id && <Badge className="bg-yellow-500/20 text-yellow-500 py-0 px-2 text-[8px] font-black">BEST</Badge>}
                                                </div>
                                                <div className="text-[10px] font-bold text-slate-500 flex items-center gap-2 mt-1">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(attempt.createdAt).toLocaleString()}
                                                    <span className="text-slate-700">•</span>
                                                    {attempt.timeSpentSeconds || 0}s spent
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            className="text-blue-500 font-black text-xs uppercase hover:bg-white/5"
                                            onClick={() => {
                                                // Preview the evaluation for this specific attempt
                                                // For now, redirect to a specialized review or just expand?
                                                // Let's just show it's clickable
                                            }}
                                        >
                                            View Details
                                            <ChevronRight className="w-4 h-4 ml-1" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Best Response Highlights */}
                    {bestAttempt && (
                        <div className="md:col-span-12 space-y-6">
                            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                                <Target className="w-5 h-5 text-green-600" />
                                Your Peak Performance
                            </h3>
                            <Card className="bg-slate-900/80 border-white/10 rounded-3xl overflow-hidden border-l-4 border-l-green-500">
                                <CardContent className="p-10 space-y-8">
                                    <div className="space-y-2">
                                        <div className="text-[10px] font-black uppercase tracking-tighter text-slate-500">Your Highest Quality Answer</div>
                                        <p className="text-xl font-bold italic text-slate-100">"{bestAttempt.answerText}"</p>
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-10 border-t border-white/5 pt-8">
                                        <div className="space-y-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-green-500 flex items-center gap-2">
                                                <CheckCircle2 className="w-4 h-4" /> Demonstrated Strengths
                                            </h4>
                                            <ul className="text-xs font-bold text-slate-400 space-y-3">
                                                {bestAttempt.evaluationJson.strengths.map((s: any, i: number) => <li key={i}>• {s}</li>)}
                                            </ul>
                                        </div>
                                        <div className="space-y-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-500 flex items-center gap-2">
                                                <AlertCircle className="w-4 h-4" /> Lingering Gaps
                                            </h4>
                                            <ul className="text-xs font-bold text-slate-400 space-y-3">
                                                {bestAttempt.evaluationJson.gaps.map((g: any, i: number) => <li key={i}>• {g}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>

                <div className="flex justify-center pt-10">
                    <Button
                        onClick={() => router.push(`/prep/session/new?question=${questionId}`)} // Placeholder for re-attempt
                        className="h-16 px-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest text-sm shadow-2xl shadow-blue-500/20"
                    >
                        Try This Question Again
                        <TrendingUp className="w-4 h-4 ml-2" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

