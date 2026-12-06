import { useState } from 'react';
import { X } from 'lucide-react';
import type { LearningStyle, StudentSkill } from '../../shared/types.ts';

const INTEREST_OPTIONS = [
  'Machine Learning',
  'Python',
  'Data Visualization',
  'SQL',
  'Statistics',
  'React & TypeScript',
  'Cloud & DevOps',
  'Analytics',
];

export function NewStudentModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    track: string;
    learningStyle: LearningStyle;
    weeklyGoalHours: number;
    interests: string[];
    goalSummary: string;
  }) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [track, setTrack] = useState('Applied AI & Machine Learning');
  const [learningStyle, setLearningStyle] = useState<LearningStyle>('Hands-on');
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(10);
  const [interests, setInterests] = useState<string[]>(['Python', 'Machine Learning']);
  const [goalSummary, setGoalSummary] = useState(
    'Build strong practical skills and close test gaps with a personalized weekly study cadence.'
  );
  const [saving, setSaving] = useState(false);

  const toggle = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onCreate({
        name: name.trim(),
        track,
        learningStyle,
        weeklyGoalHours,
        interests: interests.length > 0 ? interests : ['Python'],
        goalSummary,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Create Personalized Student Profile</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Jordan Patel"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Track</label>
              <input
                required
                type="text"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Style</label>
              <select
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value as LearningStyle)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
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
              Weekly Goal ({weeklyGoalHours} hours/week)
            </label>
            <input
              type="range"
              min={3}
              max={20}
              value={weeklyGoalHours}
              onChange={(e) => setWeeklyGoalHours(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Interests</label>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggle(opt)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer ${
                    interests.includes(opt)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Goal</label>
            <textarea
              rows={2}
              value={goalSummary}
              onChange={(e) => setGoalSummary(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create & Generate Path'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function LogSessionModal({
  skills,
  onClose,
  onSave,
}: {
  skills: StudentSkill[];
  onClose: () => void;
  onSave: (payload: { skillId: string; minutes: number; notes: string }) => Promise<void>;
}) {
  const [skillId, setSkillId] = useState(skills[0]?.skillId ?? 'py');
  const [minutes, setMinutes] = useState(45);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ skillId, minutes, notes });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Log Study Session</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Practiced</label>
            <select
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              {skills.map((sk) => (
                <option key={sk.skillId} value={sk.skillId}>
                  {sk.skillName} ({Math.round(sk.mastery)}%)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Duration ({minutes} minutes)
            </label>
            <input
              type="range"
              min={15}
              max={180}
              step={15}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Session Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Built cross-validation pipeline"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
