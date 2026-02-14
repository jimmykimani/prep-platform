'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { History, Zap, Brain, ShieldCheck, Code2, Rocket, ArrowRight, Sparkles, GraduationCap } from 'lucide-react';

const TRACK_FOCUS_AREAS = {
  frontend: [
    { label: 'Framework & UI', areas: ['React'] },
    { label: 'JavaScript-Heavy (2026 Priority)', areas: ['JavaScript Core', 'JavaScript Async', 'JavaScript Debugging', 'JavaScript Architecture', 'Browser Internals', 'Real-World JS Scenarios'] },
    { label: 'Engineering & Platform', areas: ['Performance', 'Testing', 'Frontend System Design', 'Accessibility', 'Security', 'State Management', 'Bundling', 'GraphQL'] }
  ],
  fullstack: [
    { label: 'Frontend', areas: ['React', 'Performance'] },
    { label: 'Backend / Systems', areas: ['API Design', 'Authentication', 'Databases', 'Caching', 'Scalability', 'Observability', 'Queues & Jobs', 'System Design', 'DevOps / CI-CD', 'Security', 'GraphQL'] }
  ]
};

export default function HomePage() {
  const router = useRouter();
  const [track, setTrack] = useState<'frontend' | 'fullstack'>('frontend');
  const [level, setLevel] = useState<'mid' | 'senior'>('mid');
  const [mode, setMode] = useState<'prep' | 'interview'>('prep');
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Requirement 1: Focus areas update dynamically based on track
  const currentSections = useMemo(() => TRACK_FOCUS_AREAS[track], [track]);

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const startSession = async () => {
    setLoading(true);
    try {
      if (mode === 'prep') {
        // Initialize a prep session
        const res = await fetch('/api/prep/session/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            track,
            level,
            focusAreas: selectedAreas
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || errData.details || 'Failed to start prep session');
        }

        const { sessionId } = await res.json();
        router.push(`/prep/session/${sessionId}`);
        return;
      }

      const res = await fetch('/api/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track,
          level,
          focusTags: selectedAreas // Requirement 1: Persist selected focus areas
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || errData.details || 'Failed to start session');
      }

      const { sessionId } = await res.json();
      router.push(`/interview/${sessionId}`);
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Failed to start session');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Decorative Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent" />
        <div className="absolute top-40 right-[10%] w-[30%] h-[30%] rounded-full bg-blue-400/10 blur-[120px]" />
        <div className="absolute bottom-20 left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-400/10 blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 py-16 relative">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 text-blue-600 border border-blue-600/20 text-xs font-black uppercase tracking-tighter">
              <Sparkles className="w-3 h-3" />
              2026 Technical Interview Simulator
            </div>
            <h1 className="text-3xl md:text-8xl font-black tracking-tight leading-[0.9] text-slate-900 dark:text-white">
              {mode === 'prep' ? (
                <>Master every <br className="hidden md:block" /> <span className="text-blue-600 italic">Skill.</span></>
              ) : (
                <>Bridge the gap to <br className="hidden md:block" /> <span className="text-blue-600 italic">Seniority.</span></>
              )}
            </h1>
            <p className="text-base md:text-xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed px-4">
              {mode === 'prep' ? (
                "Personalized learning paths, spaced-repetition drills, and mastery tracking to turn weaknesses into strengths."
              ) : (
                "High-depth JavaScript reasoning, system design thinking, and AI mentorship. Mirrors hiring loops at Stripe, Meta, and Netflix."
              )}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4 px-4">
              <Button
                onClick={() => setMode('prep')}
                variant={mode === 'prep' ? 'default' : 'outline'}
                className={`h-12 w-full sm:w-auto px-8 rounded-xl font-bold gap-2 transition-all ${mode === 'prep' ? 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20' : ''}`}
              >
                <GraduationCap className="w-4 h-4" />
                Prep Mode
              </Button>
              <Button
                onClick={() => setMode('interview')}
                variant={mode === 'interview' ? 'default' : 'outline'}
                className={`h-12 w-full sm:w-auto px-8 rounded-xl font-bold gap-2 transition-all ${mode === 'interview' ? 'bg-slate-900 hover:bg-black text-white' : ''}`}
              >
                <ShieldCheck className="w-4 h-4" />
                Simulation
              </Button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 items-start">
            {/* Control Panel */}
            <Card className="lg:col-span-8 border-0 shadow-2xl shadow-blue-500/5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
              <CardHeader className="pb-6 pt-8 px-6 md:px-10 text-center md:text-left">
                <CardTitle className="text-xl md:text-2xl font-black">
                  {mode === 'prep' ? 'Practice Setup' : 'Configure Sim'}
                </CardTitle>
                <CardDescription className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                  {mode === 'prep' ? 'Target specific areas for mastery' : 'Select your specialized track'}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-6 md:px-10 pb-10 space-y-8">
                <div className="grid sm:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Track</Label>
                    <Select value={track} onValueChange={(v: any) => {
                      setTrack(v);
                      setSelectedAreas([]); // Reset focus areas on track change
                    }}>
                      <SelectTrigger className="h-14 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-2xl font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="frontend" className="font-bold">Frontend Engineer (Pure JS/React)</SelectItem>
                        <SelectItem value="fullstack" className="font-bold">Fullstack Engineer (E2E Systems)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Level</Label>
                    <Select value={level} onValueChange={(v: any) => setLevel(v)}>
                      <SelectTrigger className="h-14 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-2xl font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mid" className="font-bold">Mid-Level (Focused Execution)</SelectItem>
                        <SelectItem value="senior" className="font-bold">Senior (Architectural Thinking)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-6">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Specialized Focus (Selection Weighted)</Label>
                  <div className="space-y-6">
                    {currentSections.map((section) => (
                      <div key={section.label} className="space-y-3">
                        <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{section.label}</h4>
                        <div className="flex flex-wrap gap-2">
                          {section.areas.map((area) => (
                            <button
                              key={area}
                              onClick={() => toggleArea(area)}
                              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${selectedAreas.includes(area)
                                ? 'bg-blue-600 border-blue-600 text-white translate-y-[-2px] shadow-lg shadow-blue-500/20'
                                : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-500 hover:border-blue-200'
                                }`}
                            >
                              {area}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={startSession}
                  disabled={loading}
                  className={`w-full h-16 md:h-20 text-lg md:text-xl font-black rounded-2xl shadow-2xl transition-all hover:scale-[1.01] active:scale-[0.98] group ${mode === 'prep' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-900 hover:bg-black'} text-white`}
                >
                  {loading ? (
                    <div className="flex items-center gap-3">
                      <Zap className="w-5 h-5 animate-pulse" />
                      Initializing...
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      {mode === 'prep' ? 'Start Preparing' : 'Enter Loop'}
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Side Features */}
            <div className="lg:col-span-4 space-y-6">
              {[
                { icon: Brain, title: 'Adaptive Selector', text: 'Selects the high-impact questions from our 400+ bank based on your current gaps.', color: 'text-blue-500 bg-blue-50' },
                { icon: Code2, title: 'JS Runtime Depth', text: 'Tests Event Loop mechanics, Proxy patterns, and Garbage Collection scenarios.', color: 'text-purple-500 bg-purple-50' },
                { icon: GraduationCap, title: 'Mentor-Mode v2', text: 'Generates polished, interview-ready versions of your specific answers.', color: 'text-indigo-500 bg-indigo-50' },
                { icon: ShieldCheck, title: 'FAANG-Standard', text: 'Evaluation rubrics matched against L5/L6 hiring bars at Big Tech.', color: 'text-green-500 bg-green-50' },
              ].map((item, i) => (
                <div key={i} className="p-6 rounded-3xl bg-white dark:bg-slate-900/50 shadow-xl shadow-slate-200/20 border border-slate-50 dark:border-slate-800 flex gap-5 group hover:translate-x-1 transition-all">
                  <div className={`p-4 rounded-2xl shrink-0 h-fit ${item.color} dark:bg-slate-800`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors uppercase tracking-tight text-sm">{item.title}</h4>
                    <p className="text-xs font-bold text-slate-400 leading-relaxed mt-1">{item.text}</p>
                  </div>
                </div>
              ))}

              <Card className="border-0 bg-blue-600 text-white rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-10">
                  <Rocket className="w-32 h-32 rotate-12" />
                </div>
                <h3 className="text-xl font-black leading-tight">Ready to lead?</h3>
                <p className="text-sm font-bold text-blue-100 mt-2">New Senior Frontend System Design questions added for 2026.</p>
                <Button variant="secondary" className="mt-6 w-full rounded-xl font-black uppercase tracking-widest text-[10px]">Upgrade to Pro</Button>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .text-gradient {
          background: linear-gradient(to right, #1e293b, #3b82f6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>
    </div>
  );
}
