import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  Lock,
  Mail,
  Sparkles,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AuthResponse, LearningStyle } from '../../shared/types.ts';
import { api } from '../api.ts';

const INTEREST_CHOICES = [
  'Machine Learning',
  'Python',
  'Data Visualization',
  'SQL',
  'Statistics',
  'React & TypeScript',
  'Cloud & DevOps',
  'Analytics',
];

const TRACK_CHOICES = [
  'Applied AI & Data Science',
  'Full-Stack & Cloud Engineering',
  'Product Analytics & BI',
  'Algorithms & System Design',
];

interface AuthScreenProps {
  initialInviteCode?: string;
  onAuthenticated: (auth: AuthResponse) => void;
}

export function AuthScreen({ initialInviteCode = '', onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialInviteCode ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [track, setTrack] = useState(TRACK_CHOICES[0]);
  const [learningStyle, setLearningStyle] = useState<LearningStyle>('Hands-on');
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(10);
  const [interests, setInterests] = useState<string[]>(['Python', 'Machine Learning']);
  const [inviteCode, setInviteCode] = useState(initialInviteCode);

  const [demos, setDemos] = useState<
    Array<{ id: string; name: string; email: string; track: string; avatarColor: string; xp: number; streakDays: number }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getDemos().then(setDemos).catch(() => {});
  }, []);

  const toggleInterest = (tag: string) => {
    setInterests((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        onAuthenticated(res);
      } else {
        const res = await api.register({
          name,
          email,
          password,
          track,
          learningStyle,
          weeklyGoalHours,
          interests: interests.length > 0 ? interests : ['Python'],
          inviteCode: inviteCode.trim() || undefined,
        });
        onAuthenticated(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (studentId: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.loginDemo(studentId);
      onAuthenticated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white flex flex-col lg:flex-row">
      {/* Left Editorial Hero Panel */}
      <div className="lg:w-[46%] p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #0ea5e9 0%, transparent 70%)' }}
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-extrabold text-lg shadow-lg shadow-emerald-500/20">
              S
            </div>
            <div>
              <div className="font-display font-extrabold text-xl tracking-tight text-white">
                SkillGrow
              </div>
              <div className="text-[11px] text-emerald-300 font-medium">
                Personal AI Learning Intelligence
              </div>
            </div>
          </div>

          {initialInviteCode && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1.5 text-xs font-medium text-emerald-200">
              <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                You were invited with code <strong className="font-mono-num">{initialInviteCode}</strong> — sign up to connect!
              </span>
            </div>
          )}

          <h1 className="mt-8 text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
            Your skills, test analytics, and AI study path in one place.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
            Sign in to track your own learning progress, generate adaptive weekly &amp; monthly analytics, and share your invite link to study alongside friends.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-emerald-400 shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">AI-Powered Personalized Paths</div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Analyzes your skill gaps, interests, and test misses to sequence the exact resources you need next.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-sky-400 shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Weekly, Monthly &amp; Test Reports</div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Exportable performance analytics with 30-day heatmaps, difficulty accuracy, and question-level reviews.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-amber-400 shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Shareable Study Circle</div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Share your personal invite link with friends to compare streaks, XP, and weekly study momentum.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
          <span>Every learner gets isolated progress &amp; analytics</span>
          <span className="text-emerald-400 font-mono-num">v2.0 · Auth + Study Circle</span>
        </div>
      </div>

      {/* Right Auth Card Panel */}
      <div className="flex-1 bg-stone-100 text-slate-900 p-6 sm:p-10 lg:p-14 flex items-center justify-center">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-sm">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 rounded-2xl bg-stone-100 p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#0B0F19] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#0B0F19] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900">
              {mode === 'login' ? 'Welcome back to SkillGrow' : 'Start your personalized track'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {mode === 'login'
                ? 'Sign in with your email to resume your learning analytics.'
                : 'Create your account in seconds—invite friends anytime.'}
            </p>

            {error && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Samira Verma"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/50 pl-9 pr-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 pl-9 pr-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password {mode === 'register' && <span className="text-slate-400 font-normal">(min 6 chars)</span>}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    minLength={6}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 pl-9 pr-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Track</label>
                      <select
                        value={track}
                        onChange={(e) => setTrack(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-2.5 py-2 text-xs font-medium text-slate-800"
                      >
                        {TRACK_CHOICES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Style</label>
                      <select
                        value={learningStyle}
                        onChange={(e) => setLearningStyle(e.target.value as LearningStyle)}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-2.5 py-2 text-xs font-medium text-slate-800"
                      >
                        <option value="Hands-on">Hands-on</option>
                        <option value="Project-based">Project-based</option>
                        <option value="Visual">Visual</option>
                        <option value="Theory-first">Theory-first</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Weekly Study Goal ({weeklyGoalHours}h/week)
                    </label>
                    <input
                      type="range"
                      min={3}
                      max={20}
                      value={weeklyGoalHours}
                      onChange={(e) => setWeeklyGoalHours(Number(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Interests</label>
                    <div className="flex flex-wrap gap-1.5">
                      {INTEREST_CHOICES.map((tag) => {
                        const active = interests.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleInterest(tag)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition cursor-pointer ${
                              active
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-stone-50 text-slate-600 border-stone-200'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Friend Invite Code <span className="text-slate-400 font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="e.g., MAYA-2026"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3 py-2 text-xs font-mono-num uppercase focus:bg-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B0F19] hover:bg-slate-800 py-3 text-sm font-bold text-white transition cursor-pointer disabled:opacity-50"
              >
                <span>
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Log In to Workspace'
                      : 'Create Account & Build AI Path'}
                </span>
                <ArrowRight className="w-4 h-4 text-emerald-400" />
              </button>
            </form>
          </div>

          {/* 1-Click Demo Profiles */}
          {demos.length > 0 && (
            <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Quick Explore Sample Accounts
                </span>
                <span className="text-[11px] text-slate-400">1-click login</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {demos.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoLogin(d.id)}
                    className="text-left rounded-xl border border-stone-200 hover:border-emerald-500 hover:bg-emerald-50/40 p-2.5 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: d.avatarColor }}
                      >
                        {d.name.split(' ').map((p) => p[0]).join('')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{d.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{d.xp} XP · {d.streakDays}d</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Demo password for email login: <code className="font-mono-num text-slate-600">skillgrow123</code>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
