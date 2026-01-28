'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Brain, Sparkles, CheckCircle2, AlertCircle, RefreshCcw, LayoutDashboard, Database, PlusCircle } from 'lucide-react';

export default function AdminQuestionsPage() {
    const [track, setTrack] = useState<'frontend' | 'fullstack'>('frontend');
    const [focusArea, setFocusArea] = useState('JavaScript Core');
    const [count, setCount] = useState(5);
    const [loading, setLoading] = useState(false);
    const [questions, setQuestions] = useState<any[]>([]);

    // Fetch current draft questions
    const fetchQuestions = async () => {
        const res = await fetch('/api/admin/questions'); // I'll need to create this simple list API
        if (res.ok) {
            const data = await res.json();
            setQuestions(data);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, []);

    const generateQuestions = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/generate-questions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ track, focusArea, count }),
            });

            if (res.ok) {
                alert('Questions generated as DRAFT!');
                fetchQuestions();
            } else {
                throw new Error('Generation failed');
            }
        } catch (error) {
            console.error(error);
            alert('Failed to generate questions');
        } finally {
            setLoading(false);
        }
    };

    const activateQuestion = async (id: string) => {
        const res = await fetch(`/api/admin/questions/${id}/activate`, { method: 'POST' });
        if (res.ok) {
            fetchQuestions();
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
            <div className="max-w-7xl mx-auto space-y-10">
                <header className="flex justify-between items-center bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-6">
                        <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg shadow-indigo-500/20">
                            <Database className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black tracking-tight">Question Engine</h1>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Admin Controlled Content Management</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <Button variant="outline" className="rounded-xl font-bold" onClick={() => window.location.href = '/'}>
                            <LayoutDashboard className="w-4 h-4 mr-2" />
                            To Dashboard
                        </Button>
                    </div>
                </header>

                <div className="grid lg:grid-cols-12 gap-10">
                    {/* Control Panel */}
                    <Card className="lg:col-span-4 border-0 shadow-2xl rounded-[2rem] overflow-hidden sticky top-8">
                        <div className="h-2 bg-gradient-to-r from-indigo-600 to-purple-600" />
                        <CardHeader className="pt-8 px-8">
                            <CardTitle className="text-xl font-black">AI Content Miner</CardTitle>
                            <CardDescription className="text-xs font-bold uppercase tracking-widest text-slate-400">Generate curated draft questions</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-500">Target Track</label>
                                <Select value={track} onValueChange={(v: any) => setTrack(v)}>
                                    <SelectTrigger className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 font-bold">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="frontend">Frontend</SelectItem>
                                        <SelectItem value="fullstack">Fullstack</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-500">Focus Subject</label>
                                <Input
                                    value={focusArea}
                                    onChange={(e) => setFocusArea(e.target.value)}
                                    placeholder="e.g. JavaScript Core"
                                    className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 font-bold"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-500">Quantity</label>
                                <Input
                                    type="number"
                                    value={count}
                                    onChange={(e) => setCount(parseInt(e.target.value))}
                                    className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-0 font-bold"
                                />
                            </div>

                            <Button
                                onClick={generateQuestions}
                                disabled={loading}
                                className="w-full h-16 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg transition-all group"
                            >
                                {loading ? (
                                    <RefreshCcw className="w-6 h-6 animate-spin" />
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                        Generate Drafts
                                    </div>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Question List */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Pending Review & Active Library</h2>
                            <Badge variant="outline" className="rounded-full px-4">{questions.length} Questions</Badge>
                        </div>

                        {questions.length === 0 ? (
                            <div className="py-40 text-center glass-panel bg-white/50 dark:bg-slate-900/50 rounded-[3rem] border-dashed border-2 border-slate-200 dark:border-slate-800">
                                <Brain className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                                <p className="text-slate-400 font-bold">No questions found in the archive.</p>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {questions.map((q: any) => (
                                    <Card key={q.id} className="glass-panel border-0 shadow-lg rounded-3xl overflow-hidden hover:shadow-2xl transition-all group">
                                        <CardHeader className="pb-4">
                                            <div className="flex justify-between items-start">
                                                <div className="flex gap-2 mb-2">
                                                    <Badge className={`${q.status === 'active' ? 'bg-green-600' : 'bg-orange-500'} text-[9px] font-black uppercase`}>
                                                        {q.status}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-[9px] uppercase font-bold">{q.track}</Badge>
                                                    <Badge variant="secondary" className="text-[9px] uppercase font-bold text-indigo-600">{q.focusArea}</Badge>
                                                </div>
                                                <div className="text-[10px] font-bold text-slate-400">Difficulty {q.difficulty}/5</div>
                                            </div>
                                            <CardTitle className="text-lg font-black leading-snug">
                                                {q.questionText}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="pb-6">
                                            <p className="text-xs text-slate-500 line-clamp-2 italic mb-6">M.A.: {q.modelAnswer}</p>
                                            <div className="flex gap-3">
                                                {q.status === 'draft' && (
                                                    <Button
                                                        onClick={() => activateQuestion(q.id)}
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold px-6"
                                                    >
                                                        Activate Question
                                                    </Button>
                                                )}
                                                <Button variant="ghost" size="sm" className="rounded-xl font-bold text-slate-400 hover:text-red-500">
                                                    Archive
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
