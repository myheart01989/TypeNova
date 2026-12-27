import React, { useEffect, useMemo, useState } from 'react';
import { Send, MessageSquareText, ArrowRight, Info, Loader2 } from 'lucide-react';
import { useTypingStore } from '../hooks/useTypingStore';
import { getSummaryStats, getWeakKeys } from '../utils/typingMath';

interface ChatMessage {
  id: string;
  role: 'user' | 'coach' | 'error';
  text: string;
  drill?: string;
}

const SUGGESTED_QUESTIONS = [
  'How can I improve my typing speed?',
  'Why am I making so many mistakes?',
  'How should I position my fingers?',
  'How can I reach 60 WPM?',
  'Create a custom typing exercise for me.',
];

function extractDrill(text: string): { body: string; drill?: string } {
  const marker = /Practice Drill:\s*/i;
  const match = text.match(marker);
  if (!match || match.index === undefined) return { body: text };
  const body = text.slice(0, match.index).trim();
  const drill = text.slice(match.index + match[0].length).replace(/^["'`]+|["'`]+$/g, '').trim();
  return { body, drill: drill.length >= 8 ? drill : undefined };
}

export function AiCoachPage() {
  const { progress, launchPractice, openLesson } = useTypingStore();
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const stats = useMemo(() => getSummaryStats(progress), [progress]);
  const weakKeys = useMemo(() => getWeakKeys(progress.keyMistakes, progress.keyAttempts, 6), [progress.keyMistakes, progress.keyAttempts]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/coach/status')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setAiAvailable(Boolean(data?.available));
      })
      .catch(() => {
        if (!cancelled) setAiAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const askCoach = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setLoading(true);

    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          stats: {
            avgWpm: stats.avgWpm,
            bestWpm: stats.bestWpm,
            avgAccuracy: stats.avgAccuracy,
            completedLessons: stats.completedLessons,
            totalTests: stats.totalTests,
            streak: progress.currentStreak,
            weakKeys: weakKeys.map((k) => k.key),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 503) {
          setAiAvailable(false);
        }
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text: data?.message || 'Could not reach the optional AI coach right now. All regular typing lessons and tests work normally.',
          },
        ]);
        return;
      }

      const parsed = extractDrill(String(data.reply || ''));
      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          role: 'coach',
          text: parsed.body,
          drill: parsed.drill,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Network error reaching the AI coach. All core TypeNova features remain fully available offline.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    askCoach(input);
  };

  return (
    <div className="space-y-6 animate-pop-in max-w-4xl">
      <div className="space-y-1">
        <div className="text-xs font-medium text-[#7657F6]">Optional Guidance</div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
          Typing Coach
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Ask questions about posture, accuracy, or reaching your target WPM. All core TypeNova lessons, tests, and games are 100% free and never require AI.
        </p>
      </div>

      {/* Availability Note when offline */}
      {aiAvailable === false && (
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#4385F5]" />
          <div>
            The optional live AI coach is currently unavailable on this server. You can continue using every built-in lesson, typing test, practice drill, game, and analytics chart freely—and below are instant data-driven recommendations based on your saved progress.
          </div>
        </div>
      )}

      {/* Your Current Snapshot + Quick Local Drills */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-2">
          <h2 className="text-sm font-display font-bold text-[#101828] dark:text-white">
            Your Built-In Coaching Plan
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {stats.totalSessions === 0
              ? 'Start with Level 1 to build comfortable finger placement on the raised bumps of F and J. Once you can type the home row without looking, take a 30-second test to unlock custom stats.'
              : stats.avgAccuracy < 93
                ? `Your current average accuracy is ${stats.avgAccuracy}%. Spend 10 minutes practicing short sentences calmly so your fingers build accurate muscle memory before increasing pace.`
                : `Great consistency at ${stats.avgWpm} WPM and ${stats.avgAccuracy}% accuracy! Challenge yourself with Common 500 words or 2-minute typing tests to build steady endurance.`}
          </p>
          {weakKeys.length > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Top keys to reinforce:{' '}
              <span className="font-mono font-semibold text-[#101828] dark:text-white">
                {weakKeys.map((k) => k.key.toUpperCase()).join(', ')}
              </span>
            </p>
          )}
        </div>
        <div className="flex flex-col justify-center gap-2">
          <button
            type="button"
            onClick={() => openLesson('l1-1')}
            className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-colors"
          >
            <span>Posture & home row guide</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => launchPractice('common-100')}
            className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#7657F6]/10 text-[#7657F6] hover:bg-[#7657F6]/20 text-xs font-semibold transition-colors"
          >
            <span>Common 100 words drill</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Coach Chat */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <MessageSquareText className="w-4 h-4 text-[#7657F6]" />
          <h2 className="text-sm font-display font-bold text-[#101828] dark:text-white">
            Ask the Typing Coach
          </h2>
        </div>

        <div className="p-6 space-y-4 min-h-[200px] max-h-[420px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Choose a quick question below or write your own:
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={aiAvailable === false || loading}
                    onClick={() => askCoach(q)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#7657F6] disabled:opacity-50 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#7657F6] text-white'
                      : msg.role === 'error'
                        ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-[#101828] dark:text-slate-100'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.drill && (
                  <button
                    type="button"
                    onClick={() => launchPractice('custom', msg.drill)}
                    className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#22C55E] hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                  >
                    <span>Practice this custom drill</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="inline-flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#7657F6]" />
              <span>Preparing your coaching tip...</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={aiAvailable === false || loading}
            maxLength={800}
            placeholder={aiAvailable === false ? 'Live AI coach unavailable — use built-in lessons anytime' : 'Ask about typing technique, speed, or request a drill...'}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#7657F6] disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={aiAvailable === false || loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] disabled:opacity-50 text-white text-sm font-semibold transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
