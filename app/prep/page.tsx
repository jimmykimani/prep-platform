'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
    BookOpen,
    Target,
    Flame,
    TrendingUp,
    ArrowRight,
    Brain,
    Clock,
    CheckCircle2,
    AlertCircle,
    Zap,
    History,
    ChevronRight,
    Star
} from 'lucide-react';

export default function PrepDashboard() {
    const router = useRouter();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await fetch('/api/prep/dashboard');
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Failed to fetch dashboard', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !data) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="text-center space-y-4">
                    <Zap className="w-12 h-12 text-blue-600 animate-pulse mx-auto" />
                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Syncing Mastery Data...</p>
                </div>
            </div>
        );
    }

    const { stats, mastery, dueToday, recommendations } = data;

    return (
        <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8 lg:p-12">
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-blue-600/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-0 right-1/4 w-1/2 h-1/2 bg-indigo-600/10 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-7xl mx-auto relative space-y-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-blue-500 font-black uppercase tracking-tighter text-xs">
                            <Brain className="w-4 h-4" />
                            Personal Learning Coach
                        </div>
                        <h1 className="text-3xl md:text-6xl font-black tracking-tight leading-none">
                            Practice <span className="text-blue-600 italic">Dashboard.</span>
                        </h1>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            onClick={() => router.push('/')}
                            variant="outline"
                            className="bg-white/5 border-white/10 hover:bg-white/10 text-white rounded-xl font-bold font-xs py-5 px-6"
                        >
                            <History className="w-4 h-4 mr-2" />
                            Sim Mode
                        </Button>
                        <Button
                            onClick={() => router.push('/prep/report')}
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold font-xs py-5 px-6 shadow-xl shadow-blue-500/20"
                        >
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Full Progress Report
                        </Button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    {[
                        { label: 'Current Streak', value: `${stats.streak} Days`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
                        { label: 'Total Attempts', value: stats.attempts, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
                        { label: 'Avg Score (7d)', value: `${Math.round(stats.avgScore)}%`, icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                        { label: 'Weakest Area', value: stats.weakestArea, icon: AlertCircle, color: 'text-rose-500', bg: 'bg-rose-500/10' },
                    ].map((stat, i) => (
                        <Card key={i} className="bg-slate-900/50 border-white/5 backdrop-blur-xl rounded-2xl md:rounded-3xl overflow-hidden border-b-2 border-b-white/5 hover:border-b-blue-500/50 transition-all">
                            <CardContent className="p-6 flex flex-col items-center text-center space-y-2">
                                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                                    <stat.icon className="w-5 h-5" />
                                </div>
                                <div className="text-2xl md:text-3xl font-black text-white tracking-tight">{stat.value}</div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid lg:grid-cols-12 gap-8">
                    {/* Mastery Grid */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                                <Target className="w-5 h-5 text-blue-600" />
                                Mastery Over Time
                            </h3>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                            {mastery.length > 0 ? mastery.map((m: any, i: number) => (
                                <Card key={i} className="bg-slate-900/50 border-white/5 rounded-2xl overflow-hidden hover:bg-slate-900/80 transition-all group">
                                    <CardContent className="p-5 space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">{m.focusArea}</div>
                                                <div className="text-lg font-black text-white mt-1 group-hover:text-blue-400 transition-colors">{m.category}</div>
                                            </div>
                                            <Badge className={`uppercase text-[9px] font-black px-2 py-0.5 rounded-md ${m.masteryLevel === 'strong' ? 'bg-green-500/20 text-green-500 border-green-500/20' :
                                                m.masteryLevel === 'proficient' ? 'bg-blue-500/20 text-blue-500 border-blue-500/20' :
                                                    m.masteryLevel === 'developing' ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/20' :
                                                        'bg-rose-500/20 text-rose-500 border-rose-500/20'
                                                }`}>
                                                {m.masteryLevel.replace('_', ' ')}
                                            </Badge>
                                        </div>
                                        <div className="space-y-1.5">
                                            <div className="flex justify-between text-[10px] font-bold text-slate-400">
                                                <span>Proficiency level</span>
                                                <span>{Math.round(m.averageScore)}%</span>
                                            </div>
                                            <Progress value={m.averageScore} className="h-1.5 bg-slate-800" />
                                        </div>
                                        <div className="flex justify-between items-center pt-2 border-t border-white/5">
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                                                <Clock className="w-3 h-3" />
                                                Practiced {new Date(m.lastPracticedAt).toLocaleDateString()}
                                            </div>
                                            <div className="text-[10px] font-black text-blue-500 uppercase">
                                                {m.attemptsCount} attempts
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )) : (
                                <div className="col-span-2 py-12 text-center bg-slate-900/30 rounded-3xl border border-dashed border-white/10">
                                    <BookOpen className="w-10 h-10 text-slate-700 mx-auto mb-4" />
                                    <p className="text-slate-500 font-bold">No mastery data yet. Start practice to see progress.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Review Queue & Recommendations */}
                    <div className="lg:col-span-4 space-y-8">
                        {/* Due Today */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                                <Clock className="w-5 h-5 text-orange-500" />
                                Due Today
                                {dueToday.length > 0 && (
                                    <Badge className="bg-orange-500 text-white font-black">{dueToday.length}</Badge>
                                )}
                            </h3>
                            <div className="space-y-3">
                                {dueToday.length > 0 ? dueToday.map((item: any, i: number) => (
                                    <div
                                        key={i}
                                        className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-blue-500/50 transition-all"
                                        onClick={() => router.push(`/prep/question/${item.questionId}`)}
                                    >
                                        <div className="flex gap-4 items-center">
                                            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
                                                <TrendingUp className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="text-xs font-black text-white truncate max-w-[150px]">{item.question.questionText}</div>
                                                <div className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">{item.reason.replace('_', ' ')}</div>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-blue-500 transition-all" />
                                    </div>
                                )) : (
                                    <div className="p-6 text-center bg-slate-900/30 rounded-2xl border border-dashed border-white/10">
                                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">All caught up!</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Start Card */}
                        <Card className="bg-blue-600 rounded-3xl border-0 overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                            <CardContent className="p-8 space-y-6 relative">
                                <div className="space-y-2">
                                    <h4 className="text-2xl font-black leading-tight">Daily 15-Minute <br /> Focused Drill</h4>
                                    <p className="text-xs font-bold text-blue-100">AI-curated mix of 3 questions tailored to your weakest areas.</p>
                                </div>
                                <Button
                                    className="w-full bg-white text-blue-600 hover:bg-white/90 rounded-xl font-black uppercase tracking-widest text-[10px] h-12"
                                    onClick={() => router.push('/?mode=prep')} // Start from home with prep mode
                                >
                                    Start Daily Drill
                                    <Zap className="w-3 h-3 ml-2 fill-blue-600" />
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Recommended */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                                <Star className="w-5 h-5 text-yellow-500" />
                                Recommended next
                            </h3>
                            <div className="space-y-2">
                                {recommendations.map((rec: any, i: number) => (
                                    <Button
                                        key={i}
                                        variant="ghost"
                                        className="w-full justify-start h-auto p-4 rounded-2xl bg-white/5 hover:bg-white/10 text-left border border-white/5"
                                        onClick={() => router.push(`/?mode=prep&focus=${rec.focusArea}`)}
                                    >
                                        <div className="space-y-1">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">{rec.focusArea}</div>
                                            <div className="text-sm font-bold text-white flex items-center gap-2">
                                                Strengthen {rec.category}
                                                <ArrowRight className="w-3 h-3" />
                                            </div>
                                        </div>
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
