'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft,
    TrendingUp,
    Award,
    AlertTriangle,
    Calendar,
    Zap,
    Download,
    CheckCircle2
} from 'lucide-react';

export default function PrepReportPage() {
    const router = useRouter();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReport();
    }, []);

    const fetchReport = async () => {
        try {
            const res = await fetch('/api/prep/report');
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Failed to fetch report', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><Zap className="animate-pulse text-blue-600" /></div>;

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
            <div className="max-w-4xl mx-auto space-y-12">
                <div className="flex items-center justify-between gap-4">
                    <Button variant="ghost" className="text-slate-500 hover:text-white" onClick={() => router.push('/prep')}>
                        <ArrowLeft className="w-4 h-4 mr-2" /> back to dashboard
                    </Button>
                    <Button variant="outline" className="border-white/10 text-slate-400 rounded-xl" onClick={() => window.print()}>
                        <Download className="w-4 h-4 mr-2" /> Export PDF
                    </Button>
                </div>

                <div className="space-y-4 text-center">
                    <Badge className="bg-blue-600/20 text-blue-400 font-black uppercase tracking-widest text-[10px]">Strategic Analysis</Badge>
                    <h1 className="text-4xl md:text-6xl font-black text-white leading-none">
                        Your Mastery <span className="text-blue-600 italic">Report.</span>
                    </h1>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Strengths */}
                    <Card className="bg-slate-900/50 border-white/5 rounded-3xl overflow-hidden">
                        <CardHeader className="bg-green-500/10 border-b border-white/5 py-6">
                            <CardTitle className="text-sm font-black text-green-500 uppercase tracking-widest flex items-center gap-2">
                                <Award className="w-5 h-5" /> Core Strengths
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-4">
                            {data.strengths.length > 0 ? data.strengths.map((s: any, i: number) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                                    <span className="font-bold text-slate-200">{s.focusArea}</span>
                                    <Badge className="bg-green-500/20 text-green-500">{Math.round(s.averageScore)}%</Badge>
                                </div>
                            )) : <p className="text-slate-500 italic text-sm">Keep practicing to build your strength profile.</p>}
                        </CardContent>
                    </Card>

                    {/* Weaknesses */}
                    <Card className="bg-slate-900/50 border-white/5 rounded-3xl overflow-hidden">
                        <CardHeader className="bg-rose-500/10 border-b border-white/5 py-6">
                            <CardTitle className="text-sm font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5" /> Growth Targets
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-4">
                            {data.weaknesses.length > 0 ? data.weaknesses.map((w: any, i: number) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                                    <span className="font-bold text-slate-200">{w.focusArea}</span>
                                    <Badge className="bg-rose-500/20 text-rose-500">{Math.round(w.averageScore)}%</Badge>
                                </div>
                            )) : <p className="text-slate-500 italic text-sm">No critical weaknesses identified!</p>}
                        </CardContent>
                    </Card>
                </div>

                {/* Next 7 Days Plan */}
                <Card className="bg-blue-600 rounded-3xl border-0 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
                    <CardHeader className="p-10 pb-4">
                        <CardTitle className="text-sm font-black text-blue-100 uppercase tracking-widest flex items-center gap-2">
                            <Calendar className="w-5 h-5" /> Personalized 7-Day Growth Plan
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-10 pt-0 space-y-6">
                        <div className="grid gap-4">
                            {data.plan.map((item: string, i: number) => (
                                <div key={i} className="flex items-start gap-4 p-5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                                    <div className="w-8 h-8 rounded-xl bg-white text-blue-600 flex items-center justify-center font-black shrink-0">
                                        {i + 1}
                                    </div>
                                    <p className="font-bold text-white text-lg leading-snug">{item}</p>
                                </div>
                            ))}
                        </div>
                        <Button
                            className="w-full h-16 bg-slate-950 hover:bg-black text-white rounded-2xl font-black uppercase tracking-widest text-xs"
                            onClick={() => router.push('/')}
                        >
                            Execute Plan
                            <Zap className="w-4 h-4 ml-2 fill-white" />
                        </Button>
                    </CardContent>
                </Card>

                {/* Score Trend Placeholder */}
                <div className="space-y-6 text-center">
                    <h3 className="text-xl font-black uppercase tracking-tight text-slate-500">Mastery Momentum</h3>
                    <div className="h-40 bg-slate-900/30 rounded-3xl border border-dashed border-white/5 flex items-center justify-center">
                        <div className="flex items-center gap-2 text-slate-700 font-bold italic">
                            <CheckCircle2 className="w-5 h-5" />
                            Consistency identified. Your average score is trending upwards.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
