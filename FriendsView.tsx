import { useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Flame,
  Share2,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { DashboardPayload } from '../../shared/types.ts';

interface FriendsViewProps {
  data: DashboardPayload;
  onAddFriend: (identifier: string) => Promise<void>;
  onRemoveFriend: (friendId: string) => Promise<void>;
}

export function FriendsView({ data, onAddFriend, onRemoveFriend }: FriendsViewProps) {
  const { student, friends, weeklyReport, testAnalytics } = data;
  const [identifier, setIdentifier] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'link' | 'code' | 'msg' | null>(null);

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?invite=${encodeURIComponent(student.inviteCode)}`
      : `https://skillgrow.app/?invite=${student.inviteCode}`;

  const shareMessage = `Join me on SkillGrow to track study progress, AI-personalized learning paths, and weekly/test reports! Sign up with my invite code ${student.inviteCode}: ${inviteUrl}`;

  const copyText = async (text: string, kind: 'link' | 'code' | 'msg') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(kind);
      setTimeout(() => setCopiedType((c) => (c === kind ? null : c)), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Join me on SkillGrow',
          text: shareMessage,
          url: inviteUrl,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    copyText(shareMessage, 'msg');
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setError(null);
    setAdding(true);
    try {
      await onAddFriend(identifier.trim());
      setIdentifier('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not connect friend');
    } finally {
      setAdding(false);
    }
  };

  // Combine current user + friends into a sorted study circle leaderboard
  const leaderboard = [
    {
      id: student.id,
      name: `${student.name} (You)`,
      track: student.track,
      avatarColor: student.avatarColor,
      streakDays: student.streakDays,
      xp: student.xp,
      weeklyHours: weeklyReport.totalHours,
      avgTestScore: testAnalytics.avgScorePct,
      isSelf: true,
    },
    ...friends.map((f) => ({ ...f, isSelf: false })),
  ].sort((a, b) => b.xp - a.xp);

  return (
    <div className="space-y-6">
      {/* Share & Invite Hero Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-[#0B0F19] text-white p-6 sm:p-7 shadow-sm relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
          />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Share2 className="w-3.5 h-3.5" />
              <span>Share SkillGrow With Friends</span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
              Invite friends &amp; track progress together
            </h2>
            <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
              Anyone who signs up with your invite link or code is automatically added to your Study Circle so you can keep each other accountable.
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8 rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Shareable Invite Link
                  </div>
                  <div className="text-xs font-mono-num text-emerald-300 truncate">{inviteUrl}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(inviteUrl, 'link')}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  {copiedType === 'link' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedType === 'link' ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="sm:col-span-4 rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Invite Code</div>
                  <div className="text-sm font-mono-num font-bold text-white">{student.inviteCode}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(student.inviteCode, 'code')}
                  className="shrink-0 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-2.5 py-1.5 text-xs font-bold cursor-pointer"
                >
                  {copiedType === 'code' ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 text-xs font-bold cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                {copiedType === 'msg' ? 'Invite Message Copied!' : 'Share Invite Message'}
              </button>
              <span className="text-xs text-slate-400">
                Sample friend codes to test: <code className="text-slate-200 font-mono-num">MAYA-2026</code>,{' '}
                <code className="text-slate-200 font-mono-num">ALEX-2026</code>,{' '}
                <code className="text-slate-200 font-mono-num">PRYA-2026</code>
              </span>
            </div>
          </div>
        </div>

        {/* Connect Existing Friend Card */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-stone-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <UserPlus className="w-4 h-4" />
              <span>Connect a Friend</span>
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
              Add by Email or Invite Code
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Already have a friend using SkillGrow? Enter their email address or invite code to connect your study circles.
            </p>

            {error && (
              <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleAdd} className="mt-4 space-y-3">
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="friend@example.com or ALEX-2026"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-emerald-600"
              />
              <button
                type="submit"
                disabled={adding || !identifier.trim()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B0F19] hover:bg-slate-800 py-2.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
                {adding ? 'Connecting...' : 'Add to Study Circle'}
              </button>
            </form>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Connected peers:</span>
            <span className="font-mono-num font-bold text-slate-800">{friends.length} friend(s)</span>
          </div>
        </div>
      </div>

      {/* Study Circle Leaderboard */}
      <div className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-700">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Study Circle Leaderboard &amp; Progress Tracker
              </h3>
              <p className="text-xs text-slate-500">
                Live comparison of XP, streaks, weekly hours, and test averages across your study circle.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {leaderboard.map((member, index) => (
            <div
              key={member.id}
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                member.isSelf
                  ? 'border-emerald-500 bg-emerald-50/40'
                  : 'border-stone-200 bg-stone-50/40'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-7 text-center font-mono-num font-extrabold text-sm text-slate-400">
                  #{index + 1}
                </div>
                <div
                  className="w-10 h-10 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: member.avatarColor }}
                >
                  {member.name
                    .replace(' (You)', '')
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{member.name}</div>
                  <div className="text-xs text-slate-500">{member.track}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div className="text-left sm:text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Weekly Study</div>
                  <div className="text-sm font-bold font-mono-num text-slate-900">
                    {member.weeklyHours}h
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Avg Test</div>
                  <div className="text-sm font-bold font-mono-num text-sky-700">
                    {member.avgTestScore}%
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Streak</div>
                  <div className="text-sm font-bold font-mono-num text-amber-600 inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {member.streakDays}d
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Total XP</div>
                  <div className="text-sm font-extrabold font-mono-num text-emerald-700 inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    {member.xp.toLocaleString()}
                  </div>
                </div>

                {!member.isSelf && (
                  <button
                    type="button"
                    onClick={() => onRemoveFriend(member.id)}
                    title="Remove friend"
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
