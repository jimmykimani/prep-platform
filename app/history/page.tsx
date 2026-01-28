'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ChevronRight, Calendar, User, BarChart } from 'lucide-react';

type Session = {
    id: string;
    track: string;
    level: string;
    status: string;
    createdAt: string;
    overallScore: number | null;
    recommendation: string | null;
    _count: {
        turns: number;
    };
};

export default function HistoryPage() {
    const router = useRouter();
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/sessions')
            .then((res) => res.json())
            .then((data) => {
                setSessions(data.sessions || []);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setLoading(false);
            });
    }, []);

    const getRecommendationColor = (rec: string | null) => {
        if (!rec) return 'text-slate-400';
        if (rec === 'strong_yes' || rec === 'yes') return 'text-green-600 dark:text-green-400';
        if (rec === 'lean_yes') return 'text-blue-600 dark:text-blue-400';
        if (rec === 'lean_no') return 'text-orange-600 dark:text-orange-400';
        return 'text-red-600 dark:text-red-400';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-blue-950 py-12">
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="mb-8 flex justify-between items-end">
                    <div>
                        <Button onClick={() => router.push('/')} variant="ghost" className="mb-4 pl-0 hover:bg-transparent">
                            ← Back to Dashboard
                        </Button>
                        <h1 className="text-4xl font-bold text-gradient">Interview History</h1>
                        <p className="text-slate-600 dark:text-slate-400 mt-2">
                            Review your past performance and track your growth
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <p className="text-lg animate-pulse">Loading your sessions...</p>
                    </div>
                ) : sessions.length === 0 ? (
                    <Card className="glass-panel py-12 text-center">
                        <CardContent>
                            <p className="text-xl text-slate-600 mb-6">You haven't completed any interviews yet.</p>
                            <Button onClick={() => router.push('/')} size="lg">
                                Start Your First Interview
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {sessions.map((session) => (
                            <Card
                                key={session.id}
                                className="glass-card cursor-pointer group"
                                onClick={() => router.push(session.status === 'completed' ? `/report/${session.id}` : `/interview/${session.id}`)}
                            >
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Badge variant={session.track === 'frontend' ? 'default' : 'secondary'}>
                                                    {session.track.toUpperCase()}
                                                </Badge>
                                                <Badge variant="outline">{session.level.toUpperCase()}</Badge>
                                                {session.status === 'in_progress' && (
                                                    <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200">
                                                        IN PROGRESS
                                                    </Badge>
                                                )}
                                            </div>
                                            <h3 className="text-xl font-bold flex items-center gap-2">
                                                {session.track === 'frontend' ? 'Frontend' : 'Fullstack'} Engineer Interview
                                                <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
                                            </h3>
                                            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    {format(new Date(session.createdAt), 'PPP')}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <BarChart className="w-4 h-4" />
                                                    {session._count.turns} Questions
                                                </span>
                                            </div>
                                        </div>

                                        {session.status === 'completed' ? (
                                            <div className="flex items-center gap-6 text-right">
                                                <div className="hidden sm:block">
                                                    <p className="text-sm text-slate-500 mb-1">Recommendation</p>
                                                    <p className={`font-bold ${getRecommendationColor(session.recommendation)}`}>
                                                        {session.recommendation?.toUpperCase().replace('_', ' ')}
                                                    </p>
                                                </div>
                                                <div className="bg-blue-600 text-white p-3 rounded-xl min-w-[80px] text-center shadow-lg shadow-blue-500/20">
                                                    <p className="text-[10px] uppercase font-bold opacity-80">Score</p>
                                                    <p className="text-2xl font-black">{session.overallScore}</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <Button variant="outline" className="md:w-auto w-full">
                                                Resume Interview
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
