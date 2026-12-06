import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Sparkles, Target } from 'lucide-react';
import type { DashboardPayload, QuizQuestionPrompt, TestReportItem } from '../../shared/types.ts';
import { api } from '../api.ts';

interface AdaptiveTestRunnerProps {
  data: DashboardPayload;
  initialSkillId?: string;
  onTestCompleted: (report: TestReportItem | null, refreshedDashboard: DashboardPayload) => void;
}

export function AdaptiveTestRunner({
  data,
  initialSkillId = 'adaptive',
  onTestCompleted,
}: AdaptiveTestRunnerProps) {
  const [selectedMode, setSelectedMode] = useState<string>(initialSkillId);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [quizTitle, setQuizTitle] = useState<string>('');
  const [questions, setQuestions] = useState<QuizQuestionPrompt[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { option: string; sec: number }>>({});
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const questionStartRef = useRef<number>(Date.now());

  useEffect(() => {
    setSelectedMode(initialSkillId);
  }, [initialSkillId]);

  useEffect(() => {
    if (questions.length === 0) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [questions.length]);

  const startQuiz = async () => {
    setLoadingQuiz(true);
    try {
      const res = await api.getQuiz(data.student.id, selectedMode, questionCount);
      setQuizTitle(res.title);
      setQuestions(res.questions);
      setCurrentIdx(0);
      setAnswers({});
      setElapsedSec(0);
      questionStartRef.current = Date.now();
    } finally {
      setLoadingQuiz(false);
    }
  };

  const selectOption = (option: string) => {
    const q = questions[currentIdx];
    if (!q) return;
    const spent = Math.max(5, Math.round((Date.now() - questionStartRef.current) / 1000));
    setAnswers((prev) => ({
      ...prev,
      [q.id]: { option, sec: prev[q.id]?.sec ?? spent },
    }));
  };

  const goTo = (nextIdx: number) => {
    questionStartRef.current = Date.now();
    setCurrentIdx(nextIdx);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const formatted = questions.map((q) => ({
        questionId: q.id,
        selectedOption: answers[q.id]?.option ?? q.options[0],
        timeSpentSec: answers[q.id]?.sec ?? 25,
      }));
      const res = await api.submitTest(data.student.id, {
        title: quizTitle,
        category: selectedMode === 'adaptive' ? 'Adaptive Test' : 'Skill Check',
        answers: formatted,
      });
      setQuestions([]);
      onTestCompleted(res.testReport, res.dashboard);
    } finally {
      setSubmitting(false);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SkillGrow Adaptive Assessment Engine</span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-slate-900">
            Launch an Adaptive Skill Test
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Taking a test automatically updates your skill mastery, logs study analytics for weekly &amp; monthly reports, generates a question-level Test Report, and re-ranks your AI learning path.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Assessment Focus
              </label>
              <select
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
              >
                <option value="adaptive">Adaptive Mode (Targets Your Weakest Gaps)</option>
                {data.skills.map((s) => (
                  <option key={s.skillId} value={s.skillId}>
                    {s.skillName} (Mastery: {Math.round(s.mastery)}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Number of Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800"
              >
                <option value={4}>Quick Check (4 Questions)</option>
                <option value={5}>Standard Assessment (5 Questions)</option>
                <option value={8}>Deep Diagnostic (8 Questions)</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Student: <strong>{data.student.name}</strong> · {data.student.track}
            </span>
            <button
              onClick={startQuiz}
              disabled={loadingQuiz}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              <Target className="w-4 h-4" />
              {loadingQuiz ? 'Preparing Questions...' : 'Start Assessment'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const currentChoice = answers[q.id]?.option;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-indigo-600">{quizTitle}</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Question {currentIdx + 1} of {questions.length} · {q.skillName} ({q.difficulty})
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-mono-num font-semibold text-slate-700">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div>
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Topic: {q.topic}
          </span>
          <h3 className="text-lg font-bold text-slate-900 leading-snug">{q.prompt}</h3>
        </div>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const selected = currentChoice === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => selectOption(opt)}
                className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition flex items-center justify-between cursor-pointer ${
                  selected
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span>
                  <span className="font-mono-num text-xs text-slate-400 mr-2.5">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </span>
                {selected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => goTo(currentIdx - 1)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>

          <div className="text-xs text-slate-500 font-mono-num">
            {answeredCount}/{questions.length} answered
          </div>

          {currentIdx < questions.length - 1 ? (
            <button
              type="button"
              disabled={!currentChoice}
              onClick={() => goTo(currentIdx + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || answeredCount < questions.length}
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Grading & Generating Report...' : 'Submit & View Report'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
