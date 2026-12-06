import { useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Printer,
  Sparkles,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import type { DashboardPayload, TestReportItem } from '../../shared/types.ts';
import {
  ConsistencyHeatmap,
  ScoreTrendChart,
  WeeklyStudyBarChart,
  WeeklyTrajectoryChart,
} from './Charts.tsx';

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function WeeklyReportView({ data }: { data: DashboardPayload }) {
  const { weeklyReport, student } = data;

  const handleExport = () => {
    downloadCsv(
      `skillgrow-weekly-report-${student.id}.csv`,
      ['Date', 'Day', 'Minutes', 'Hours', 'Sessions', 'XP Earned', 'Top Skill'],
      weeklyReport.dailyBreakdown.map((d) => [
        d.date,
        d.dayLabel,
        d.minutes,
        d.hours,
        d.sessions,
        d.xpEarned,
        d.topSkill,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" />
            <span>Weekly Performance Analytics</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">{weeklyReport.periodLabel}</h2>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Total Study Hours</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {weeklyReport.totalHours}h
            </span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                weeklyReport.hoursDeltaPct >= 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {weeklyReport.hoursDeltaPct >= 0 ? '+' : ''}
              {weeklyReport.hoursDeltaPct}% vs last wk
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Prior week: {weeklyReport.previousWeekHours}h
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Weekly Goal Attainment</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {weeklyReport.goalCompletionPct}%
            </span>
            <span className="text-xs text-slate-500 font-mono-num">
              of {weeklyReport.goalHours}h target
            </span>
          </div>
          <div className="mt-2.5 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${Math.min(100, weeklyReport.goalCompletionPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Weekly Test Accuracy</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {weeklyReport.avgTestScore}%
            </span>
            <span className="text-xs text-emerald-700 bg-emerald-50 font-semibold px-2 py-0.5 rounded-full">
              Prev: {weeklyReport.previousWeekAvgTestScore}%
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {weeklyReport.testsTaken} assessment(s) completed this week
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Output & XP Earned</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              +{weeklyReport.xpEarned}
            </span>
            <span className="text-xs font-semibold text-indigo-600">XP</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {weeklyReport.sessionsCount} sessions · {weeklyReport.lessonsCompleted} lessons finished
          </p>
        </div>
      </div>

      {/* Charts & Movers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5">
          <h3 className="text-base font-bold text-slate-900">7-Day Study Distribution</h3>
          <p className="text-xs text-slate-500 mb-2">
            Daily hours, XP earned, and primary focus skill
          </p>
          <WeeklyStudyBarChart data={weeklyReport.dailyBreakdown} />

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 font-semibold">Day</th>
                  <th className="py-2 font-semibold">Duration</th>
                  <th className="py-2 font-semibold">Sessions</th>
                  <th className="py-2 font-semibold">XP</th>
                  <th className="py-2 font-semibold">Top Focus Skill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {weeklyReport.dailyBreakdown.map((d) => (
                  <tr key={d.date}>
                    <td className="py-2 font-medium text-slate-800">
                      {d.dayLabel} <span className="text-slate-400">({d.date.slice(5)})</span>
                    </td>
                    <td className="py-2 font-mono-num text-slate-700">{d.minutes}m</td>
                    <td className="py-2 font-mono-num text-slate-700">{d.sessions}</td>
                    <td className="py-2 font-mono-num text-indigo-600 font-semibold">+{d.xpEarned}</td>
                    <td className="py-2 text-slate-600">{d.topSkill}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <h3 className="text-base font-bold text-slate-900">Weekly Skill Mastery Deltas</h3>
            <p className="text-xs text-slate-500 mb-4">Skills with highest proficiency growth vs. 7 days ago</p>
            <div className="space-y-3">
              {weeklyReport.skillMovers.map((m) => (
                <div key={m.skillId} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <div className="text-xs font-bold text-slate-800">{m.skillName}</div>
                    <div className="text-[11px] text-slate-500 font-mono-num">
                      {m.previous}% → {m.current}%
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold font-mono-num px-2.5 py-1 rounded-full ${
                      m.delta > 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {m.delta >= 0 ? '+' : ''}
                    {m.delta} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-5">
            <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm mb-3">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>AI Weekly Diagnostic & Next-Week Plan</span>
            </div>
            <div className="space-y-2 mb-4">
              {weeklyReport.aiInsights.map((ins, i) => (
                <p key={i} className="text-xs text-slate-700 leading-relaxed flex gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>{ins}</span>
                </p>
              ))}
            </div>
            <div className="pt-3 border-t border-indigo-200/70">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 mb-2">
                Recommended Next-Week Focus
              </div>
              <ul className="space-y-1.5">
                {weeklyReport.nextWeekFocus.map((f, i) => (
                  <li key={i} className="text-xs text-slate-800 flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MonthlyReportView({ data }: { data: DashboardPayload }) {
  const { monthlyReport, student } = data;

  const handleExport = () => {
    downloadCsv(
      `skillgrow-monthly-report-${student.id}.csv`,
      ['Week', 'Date Range', 'Hours', 'Avg Test Score %', 'XP Earned', 'Lessons Completed'],
      monthlyReport.weeklyTrajectory.map((w) => [
        w.weekLabel,
        w.dateRange,
        w.hours,
        w.avgTestScore,
        w.xpEarned,
        w.lessonsCompleted,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Monthly Performance & Growth Report</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">{monthlyReport.periodLabel}</h2>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Monthly KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">30-Day Study Volume</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {monthlyReport.totalHours}h
            </span>
            <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
              +{monthlyReport.hoursGrowthPct}% MoM
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Prior month baseline: {monthlyReport.previousMonthHours}h
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Study Consistency</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {monthlyReport.consistencyPct}%
            </span>
            <span className="text-xs text-slate-500 font-mono-num">
              {monthlyReport.activeDays}/{monthlyReport.totalDays} days
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">Active learning cadence over 30 days</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Test Average</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {monthlyReport.avgTestScore}%
            </span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                monthlyReport.scoreDelta >= 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {monthlyReport.scoreDelta >= 0 ? '+' : ''}
              {monthlyReport.scoreDelta} pts
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {monthlyReport.testsTaken} assessments evaluated
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Monthly XP & Modules</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {monthlyReport.xpEarned.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-indigo-600">XP</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {monthlyReport.lessonsCompleted} modules completed this month
          </p>
        </div>
      </div>

      {/* AI Executive Monthly Summary */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-300 uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>AI Monthly Executive Summary</span>
        </div>
        <p className="mt-2 text-sm text-slate-200 leading-relaxed">
          {monthlyReport.aiExecutiveSummary}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {monthlyReport.milestones.map((m, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-slate-100"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              {m}
            </span>
          ))}
        </div>
      </div>

      {/* Trajectory + 30-Day Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">4-Week Performance Trajectory</h3>
              <p className="text-xs text-slate-500">Study hours (indigo) vs. average test score (emerald)</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium">
              <span className="inline-flex items-center gap-1 text-indigo-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500" /> Hours
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Test %
              </span>
            </div>
          </div>
          <WeeklyTrajectoryChart weeks={monthlyReport.weeklyTrajectory} />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5">
          <h3 className="text-base font-bold text-slate-900">30-Day Consistency Heatmap</h3>
          <p className="text-xs text-slate-500 mb-4">Daily study intensity over the past month</p>
          <ConsistencyHeatmap days={monthlyReport.dailyHeatmap} />
        </div>
      </div>

      {/* Category Distribution & Top Monthly Growth Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5">
          <h3 className="text-base font-bold text-slate-900">Domain Time Allocation & Mastery</h3>
          <p className="text-xs text-slate-500 mb-4">Where your study hours went across technical categories</p>
          <div className="space-y-3.5">
            {monthlyReport.categoryDistribution.map((c) => (
              <div key={c.category}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-800">{c.category}</span>
                  <span className="font-mono-num text-slate-600">
                    {c.hours}h ({c.sharePct}%) · Avg Mastery {c.avgMastery}%
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-500 rounded-full"
                    style={{ width: `${Math.max(4, c.sharePct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5">
          <h3 className="text-base font-bold text-slate-900">Top Monthly Skill Gains</h3>
          <p className="text-xs text-slate-500 mb-4">30-day mastery expansion per skill</p>
          <div className="space-y-2.5">
            {monthlyReport.topGrowthSkills.map((s) => (
              <div
                key={s.skillId}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5"
              >
                <div>
                  <div className="text-xs font-bold text-slate-800">{s.skillName}</div>
                  <div className="text-[11px] text-slate-500 font-mono-num">
                    {s.previousMonth}% → {s.current}%
                  </div>
                </div>
                <span className="text-xs font-bold font-mono-num text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  +{s.delta} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TestReportsView({
  data,
  selectedTestId,
  onSelectTest,
  onStartTest,
}: {
  data: DashboardPayload;
  selectedTestId: string | null;
  onSelectTest: (testId: string) => void;
  onStartTest: () => void;
}) {
  const { testAnalytics } = data;
  const activeTest: TestReportItem | undefined =
    testAnalytics.reports.find((r) => r.id === selectedTestId) ?? testAnalytics.reports[0];

  const [showOnlyIncorrect, setShowOnlyIncorrect] = useState(false);

  const handleExport = () => {
    if (!activeTest) return;
    downloadCsv(
      `skillgrow-test-${activeTest.id}.csv`,
      ['Topic', 'Skill', 'Difficulty', 'Correct', 'Time (sec)', 'Student Answer', 'Correct Answer'],
      activeTest.questions.map((q) => [
        q.topic,
        q.skillName,
        q.difficulty,
        q.isCorrect ? 'Yes' : 'No',
        q.timeSpentSec,
        q.studentAnswer,
        q.correctAnswer,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>Assessment & Test Performance Analytics</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">
            Test Reports & Question-Level Diagnostics
          </h2>
        </div>

        <div className="flex items-center gap-2 no-print">
          {activeTest && (
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Test CSV
            </button>
          )}
          <button
            onClick={onStartTest}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-xs cursor-pointer"
          >
            <Target className="w-3.5 h-3.5" />
            Take New Adaptive Test
          </button>
        </div>
      </div>

      {/* Aggregate KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Tests Completed</div>
          <div className="mt-1 text-2xl font-bold font-mono-num text-slate-900">
            {testAnalytics.totalTests}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Average Score</div>
          <div className="mt-1 text-2xl font-bold font-mono-num text-slate-900">
            {testAnalytics.avgScorePct}%
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Personal Best</div>
          <div className="mt-1 text-2xl font-bold font-mono-num text-emerald-600">
            {testAnalytics.bestScorePct}%
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">Latest Trend</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono-num text-slate-900">
              {testAnalytics.latestScorePct}%
            </span>
            <span
              className={`text-xs font-semibold ${
                testAnalytics.scoreTrendDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              ({testAnalytics.scoreTrendDelta >= 0 ? '+' : ''}
              {testAnalytics.scoreTrendDelta} pts)
            </span>
          </div>
        </div>
      </div>

      {/* Progression & Difficulty / Topic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Test Score Progression</h3>
              <p className="text-xs text-slate-500">Accuracy trajectory across assessments</p>
            </div>
            <TrendingUp className="w-4 h-4 text-indigo-500" />
          </div>
          <ScoreTrendChart history={testAnalytics.scoreHistory} />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">Accuracy by Difficulty</h3>
            <div className="mt-3 space-y-2.5">
              {testAnalytics.avgAccuracyByDifficulty.map((d) => (
                <div key={d.difficulty}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">
                      {d.difficulty} ({d.totalQuestions} Qs)
                    </span>
                    <span className="font-mono-num font-semibold text-slate-900">
                      {d.accuracyPct}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        d.accuracyPct >= 75
                          ? 'bg-emerald-500'
                          : d.accuracyPct >= 55
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${d.accuracyPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-600 mb-1.5">
                Weakest Areas
              </div>
              <div className="space-y-1.5">
                {testAnalytics.weakestTopics.slice(0, 3).map((t) => (
                  <div key={t.skillId} className="text-xs flex justify-between gap-2">
                    <span className="text-slate-700 truncate">{t.skillName}</span>
                    <span className="font-mono-num font-semibold text-rose-600">{t.accuracyPct}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 mb-1.5">
                Strongest Areas
              </div>
              <div className="space-y-1.5">
                {testAnalytics.strongestTopics.slice(0, 3).map((t) => (
                  <div key={t.skillId} className="text-xs flex justify-between gap-2">
                    <span className="text-slate-700 truncate">{t.skillName}</span>
                    <span className="font-mono-num font-semibold text-emerald-600">{t.accuracyPct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test History List + Detailed Question Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">Assessment History</h3>
          {testAnalytics.reports.map((report) => {
            const selected = activeTest?.id === report.id;
            return (
              <button
                key={report.id}
                onClick={() => onSelectTest(report.id)}
                className={`w-full text-left rounded-2xl border p-4 transition cursor-pointer ${
                  selected
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{report.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(report.takenAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      · {report.category}
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold font-mono-num px-2 py-0.5 rounded-lg ${
                      report.scorePct >= 80
                        ? 'bg-emerald-100 text-emerald-700'
                        : report.scorePct >= 60
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {report.scorePct}%
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500 font-mono-num">
                  <span>
                    {report.correctCount}/{report.totalQuestions} correct
                  </span>
                  <span>·</span>
                  <span>{report.durationMins}m</span>
                  <span>·</span>
                  <span>{report.avgTimePerQuestionSec}s/q</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8">
          {activeTest ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                    {activeTest.category} · {activeTest.difficulty}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">{activeTest.title}</h3>
                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {activeTest.durationMins} mins
                    </span>
                    <span>Avg {activeTest.avgTimePerQuestionSec}s / question</span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-3xl font-bold font-mono-num text-indigo-600">
                    {activeTest.scorePct}%
                  </div>
                  <div className="text-xs text-slate-500 font-mono-num">
                    {activeTest.correctCount} / {activeTest.totalQuestions} correct
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3.5 text-xs text-slate-800 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  <strong>AI Test Diagnosis:</strong> {activeTest.aiSummary}
                </span>
              </div>

              {/* Topic Breakdown */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Topic Accuracy & Pacing Breakdown
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeTest.topicBreakdown.map((tb, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800">{tb.topic}</div>
                        <div className="text-[11px] text-slate-500">
                          {tb.skillName} · {tb.avgTimeSec}s avg
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold font-mono-num px-2 py-0.5 rounded-full ${
                          tb.accuracyPct >= 75
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {tb.correct}/{tb.total} ({tb.accuracyPct}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Question-by-Question Review */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Question-Level Review
                  </h4>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showOnlyIncorrect}
                      onChange={(e) => setShowOnlyIncorrect(e.target.checked)}
                      className="rounded border-slate-300 accent-indigo-600"
                    />
                    Incorrect only
                  </label>
                </div>

                <div className="space-y-3">
                  {activeTest.questions
                    .filter((q) => (!showOnlyIncorrect ? true : !q.isCorrect))
                    .map((q, i) => (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-3.5 ${
                          q.isCorrect
                            ? 'border-slate-200 bg-slate-50/40'
                            : 'border-rose-200 bg-rose-50/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            {q.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                            <span className="font-bold text-slate-800">
                              Q{i + 1}: {q.topic}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              {q.difficulty}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono-num text-slate-500">
                            {q.timeSpentSec}s
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs font-medium text-slate-900">{q.prompt}</p>
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-1.5">
                            <span className="text-slate-400">Your answer: </span>
                            <span
                              className={`font-semibold ${
                                q.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {q.studentAnswer}
                            </span>
                          </div>
                          {!q.isCorrect && (
                            <div className="rounded-lg bg-white border border-emerald-200 px-2.5 py-1.5">
                              <span className="text-slate-400">Correct: </span>
                              <span className="font-semibold text-emerald-700">
                                {q.correctAnswer}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="mt-2 text-[11px] text-slate-600">
                          <strong>Explanation:</strong> {q.explanation}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              No tests recorded yet. Launch an adaptive test to generate your first diagnostic report!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
