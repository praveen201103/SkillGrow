import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Play,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { DashboardPayload } from '../../shared/types.ts';
import { MatchRing, WeeklyStudyBarChart } from './Charts.tsx';

export type NavTab =
  | 'overview'
  | 'ai-paths'
  | 'weekly'
  | 'monthly'
  | 'tests'
  | 'friends'
  | 'take-test';

interface OverviewViewProps {
  data: DashboardPayload;
  onNavigate: (tab: NavTab) => void;
  onResourceAction: (
    resourceId: string,
    status: 'in_progress' | 'completed',
    progressPct: number,
    minutesSpent: number
  ) => void;
  onOpenLogSession: () => void;
  busyResourceId: string | null;
}

export function OverviewView({
  data,
  onNavigate,
  onResourceAction,
  onOpenLogSession,
  busyResourceId,
}: OverviewViewProps) {
  const { student, friends, skills, recommendations, learningPath, weeklyReport, testAnalytics } = data;

  const avgMastery = Math.round(
    skills.reduce((sum, s) => sum + s.mastery, 0) / Math.max(1, skills.length)
  );
  const completedCount = data.resources.filter((r) => r.status === 'completed').length;
  const topRecs = recommendations.slice(0, 3);
  const nextStep = learningPath.steps.find((s) => !s.isCompleted) ?? learningPath.steps[0];

  return (
    <div className="space-y-6">
      {/* Bento Hero Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main Dark Command Card */}
        <div className="lg:col-span-8 rounded-3xl bg-[#0B0F19] p-6 sm:p-7 text-white relative overflow-hidden flex flex-col justify-between">
          <div
            className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{student.track} · {student.learningStyle}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to level up, {student.name.split(' ')[0]}?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">{student.goalSummary}</p>
            </div>

            <div className="shrink-0 flex sm:flex-col items-center sm:items-end gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Path Readiness</div>
              <div className="text-3xl font-extrabold font-mono-num text-emerald-400">
                {learningPath.overallReadinessPct}%
              </div>
              <div className="text-[11px] text-slate-300">
                {completedCount}/{data.resources.length} modules done
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onNavigate('take-test')}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 text-xs font-bold transition cursor-pointer"
              >
                <Target className="w-4 h-4" />
                Take Adaptive Test
              </button>
              <button
                onClick={onOpenLogSession}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 text-white px-4 py-2 text-xs font-semibold transition cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                Log Study Session
              </button>
            </div>

            <button
              onClick={() => onNavigate('friends')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Invite Code: <span className="font-mono-num">{student.inviteCode}</span>
            </button>
          </div>
        </div>

        {/* Right Quick Metrics Stack */}
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="rounded-3xl bg-white border border-stone-200 p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Weekly Study Goal</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold font-mono-num text-slate-900">
                  {weeklyReport.totalHours}h
                </span>
                <span className="text-xs text-slate-400 font-mono-num">/ {weeklyReport.goalHours}h</span>
              </div>
              <div className="mt-2 h-1.5 w-32 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${Math.min(100, weeklyReport.goalCompletionPct)}%` }}
                />
              </div>
            </div>
            <button
              onClick={() => onNavigate('weekly')}
              className="rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-2 text-xs font-bold cursor-pointer"
            >
              {weeklyReport.goalCompletionPct}%
            </button>
          </div>

          <div className="rounded-3xl bg-white border border-stone-200 p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Test Performance</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold font-mono-num text-slate-900">
                  {testAnalytics.latestScorePct}%
                </span>
                <span
                  className={`text-xs font-bold ${
                    testAnalytics.scoreTrendDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {testAnalytics.scoreTrendDelta >= 0 ? '+' : ''}
                  {testAnalytics.scoreTrendDelta} pts
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Avg {testAnalytics.avgScorePct}% across {testAnalytics.totalTests} tests
              </div>
            </div>
            <button
              onClick={() => onNavigate('tests')}
              className="rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-700 p-3 cursor-pointer"
              title="Open Test Reports"
            >
              <Award className="w-5 h-5" />
            </button>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded-3xl bg-white border border-stone-200 p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Streak &amp; Study Circle</div>
                <div className="text-base font-extrabold font-mono-num text-slate-900">
                  {student.streakDays}d streak · {student.xp.toLocaleString()} XP
                </div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('friends')}
              className="inline-flex items-center gap-1 rounded-xl bg-stone-100 hover:bg-stone-200 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              {friends.length}
            </button>
          </div>
        </div>
      </div>

      {/* Bento Middle Row: Skill Tiles + 7-Day Activity + Next Step */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-stone-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Skill Mastery Matrix</h3>
              <p className="text-xs text-slate-500">
                Average mastery {avgMastery}% across {skills.length} tracked skills
              </p>
            </div>
            <button
              onClick={() => onNavigate('ai-paths')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
            >
              Tune AI Path <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {skills.map((sk) => {
              const barColor =
                sk.mastery >= sk.targetMastery
                  ? 'bg-emerald-500'
                  : sk.gap >= 22
                    ? 'bg-amber-500'
                    : 'bg-sky-500';
              return (
                <div key={sk.skillId} className="rounded-2xl border border-stone-200/80 bg-stone-50/50 p-3.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-slate-800 truncate pr-2">{sk.skillName}</span>
                    <span className="font-mono-num font-bold text-slate-900 shrink-0">
                      {Math.round(sk.mastery)}%
                      <span className="text-slate-400 font-normal">/{Math.round(sk.targetMastery)}%</span>
                    </span>
                  </div>
                  <div className="relative h-2 bg-stone-200/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(100, sk.mastery)}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{sk.category}</span>
                    {sk.weeklyDelta > 0 && (
                      <span className="font-mono-num font-semibold text-emerald-700">
                        +{Math.round(sk.weeklyDelta)}% wk
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-white border border-stone-200 p-6">
            <div className="flex items-center justify-between mb-1">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">7-Day Study Pulse</h3>
                <p className="text-xs text-slate-500">{weeklyReport.periodLabel}</p>
              </div>
              <button
                onClick={() => onNavigate('weekly')}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
              >
                Weekly <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <WeeklyStudyBarChart data={weeklyReport.dailyBreakdown} />
          </div>

          {nextStep && (
            <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-[#0B0F19] text-white p-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
                  Adaptive Path · Step {nextStep.stepNumber}
                </span>
                <span className="text-xs font-mono-num text-emerald-200">~{nextStep.estimatedHours}h</span>
              </div>
              <h4 className="mt-1.5 text-lg font-extrabold">{nextStep.skillName}</h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">{nextStep.rationale}</p>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-emerald-200/80">{nextStep.phase}</span>
                <button
                  onClick={() => onNavigate('ai-paths')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-1.5 text-xs font-bold cursor-pointer"
                >
                  Open Path <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Personalized AI Recommendations */}
      <div className="rounded-3xl bg-white border border-stone-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <h3 className="text-base font-extrabold text-slate-900">
                AI-Powered Personalized Recommendations
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Curated from your skill gaps, recent test performance, and interests ({student.interests.join(', ')}).
            </p>
          </div>
          <button
            onClick={() => onNavigate('ai-paths')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            All Resources ({recommendations.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topRecs.map(({ resource, matchScore, priority, reasons, estimatedMasteryGain }) => {
            const isBusy = busyResourceId === resource.id;
            const priorityBadge =
              priority === 'Critical Gap'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : priority === 'High Impact'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200';

            return (
              <div
                key={resource.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 p-4 hover:border-emerald-400 transition bg-stone-50/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${priorityBadge}`}>
                        {priority}
                      </span>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {resource.format} · {resource.difficulty} · {resource.durationMins}m
                      </div>
                    </div>
                    <MatchRing score={matchScore} size={48} />
                  </div>

                  <h4 className="mt-2.5 text-sm font-bold text-slate-900 leading-snug">
                    {resource.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{resource.summary}</p>

                  <div className="mt-3 space-y-1">
                    {reasons.slice(0, 2).map((reason, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                        <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-emerald-700">
                    +{estimatedMasteryGain}% est. mastery
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={isBusy}
                      onClick={() =>
                        onResourceAction(
                          resource.id,
                          'in_progress',
                          Math.min(90, Math.max(35, resource.progressPct + 35)),
                          20
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      {resource.status === 'in_progress' ? 'Continue' : 'Start'}
                    </button>
                    <button
                      disabled={isBusy}
                      onClick={() =>
                        onResourceAction(resource.id, 'completed', 100, resource.durationMins)
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0B0F19] hover:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Complete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
