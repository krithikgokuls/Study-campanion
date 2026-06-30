import React, { useState, useEffect } from 'react';
import { Sparkles, AlertTriangle, Play, BookOpen, Clock, Zap, Flame, Award, RefreshCw, ChevronRight } from 'lucide-react';
import { Task, FlashcardDeck, Note, PomodoroSession, StudyRecommendation } from '../types';

interface AiAdvisorProps {
  tasks: Task[];
  decks: FlashcardDeck[];
  notes: Note[];
  sessions: PomodoroSession[];
  onNavigate: (tab: string, targetId?: string) => void;
}

export default function AiAdvisor({ tasks, decks, notes, sessions, onNavigate }: AiAdvisorProps) {
  const [recommendations, setRecommendations] = useState<StudyRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, decks, notes, sessions }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to get study recommendations');
      }

      const data = await response.json();
      setRecommendations(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to connect with AI Coach. Make sure GEMINI_API_KEY is active.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch recommendations on initial load, or when core assets change
  useEffect(() => {
    fetchRecommendations();
  }, [tasks.length, decks.length, notes.length, sessions.length]);

  // Calculate some fun study metrics
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const urgentTasks = pendingTasks.filter(t => {
    const today = new Date();
    const dueDate = new Date(t.dueDate);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 2 || t.priority === 'high';
  });

  const totalFocusMinutes = sessions
    .filter(s => s.type === 'focus')
    .reduce((acc, curr) => acc + curr.duration, 0);

  const todaySessionsCount = sessions.filter(s => {
    const sDate = new Date(s.timestamp).toDateString();
    const today = new Date().toDateString();
    return sDate === today;
  }).length;

  const currentStreak = todaySessionsCount > 0 ? Math.min(todaySessionsCount, 4) : 0; // Simulated focus level for the day

  return (
    <div className="space-y-6" id="ai-advisor-panel">
      {/* Premium Bento Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition duration-200 flex items-center space-x-4 group">
          <div className="p-3 bg-gradient-to-tr from-amber-50 to-orange-50 group-hover:scale-105 transition-transform text-amber-600 rounded-xl">
            <Flame className="w-5.5 h-5.5 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Today's Focus</p>
            <h3 className="text-lg font-extrabold text-slate-800 font-display">{todaySessionsCount} Sessions</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition duration-200 flex items-center space-x-4 group">
          <div className="p-3 bg-gradient-to-tr from-indigo-50 to-blue-50 group-hover:scale-105 transition-transform text-indigo-600 rounded-xl">
            <Clock className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Focus Time</p>
            <h3 className="text-lg font-extrabold text-slate-800 font-display">{totalFocusMinutes} Mins</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition duration-200 flex items-center space-x-4 group">
          <div className="p-3 bg-gradient-to-tr from-rose-50 to-pink-50 group-hover:scale-105 transition-transform text-rose-600 rounded-xl">
            <AlertTriangle className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Urgent Tasks</p>
            <h3 className="text-lg font-extrabold text-slate-800 font-display">{urgentTasks.length} Pending</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition duration-200 flex items-center space-x-4 group">
          <div className="p-3 bg-gradient-to-tr from-emerald-50 to-teal-50 group-hover:scale-105 transition-transform text-emerald-600 rounded-xl">
            <Award className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Study Readiness</p>
            <h3 className="text-lg font-extrabold text-slate-800 font-display">
              {pendingTasks.length === 0 ? 'Excellent' : pendingTasks.length > 5 ? 'Overloaded' : 'Optimal'}
            </h3>
          </div>
        </div>
      </div>

      {/* Proactive Advisor Card */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl border border-slate-800">
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-15 pointer-events-none"></div>
        <div className="absolute left-1/3 bottom-0 -mb-12 w-80 h-80 bg-emerald-500 rounded-full blur-3xl opacity-10 pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide border border-indigo-400/20 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Proactive AI Mindset Advisor</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight font-display">
              Analyze, Schedule, & Learn Smartly
            </h2>
            <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
              Your Companion tracks active task categories, note counts, and Pomodoro logs to compile custom spaced-repetition schedules and micro-goals.
            </p>
          </div>

          <button
            onClick={fetchRecommendations}
            disabled={loading}
            className="flex items-center justify-center space-x-2 bg-white hover:bg-slate-100 text-slate-950 px-6 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg hover:shadow-white/10 active:scale-98 disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analyzing...' : 'Recalculate Plan'}</span>
          </button>
        </div>

        {/* Dynamic Prompt / Status Message */}
        {!loading && !error && recommendations.length === 0 && (
          <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-xl text-center text-xs text-indigo-200">
            Click "Recalculate Plan" to trigger your AI advisor! Add some tasks or notes first to get customized coaching.
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl text-xs">
            <p className="font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              AI Connection Issue
            </p>
            <p className="mt-1 text-xs text-rose-200/80">{error}</p>
          </div>
        )}
      </div>

      {/* AI Recommendations Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-display">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          Proactive Coaching Recommendations
        </h3>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-3 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                <div className="h-10 bg-slate-100 rounded mt-4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.length === 0 ? (
              <div className="col-span-full bg-white border border-slate-100/80 p-8 rounded-2xl text-center text-slate-500 text-xs">
                No active recommendations yet. Try clicking "Recalculate Plan" to fetch AI recommendations based on your workspace tasks!
              </div>
            ) : (
              recommendations.map((rec, i) => {
                const borderStyles = {
                  urgent: 'border-rose-100 bg-rose-50/15 hover:border-rose-200 shadow-xs',
                  high: 'border-amber-100 bg-amber-50/15 hover:border-amber-200 shadow-xs',
                  normal: 'border-slate-100 bg-white hover:border-slate-200 shadow-xs',
                };

                const badgeStyles = {
                  urgent: 'bg-rose-50 text-rose-700 border-rose-100',
                  high: 'bg-amber-50 text-amber-700 border-amber-100',
                  normal: 'bg-slate-50 text-slate-600 border-slate-100',
                };

                const actionIcon = {
                  study: <Clock className="w-4 h-4 text-indigo-500" />,
                  review: <BookOpen className="w-4 h-4 text-violet-500" />,
                  break: <Play className="w-4 h-4 text-emerald-500 animate-pulse" />,
                  organization: <Zap className="w-4 h-4 text-amber-500" />,
                };

                return (
                  <div
                    key={i}
                    className={`p-5 rounded-2xl border transition duration-200 flex flex-col justify-between hover:shadow-md group ${borderStyles[rec.priority]}`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide border uppercase font-mono ${badgeStyles[rec.priority]}`}>
                          {rec.priority}
                        </span>
                        <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 font-bold bg-slate-50 border border-slate-100/80 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                          {actionIcon[rec.actionType]}
                          <span>{rec.actionType}</span>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors font-display">
                          {rec.title}
                        </h4>
                        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                          {rec.reason}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-dashed border-slate-100 flex items-center justify-between">
                      <div className="text-xs text-indigo-600 font-semibold italic flex-1 mr-3 line-clamp-1">
                        💡 {rec.suggestedAction}
                      </div>

                      <button
                        onClick={() => {
                          let targetTab = 'tasks';
                          if (rec.actionType === 'review') targetTab = 'flashcards';
                          if (rec.actionType === 'study' || rec.actionType === 'break') targetTab = 'pomodoro';
                          if (rec.actionType === 'organization') targetTab = 'notepad';
                          onNavigate(targetTab, rec.targetId);
                        }}
                        className="shrink-0 flex items-center space-x-1 bg-slate-900 hover:bg-indigo-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 active:scale-95"
                      >
                        <span>Act</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Proactive Tip of the Day */}
      <div className="bg-gradient-to-r from-indigo-50/50 to-violet-50/30 border border-indigo-100/50 rounded-2xl p-5 flex items-start space-x-4">
        <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl shrink-0">
          <Sparkles className="w-5 h-5 text-indigo-600" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-indigo-950 text-sm font-display">Study Coaching Protocol: "Spaced Repetition & Focus Cycles"</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your study companion integrates Pomodoro rhythms with active recall decks. To study efficiently, use the Notepad to transcribe major topics, click the AI flashcard generator, then immediately open the Pomodoro timer to review them. This consolidates memory in half the time!
          </p>
        </div>
      </div>
    </div>
  );
}
