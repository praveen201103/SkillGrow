import { useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  Filter,
  Layers,
  Play,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import type { DashboardPayload, LearningStyle } from '../../shared/types.ts';
import { api } from '../api.ts';
import { MatchRing } from './Charts.tsx';

const ALL_INTEREST_TAGS = [
  'Machine Learning',
  'Python',
  'Data Visualization',
  'AI',
  'SQL',
  'Statistics',
  'React & TypeScript',
  'Cloud & DevOps',
  'System Design',
  'Analytics',
];

const LEARNING_STYLES: LearningStyle[] = ['Hands-on', 'Project-based', 'Visual', 'Theory-first'];

interface AiPathsViewProps {
  data: DashboardPayload;
  onUpdateProfile: (patch: {
    learningStyle: LearningStyle;
    weeklyGoalHours: number;
    interests: string[];
  }) => Promise<void>;
  onResourceAction: (
    resourceId: string,
    status: 'in_progress' | 'completed',
    progressPct: number,
    minutesSpent: number
  ) => void;
  onTakeSkillQuiz: (skillId: string) => void;
  busyResourceId: string | null;
}

export function AiPathsView({
  data,
  onUpdateProfile,
  onResourceAction,
  onTakeSkillQuiz,
  busyResourceId,
}: AiPathsViewProps) {
  const { student, recommendations, learningPath } = data;
  const [selectedStyle, setSelectedStyle] = useState<LearningStyle>(student.learningStyle);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(student.interests);
  const [goalHours, setGoalHours] = useState<number>(student.weeklyGoalHours);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [formatFilter, setFormatFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [coachNote, setCoachNote] = useState<string | null>(null);
  const [usedGemini, setUsedGemini] = useState(false);
  const [loadingCoach, setLoadingCoach] = useState(false);
  const [geminiKey, setGeminiKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);

  const toggleInterest = (tag: string) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleApplyTuning = async () => {
    setSavingPrefs(true);
    try {
      await onUpdateProfile({
        learningStyle: selectedStyle,
        weeklyGoalHours: goalHours,
        interests: selectedInterests.length > 0 ? selectedInterests : ['Python'],
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleGenerateCoach = async () => {
    setLoadingCoach(true);
    try {
      const res = await api.getAiCoachNote(student.id, geminiKey || undefined);
      setCoachNote(res.coachingNote);
      setUsedGemini(res.usedGemini);
    } finally {
      setLoadingCoach(false);
    }
  };

  const filteredRecs = recommendations.filter((item) => {
    if (formatFilter !== 'All' && item.resource.format !== formatFilter) return false;
    if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${item.resource.title} ${item.resource.skillName} ${item.resource.summary} ${item.resource.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const completedResources = data.resources.filter((r) => r.status === 'completed');

  return (
    <div className="space-y-6">
      {/* AI Coach & Interest Tuner */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Personalize Skills, Interests & Learning Style
                </h2>
                <p className="text-xs text-slate-500">
                  Adjusting preferences recalculates match scores and your customized path immediately.
                </p>
              </div>
            </div>
            <button
              onClick={handleApplyTuning}
              disabled={savingPrefs}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white transition disabled:opacity-50 cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${savingPrefs ? 'animate-spin' : ''}`} />
              {savingPrefs ? 'Updating...' : 'Recalculate AI Path'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Learning Style
              </label>
              <div className="grid grid-cols-2 gap-2">
                {LEARNING_STYLES.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium text-left transition cursor-pointer ${
                      selectedStyle === style
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Weekly Study Target ({goalHours} hours/week)
              </label>
              <input
                type="range"
                min={3}
                max={25}
                value={goalHours}
                onChange={(e) => setGoalHours(Number(e.target.value))}
                className="w-full accent-indigo-600 mt-2"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono-num mt-1">
                <span>3h/wk</span>
                <span>14h/wk</span>
                <span>25h/wk</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Active Interests & Focus Topics
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_INTEREST_TAGS.map((tag) => {
                const active = selectedInterests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* AI Diagnostic Coach */}
        <div className="xl:col-span-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-300">
                <BrainCircuit className="w-4 h-4" />
                <span>SkillGrow AI Learning Coach</span>
              </div>
              <span className="text-[11px] rounded-full bg-white/10 px-2.5 py-0.5 text-indigo-200">
                {usedGemini ? 'Gemini + Adaptive' : learningPath.aiMode}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-200 leading-relaxed">
              {coachNote ?? learningPath.focusSummary}
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-white/10 space-y-2.5">
            {showKeyInput && (
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="Optional Gemini API Key (uses built-in engine if blank)"
                className="w-full rounded-xl bg-white/10 border border-white/20 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            )}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowKeyInput((v) => !v)}
                className="text-xs text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
              >
                {showKeyInput ? 'Hide API Key' : 'Optional: Connect Gemini Key'}
              </button>
              <button
                type="button"
                onClick={handleGenerateCoach}
                disabled={loadingCoach}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-3.5 py-2 text-xs font-semibold text-white transition disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingCoach ? 'Analyzing...' : 'Generate AI Coaching Strategy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Customized Learning Path */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{learningPath.pathTitle}</h3>
              <p className="text-xs text-slate-500">
                Sequenced by prerequisite readiness, test diagnostics, and skill gaps · Est.{' '}
                <span className="font-mono-num font-semibold text-slate-700">
                  {learningPath.estimatedTotalHours}h
                </span>{' '}
                total
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 font-mono-num">
            Readiness: {learningPath.overallReadinessPct}%
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {learningPath.steps.map((step) => {
            const phaseColor =
              step.phase === 'Foundation & Gap Repair'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : step.phase === 'Core Skill Acceleration'
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200';

            return (
              <div
                key={step.stepNumber}
                className="rounded-xl border border-slate-200 p-4 bg-slate-50/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center font-mono-num">
                        {step.stepNumber}
                      </span>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${phaseColor}`}>
                        {step.phase}
                      </span>
                    </div>
                    <span className="text-xs font-mono-num text-slate-500">
                      {step.currentMastery}% → {step.targetMastery}% · ~{step.estimatedHours}h
                    </span>
                  </div>

                  <h4 className="mt-2.5 text-sm font-bold text-slate-900">{step.skillName}</h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{step.rationale}</p>

                  {step.resources.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {step.resources.map(({ resource, matchScore }) => (
                        <div
                          key={resource.id}
                          className="rounded-lg bg-white border border-slate-200 px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-800 truncate">
                              {resource.title}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {resource.format} · {resource.durationMins}m ·{' '}
                              <span className="text-indigo-600 font-semibold">{matchScore}% match</span>
                            </div>
                          </div>
                          <button
                            disabled={busyResourceId === resource.id}
                            onClick={() =>
                              onResourceAction(resource.id, 'completed', 100, resource.durationMins)
                            }
                            className="shrink-0 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                          >
                            Complete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 truncate">{step.milestoneCheck}</span>
                  <button
                    onClick={() => onTakeSkillQuiz(step.skillId)}
                    className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    <Target className="w-3.5 h-3.5" />
                    Test Skill
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Personalized Resources Library */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              AI-Recommended Learning Resources ({filteredRecs.length})
            </h3>
            <p className="text-xs text-slate-500">
              Every resource is scored against your skill gaps, recent test misses, interests, and prerequisites.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search resources or skills..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700"
              >
                <option value="All">All Priorities</option>
                <option value="Critical Gap">Critical Gap</option>
                <option value="High Impact">High Impact</option>
                <option value="Interest Boost">Interest Boost</option>
                <option value="Next Step">Next Step</option>
              </select>

              <select
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700"
              >
                <option value="All">All Formats</option>
                <option value="Interactive Lab">Interactive Lab</option>
                <option value="Project">Project</option>
                <option value="Video">Video</option>
                <option value="Practice Set">Practice Set</option>
                <option value="Article">Article</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRecs.map(({ resource, matchScore, priority, reasons, estimatedMasteryGain }) => {
            const isBusy = busyResourceId === resource.id;
            return (
              <div
                key={resource.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between hover:border-indigo-300 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {priority}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {resource.format}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {resource.skillName} · {resource.difficulty} · {resource.durationMins}m
                      </div>
                    </div>
                    <MatchRing score={matchScore} size={46} />
                  </div>

                  <h4 className="mt-2.5 text-sm font-bold text-slate-900">{resource.title}</h4>
                  <p className="mt-1 text-xs text-slate-600">{resource.summary}</p>

                  {resource.progressPct > 0 && (
                    <div className="mt-2.5">
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                        <span>In Progress</span>
                        <span className="font-mono-num">{Math.round(resource.progressPct)}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: `${resource.progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <ul className="mt-3 space-y-1">
                    {reasons.map((r, i) => (
                      <li key={i} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                        <Sparkles className="w-3 h-3 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-emerald-600">
                    +{estimatedMasteryGain}% skill gain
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
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      {resource.status === 'in_progress' ? '+35%' : 'Start'}
                    </button>
                    <button
                      disabled={isBusy}
                      onClick={() =>
                        onResourceAction(resource.id, 'completed', 100, resource.durationMins)
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Complete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {completedResources.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Completed Resources ({completedResources.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {completedResources.map((r) => (
                <span
                  key={r.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {r.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
