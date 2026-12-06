import { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  FileText,
  Flame,
  LayoutDashboard,
  LogOut,
  Share2,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import type {
  AuthResponse,
  DashboardPayload,
  LearningStyle,
  TestReportItem,
} from '../shared/types.ts';
import { api, getStoredToken, setStoredToken } from './api.ts';
import { AuthScreen } from './components/AuthScreen.tsx';
import { OverviewView, type NavTab } from './components/OverviewView.tsx';
import { AiPathsView } from './components/AiPathsView.tsx';
import {
  MonthlyReportView,
  TestReportsView,
  WeeklyReportView,
} from './components/ReportsViews.tsx';
import { FriendsView } from './components/FriendsView.tsx';
import { AdaptiveTestRunner } from './components/AdaptiveTestRunner.tsx';
import { LogSessionModal } from './components/Modals.tsx';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'ai-paths', label: 'AI Paths', icon: Sparkles },
  { id: 'weekly', label: 'Weekly', icon: Calendar },
  { id: 'monthly', label: 'Monthly', icon: BarChart3 },
  { id: 'tests', label: 'Tests', icon: FileText },
  { id: 'friends', label: 'Study Circle', icon: Users },
];

export default function App() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [booting, setBooting] = useState(true);
  const [inviteFromUrl] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('invite') || '';
  });

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [quizSkillId, setQuizSkillId] = useState<string>('adaptive');
  const [busyResourceId, setBusyResourceId] = useState<string | null>(null);

  const [showLogSession, setShowLogSession] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3800);
  };

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setBooting(false);
      return;
    }
    api
      .getMe()
      .then((res) => {
        setData(res.dashboard);
        setSelectedTestId(res.dashboard.testAnalytics.reports[0]?.id ?? null);
      })
      .catch(() => {
        setStoredToken(null);
      })
      .finally(() => {
        setBooting(false);
      });
  }, []);

  const handleAuthenticated = (auth: AuthResponse) => {
    setStoredToken(auth.token);
    setData(auth.dashboard);
    setSelectedTestId(auth.dashboard.testAnalytics.reports[0]?.id ?? null);
    setActiveTab('overview');
    if (typeof window !== 'undefined' && window.location.search.includes('invite=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    notify(`Signed in as ${auth.student.name}`);
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setStoredToken(null);
    setData(null);
    setActiveTab('overview');
  };

  const handleResourceAction = async (
    resourceId: string,
    status: 'in_progress' | 'completed',
    progressPct: number,
    minutesSpent: number
  ) => {
    if (!data) return;
    setBusyResourceId(resourceId);
    try {
      const updated = await api.updateResourceProgress(data.student.id, {
        resourceId,
        status,
        progressPct,
        minutesSpent,
      });
      setData(updated);
      notify(
        status === 'completed'
          ? 'Module completed! Skill mastery, reports, and AI path updated.'
          : 'Progress saved! Study session added to weekly analytics.'
      );
    } finally {
      setBusyResourceId(null);
    }
  };

  const handleUpdateProfile = async (patch: {
    learningStyle: LearningStyle;
    weeklyGoalHours: number;
    interests: string[];
  }) => {
    if (!data) return;
    const updated = await api.updateStudent(data.student.id, patch);
    setData(updated);
    notify('AI learning path & personalized recommendations recalculated.');
  };

  const handleLogSession = async (payload: { skillId: string; minutes: number; notes: string }) => {
    if (!data) return;
    const updated = await api.logStudySession(data.student.id, payload);
    setData(updated);
    notify(`Logged ${payload.minutes}m study session. Weekly & monthly reports updated.`);
  };

  const handleAddFriend = async (identifier: string) => {
    if (!data) return;
    const updated = await api.addFriend(data.student.id, identifier);
    setData(updated);
    notify('Friend added to your Study Circle!');
  };

  const handleRemoveFriend = async (friendId: string) => {
    if (!data) return;
    const updated = await api.removeFriend(data.student.id, friendId);
    setData(updated);
    notify('Removed from Study Circle.');
  };

  const handleTestCompleted = (
    report: TestReportItem | null,
    refreshedDashboard: DashboardPayload
  ) => {
    setData(refreshedDashboard);
    if (report) setSelectedTestId(report.id);
    setActiveTab('tests');
    notify(
      report
        ? `Assessment graded: ${report.scorePct}%! Skill mastery & AI path refreshed.`
        : 'Assessment graded!'
    );
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-white flex items-center justify-center text-sm">
        Restoring your SkillGrow workspace...
      </div>
    );
  }

  if (!data) {
    return <AuthScreen initialInviteCode={inviteFromUrl} onAuthenticated={handleAuthenticated} />;
  }

  const { student } = data;

  return (
    <div className="min-h-screen bg-stone-100 text-slate-900 flex flex-col">
      {/* Top Obsidian Command Header */}
      <header className="bg-[#0B0F19] text-white sticky top-0 z-40 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-base flex items-center justify-center shadow-sm">
              S
            </div>
            <div className="text-left">
              <div className="font-display font-extrabold text-base tracking-tight leading-none text-white">
                SkillGrow
              </div>
              <div className="text-[10px] text-emerald-300 font-medium mt-0.5">
                AI Learning Hub
              </div>
            </div>
          </button>

          {/* Desktop Segmented Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-2xl bg-white/5 border border-white/10 p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-xs'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Quick Controls + User */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowLogSession(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              title="Log Study Session"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Log</span>
            </button>

            <button
              onClick={() => {
                setQuizSkillId('adaptive');
                setActiveTab('take-test');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                activeTab === 'take-test'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Adaptive Test</span>
              <span className="sm:hidden">Test</span>
            </button>

            <button
              onClick={() => setActiveTab('friends')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 cursor-pointer"
              title="Share with friends"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            <div className="h-5 w-px bg-white/10 mx-1 hidden sm:block" />

            <div className="hidden xl:flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-2.5 py-1 text-[11px] font-mono-num">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>{student.streakDays}d</span>
              <span className="text-white/25">|</span>
              <span className="text-emerald-300">{student.xp.toLocaleString()} XP</span>
            </div>

            <div className="flex items-center gap-2 pl-1">
              <div
                className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center border border-white/20"
                style={{ backgroundColor: student.avatarColor }}
                title={`${student.name} (${student.email})`}
              >
                {student.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <button
                onClick={handleLogout}
                title="Log out"
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Scrollable Nav Strip */}
        <div className="lg:hidden border-t border-white/10 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#0B0F19] text-white px-4 py-3 text-xs font-medium shadow-xl border border-emerald-500/40 max-w-sm">
          {toast}
        </div>
      )}

      {/* Main Bento Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'overview' && (
          <OverviewView
            data={data}
            onNavigate={setActiveTab}
            onResourceAction={handleResourceAction}
            onOpenLogSession={() => setShowLogSession(true)}
            busyResourceId={busyResourceId}
          />
        )}
        {activeTab === 'ai-paths' && (
          <AiPathsView
            key={data.student.id}
            data={data}
            onUpdateProfile={handleUpdateProfile}
            onResourceAction={handleResourceAction}
            onTakeSkillQuiz={(skillId) => {
              setQuizSkillId(skillId);
              setActiveTab('take-test');
            }}
            busyResourceId={busyResourceId}
          />
        )}
        {activeTab === 'weekly' && <WeeklyReportView data={data} />}
        {activeTab === 'monthly' && <MonthlyReportView data={data} />}
        {activeTab === 'tests' && (
          <TestReportsView
            data={data}
            selectedTestId={selectedTestId}
            onSelectTest={setSelectedTestId}
            onStartTest={() => {
              setQuizSkillId('adaptive');
              setActiveTab('take-test');
            }}
          />
        )}
        {activeTab === 'friends' && (
          <FriendsView
            data={data}
            onAddFriend={handleAddFriend}
            onRemoveFriend={handleRemoveFriend}
          />
        )}
        {activeTab === 'take-test' && (
          <AdaptiveTestRunner
            data={data}
            initialSkillId={quizSkillId}
            onTestCompleted={handleTestCompleted}
          />
        )}
      </main>

      {showLogSession && (
        <LogSessionModal
          skills={data.skills}
          onClose={() => setShowLogSession(false)}
          onSave={handleLogSession}
        />
      )}
    </div>
  );
}
