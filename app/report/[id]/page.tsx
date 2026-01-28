'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Brain, ArrowLeft, Download, Share2, History, CheckCircle2, AlertCircle, BookOpen, Target, Sparkles } from 'lucide-react';

type FinalReport = {
    skills_to_assess: string[];
    questions_asked: { category: string; question: string }[];
    summary_of_answers: string[];
    mandatory_skills: { skill: string; rating: string; notes: string }[];
    good_to_have_skills: { skill: string; rating: string; notes: string }[];
    overall_score: number;
    recommendation: string;
    next_actions: { topic: string; drills: string[]; resources: string[] }[];
};

export default function ReportPage() {
    const params = useParams();
    const router = useRouter();
    const sessionId = params.id as string;

    const [report, setReport] = useState<FinalReport | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/session/${sessionId}`)
            .then((res) => res.json())
            .then((data) => {
                if (data.session?.reportJson) {
                    setReport(typeof data.session.reportJson === 'string'
                        ? JSON.parse(data.session.reportJson)
                        : data.session.reportJson);
                }
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                alert('Failed to load report');
                setLoading(false);
            });
    }, [sessionId]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Brain className="w-16 h-16 text-blue-500 mb-4 animate-bounce" />
                <h2 className="text-2xl font-bold animate-pulse">Compiling your comprehensive report...</h2>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Card className="glass-panel max-w-md text-center py-12 px-8">
                    <CardContent className="space-y-4">
                        <AlertCircle className="w-16 h-16 text-orange-500 mx-auto" />
                        <h2 className="text-2xl font-bold">Report Not Found</h2>
                        <p className="text-slate-500">The interview might still be in progress or failed to generate a report.</p>
                        <Button onClick={() => router.push('/')} className="w-full">
                            Back to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const getRecommendationData = (rec: string) => {
        const data: Record<string, { label: string; color: string; bg: string }> = {
            'strong_yes': { label: 'STRONG HIRE', color: 'text-green-600', bg: 'bg-green-500/10' },
            'yes': { label: 'HIRE', color: 'text-green-500', bg: 'bg-green-500/10' },
            'lean_yes': { label: 'LEAN HIRE', color: 'text-blue-500', bg: 'bg-blue-500/10' },
            'lean_no': { label: 'LEAN NO-HIRE', color: 'text-orange-500', bg: 'bg-orange-500/10' },
            'no': { label: 'NO-HIRE', color: 'text-red-500', bg: 'bg-red-500/10' },
        };
        return data[rec] || { label: rec.toUpperCase(), color: 'text-slate-500', bg: 'bg-slate-500/10' };
    };

    const rec = getRecommendationData(report.recommendation);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12">
            <div className="container mx-auto px-4 max-w-5xl">
                {/* Top Nav */}
                <div className="flex justify-between items-center mb-12">
                    <Button onClick={() => router.push('/history')} variant="ghost" className="gap-2 text-slate-500 hover:text-slate-900">
                        <ArrowLeft className="w-4 h-4" />
                        Back to History
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2">
                            <Download className="w-4 h-4" />
                            PDF
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2">
                            <Share2 className="w-4 h-4" />
                            Share
                        </Button>
                    </div>
                </div>

                {/* Hero Summary */}
                <div className="grid md:grid-cols-3 gap-8 mb-12">
                    <Card className="md:col-span-2 glass-panel border-0 shadow-2xl relative overflow-hidden flex flex-col justify-center">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Sparkles className="w-40 h-40" />
                        </div>
                        <CardHeader className="relative z-10">
                            <Badge variant="outline" className="w-fit mb-4 border-blue-200 text-blue-600 dark:border-blue-900 dark:text-blue-400">
                                COMPLETED ASSESSMENT
                            </Badge>
                            <h1 className="text-5xl font-black tracking-tight mb-2">Technical Report</h1>
                            <p className="text-slate-500 font-medium">Session ID: {sessionId.substring(0, 12).toUpperCase()}</p>
                        </CardHeader>
                    </Card>

                    <Card className="glass-panel border-0 shadow-2xl bg-slate-900 border-none">
                        <CardContent className="pt-8 flex flex-col items-center justify-center h-full text-center">
                            <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="64" cy="64" r="58" fill="transparent" stroke="#1e293b" strokeWidth="6" />
                                    <circle
                                        cx="64" cy="64" r="58"
                                        fill="transparent"
                                        stroke="#3b82f6"
                                        strokeWidth="8"
                                        strokeDasharray={364.4}
                                        strokeDashoffset={364.4 - (364.4 * report.overall_score) / 100}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute flex flex-col items-center">
                                    <span className="text-4xl font-black text-white">{report.overall_score}</span>
                                    <span className="text-[10px] font-bold text-slate-400 tracking-tighter uppercase">Score</span>
                                </div>
                            </div>
                            <div className={`px-4 py-1 rounded-full text-xs font-black tracking-widest ${rec.bg} ${rec.color}`}>
                                {rec.label}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Detailed Sections */}
                <div className="grid gap-8">
                    {/* Performance Summary */}
                    <Card className="glass-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Target className="w-5 h-5 text-blue-500" />
                                Executive Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {report.summary_of_answers.map((summary, idx) => (
                                    <div key={idx} className="flex gap-4 items-start bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl">
                                        <div className="p-2 bg-blue-500/10 rounded-lg shrink-0">
                                            <Sparkles className="w-4 h-4 text-blue-600" />
                                        </div>
                                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{summary}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Mandatory Skills */}
                        <Card className="glass-panel border-t-4 border-t-red-500 shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-lg font-bold flex items-center gap-2 uppercase tracking-wider">
                                    <CheckCircle2 className="w-5 h-5 text-red-500" />
                                    Core Requirements
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {report.mandatory_skills.map((skill, idx) => (
                                    <div key={idx} className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-slate-800 dark:text-slate-200">{skill.skill}</span>
                                            <Badge className={
                                                skill.rating === 'meets' ? 'bg-green-500' :
                                                    skill.rating === 'partial' ? 'bg-orange-500' : 'bg-red-500'
                                            }>{skill.rating.toUpperCase()}</Badge>
                                        </div>
                                        <p className="text-sm text-slate-500 leading-relaxed">{skill.notes}</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Good-to-Have Skills */}
                        <Card className="glass-panel border-t-4 border-t-blue-500 shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-lg font-bold flex items-center gap-2 uppercase tracking-wider">
                                    <Sparkles className="w-5 h-5 text-blue-500" />
                                    Competitive Edge
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {report.good_to_have_skills.map((skill, idx) => (
                                    <div key={idx} className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-slate-800 dark:text-slate-200">{skill.skill}</span>
                                            <Badge variant="outline" className={
                                                skill.rating === 'meets' ? 'border-green-500 text-green-500' :
                                                    skill.rating === 'partial' ? 'border-orange-500 text-orange-500' : 'border-red-500 text-red-500'
                                            }>{skill.rating.toUpperCase()}</Badge>
                                        </div>
                                        <p className="text-sm text-slate-500 leading-relaxed">{skill.notes}</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Learning Path */}
                    <Card className="glass-panel border-0 shadow-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white">
                        <CardHeader>
                            <CardTitle className="text-2xl font-black flex items-center gap-3">
                                <BookOpen className="w-7 h-7 text-blue-400" />
                                Recommended Learning Path
                            </CardTitle>
                            <CardDescription className="text-slate-400 font-medium">
                                Actionable steps to address your identified gaps and level up.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-8 pt-4">
                            {report.next_actions.map((action, idx) => (
                                <div key={idx} className="bg-white/5 dark:bg-black/20 p-6 rounded-2xl border border-white/10">
                                    <h4 className="text-xl font-bold mb-4 text-blue-400">{action.topic}</h4>

                                    <div className="space-y-6">
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Practice Drills</p>
                                            <ul className="space-y-2">
                                                {action.drills.map((drill, didx) => (
                                                    <li key={didx} className="flex gap-2 text-sm text-slate-300">
                                                        <CheckCircle2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                                                        {drill}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Resources</p>
                                            <div className="flex flex-wrap gap-2">
                                                {action.resources.map((res, ridx) => (
                                                    <Badge key={ridx} variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-none cursor-pointer">
                                                        {res}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Questions Review */}
                    <Card className="glass-card">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="w-5 h-5 text-blue-500" />
                                Question Sequence
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {report.questions_asked.map((q, idx) => (
                                    <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                                        <Badge variant="secondary" className="mb-2 text-[10px] font-bold uppercase">{q.category}</Badge>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 line-clamp-3">{q.question}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-16 text-center space-x-4">
                    <Button onClick={() => router.push('/')} size="lg" className="h-14 px-8 text-lg font-black bg-blue-600 shadow-xl shadow-blue-500/20">
                        Try Another Session
                    </Button>
                    <Button onClick={() => router.push('/history')} variant="outline" size="lg" className="h-14 px-8 text-lg font-bold">
                        View Past Session History
                    </Button>
                </div>
            </div>
        </div>
    );
}
