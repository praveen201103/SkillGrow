import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { initSchema, saveStore, store } from './store.ts';
import { seedIfEmpty } from './seed.ts';
import {
  buildMonthlyReport,
  buildTestAnalytics,
  buildWeeklyReport,
  getStudent,
  getStudentFriends,
  getStudentResources,
  getStudentSkills,
  listStudents,
} from './analytics.ts';
import {
  createAuthSession,
  deleteAuthSession,
  extractBearerToken,
  generateInviteCode,
  getStudentIdFromToken,
  hashPassword,
  verifyPassword,
} from './auth.ts';
import {
  generateLearningPath,
  generateOptionalGeminiInsight,
  generateRecommendations,
} from './aiEngine.ts';
import type {
  DashboardPayload,
  DifficultyLevel,
  LearningStyle,
  QuizQuestionPrompt,
} from '../shared/types.ts';

initSchema();
seedIfEmpty();

export const app = express();
app.use(cors());
app.use(express.json());

function todayDateStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildDashboardPayload(studentId: string): DashboardPayload | null {
  const student = getStudent(studentId);
  if (!student) return null;

  const allStudents = listStudents();
  const friends = getStudentFriends(studentId);
  const skills = getStudentSkills(studentId);
  const resources = getStudentResources(studentId);
  const testAnalytics = buildTestAnalytics(studentId);
  const recommendations = generateRecommendations(student, skills, resources, testAnalytics);
  const learningPath = generateLearningPath(student, skills, recommendations, testAnalytics);
  const weeklyReport = buildWeeklyReport(student, skills, testAnalytics);
  const monthlyReport = buildMonthlyReport(student, skills, testAnalytics);

  return {
    student,
    allStudents,
    friends,
    skills,
    resources,
    recommendations,
    learningPath,
    weeklyReport,
    monthlyReport,
    testAnalytics,
  };
}

function addMutualFriendship(aId: string, bId: string, nowIso: string): void {
  if (aId === bId) return;
  if (!store.friendships.some((f) => f.student_id === aId && f.friend_id === bId)) {
    store.friendships.push({ student_id: aId, friend_id: bId, created_at: nowIso });
  }
  if (!store.friendships.some((f) => f.student_id === bId && f.friend_id === aId)) {
    store.friendships.push({ student_id: bId, friend_id: aId, created_at: nowIso });
  }
}

function createStudentAccount(input: {
  name: string;
  email: string;
  password: string;
  track: string;
  learningStyle?: LearningStyle;
  weeklyGoalHours?: number;
  interests?: string[];
  goalSummary?: string;
  initialSkills?: Record<string, number>;
  inviteCode?: string;
}): string {
  const id = `${
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'learner'
  }-${Date.now().toString(36).slice(-4)}`;
  const palette = ['#059669', '#0284c7', '#d97706', '#7c3aed', '#e11d48'];
  const avatarColor = palette[Math.floor(Math.random() * palette.length)];
  const myInviteCode = generateInviteCode(input.name);
  const passwordHash = hashPassword(input.password);
  const now = new Date().toISOString();

  store.students.push({
    id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    avatar_color: avatarColor,
    track: input.track.trim(),
    learning_style: input.learningStyle ?? 'Hands-on',
    weekly_goal_hours: Number(input.weeklyGoalHours) || 8,
    streak_days: 1,
    xp: 150,
    interests:
      input.interests && input.interests.length > 0
        ? input.interests
        : ['Python', 'Machine Learning'],
    goal_summary: (
      input.goalSummary || 'Build consistent mastery across my personalized learning roadmap.'
    ).trim(),
    password_hash: passwordHash,
    invite_code: myInviteCode,
    is_demo: false,
    created_at: now,
  });

  for (const sk of store.skills) {
    const base = input.initialSkills?.[sk.id] ?? 42;
    store.studentSkills.push({
      student_id: id,
      skill_id: sk.id,
      mastery: base,
      target_mastery: 85,
      previous_week_mastery: Math.max(20, base - 3),
      previous_month_mastery: Math.max(15, base - 6),
      last_practiced_at: now,
    });
  }

  store.studySessions.push({
    id: `sess-${id}-init`,
    student_id: id,
    skill_id: 'py',
    session_date: todayDateStr(),
    minutes: 30,
    xp_earned: 60,
    lessons_completed: 0,
    notes: 'Initial SkillGrow onboarding baseline',
  });

  if (input.inviteCode?.trim()) {
    const code = input.inviteCode.trim().toUpperCase();
    const inviter = store.students.find((s) => s.invite_code.toUpperCase() === code);
    if (inviter) {
      addMutualFriendship(id, inviter.id, now);
    }
  }

  saveStore();
  return id;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'skillgrow-api', timestamp: new Date().toISOString() });
});

app.get('/api/auth/demos', (_req, res) => {
  const demos = store.students
    .filter((s) => s.is_demo)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((d) => ({
      id: d.id,
      name: d.name,
      email: d.email,
      track: d.track,
      avatarColor: d.avatar_color,
      xp: d.xp,
      streakDays: d.streak_days,
    }));
  res.json(demos);
});

app.post('/api/auth/register', (req, res) => {
  const {
    name,
    email,
    password,
    track = 'Applied AI & Data Science',
    learningStyle = 'Hands-on',
    weeklyGoalHours = 8,
    interests = ['Python', 'Machine Learning'],
    goalSummary,
    inviteCode,
  } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    track?: string;
    learningStyle?: LearningStyle;
    weeklyGoalHours?: number;
    interests?: string[];
    goalSummary?: string;
    inviteCode?: string;
  };

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({
      error: 'Name, valid email, and a password (min 6 characters) are required.',
    });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = store.students.find((s) => s.email.toLowerCase() === normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    return;
  }

  const studentId = createStudentAccount({
    name,
    email: normalizedEmail,
    password,
    track,
    learningStyle,
    weeklyGoalHours,
    interests,
    goalSummary,
    inviteCode,
  });

  const token = createAuthSession(studentId);
  const dashboard = buildDashboardPayload(studentId)!;
  res.status(201).json({ token, student: dashboard.student, dashboard });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email?.trim() || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const row = store.students.find((s) => s.email.toLowerCase() === normalizedEmail);
  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = createAuthSession(row.id);
  const dashboard = buildDashboardPayload(row.id)!;
  res.json({ token, student: dashboard.student, dashboard });
});

app.post('/api/auth/demo', (req, res) => {
  const { studentId = 'maya-lin' } = req.body as { studentId?: string };
  const student = getStudent(studentId);
  if (!student) {
    res.status(404).json({ error: 'Demo profile not found' });
    return;
  }
  const token = createAuthSession(student.id);
  const dashboard = buildDashboardPayload(student.id)!;
  res.json({ token, student: dashboard.student, dashboard });
});

app.get('/api/auth/me', (req, res) => {
  const token = extractBearerToken(req);
  const studentId = getStudentIdFromToken(token);
  if (!studentId) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }
  const dashboard = buildDashboardPayload(studentId);
  if (!dashboard) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  res.json({ student: dashboard.student, dashboard });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    deleteAuthSession(token);
  }
  res.json({ ok: true });
});

app.get('/api/dashboard/:studentId', (req, res) => {
  const payload = buildDashboardPayload(req.params.studentId);
  if (!payload) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  res.json(payload);
});

app.post('/api/students', (req, res) => {
  const {
    name,
    track,
    learningStyle = 'Hands-on',
    weeklyGoalHours = 8,
    interests = ['Python', 'Machine Learning'],
    goalSummary = 'Build job-ready mastery across core technical skills.',
    initialSkills,
  } = req.body as {
    name?: string;
    track?: string;
    learningStyle?: LearningStyle;
    weeklyGoalHours?: number;
    interests?: string[];
    goalSummary?: string;
    initialSkills?: Record<string, number>;
  };

  if (!name?.trim() || !track?.trim()) {
    res.status(400).json({ error: 'Name and learning track are required' });
    return;
  }

  const id = createStudentAccount({
    name: name.trim(),
    email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}@skillgrow.edu`,
    password: 'skillgrow123',
    track: track.trim(),
    learningStyle,
    weeklyGoalHours,
    interests,
    goalSummary,
    initialSkills,
  });

  res.status(201).json(buildDashboardPayload(id));
});

app.patch('/api/students/:studentId', (req, res) => {
  const row = store.students.find((s) => s.id === req.params.studentId);
  if (!row) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  const { learningStyle, weeklyGoalHours, interests, goalSummary, track } = req.body as {
    learningStyle?: LearningStyle;
    weeklyGoalHours?: number;
    interests?: string[];
    goalSummary?: string;
    track?: string;
  };

  if (learningStyle) row.learning_style = learningStyle;
  if (weeklyGoalHours !== undefined) row.weekly_goal_hours = Number(weeklyGoalHours);
  if (interests) row.interests = interests;
  if (goalSummary !== undefined) row.goal_summary = goalSummary;
  if (track) row.track = track;
  saveStore();

  res.json(buildDashboardPayload(row.id));
});

app.post('/api/students/:studentId/friends', (req, res) => {
  const student = getStudent(req.params.studentId);
  if (!student) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  const { identifier } = req.body as { identifier?: string };
  if (!identifier?.trim()) {
    res.status(400).json({ error: 'Enter a friend email or invite code.' });
    return;
  }
  const needle = identifier.trim().toLowerCase();
  const target = store.students.find(
    (s) => s.email.toLowerCase() === needle || s.invite_code.toLowerCase() === needle
  );

  if (!target) {
    res.status(404).json({ error: 'No SkillGrow learner found with that email or invite code.' });
    return;
  }
  if (target.id === student.id) {
    res.status(400).json({ error: 'You cannot add yourself as a friend.' });
    return;
  }

  addMutualFriendship(student.id, target.id, new Date().toISOString());
  saveStore();
  res.json(buildDashboardPayload(student.id));
});

app.delete('/api/students/:studentId/friends/:friendId', (req, res) => {
  const { studentId, friendId } = req.params;
  store.friendships = store.friendships.filter(
    (f) =>
      !(f.student_id === studentId && f.friend_id === friendId) &&
      !(f.student_id === friendId && f.friend_id === studentId)
  );
  saveStore();
  const payload = buildDashboardPayload(studentId);
  if (!payload) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  res.json(payload);
});

app.post('/api/students/:studentId/progress', (req, res) => {
  const studentRow = store.students.find((s) => s.id === req.params.studentId);
  if (!studentRow) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }

  const { resourceId, status, progressPct, minutesSpent = 20 } = req.body as {
    resourceId?: string;
    status?: 'not_started' | 'in_progress' | 'completed';
    progressPct?: number;
    minutesSpent?: number;
  };

  if (!resourceId) {
    res.status(400).json({ error: 'resourceId is required' });
    return;
  }

  const resRow = store.resources.find((r) => r.id === resourceId);
  if (!resRow) {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }

  const prevProgress = store.studentProgress.find(
    (sp) => sp.student_id === studentRow.id && sp.resource_id === resourceId
  );

  const nextStatus = status ?? (progressPct === 100 ? 'completed' : 'in_progress');
  const nextPct = nextStatus === 'completed' ? 100 : Math.min(99, Math.max(10, progressPct ?? 50));
  const addedMins = Math.max(5, Number(minutesSpent) || 20);
  const nowIso = new Date().toISOString();

  if (prevProgress) {
    prevProgress.status = nextStatus;
    prevProgress.progress_pct = nextPct;
    prevProgress.time_spent_mins += addedMins;
    prevProgress.updated_at = nowIso;
  } else {
    store.studentProgress.push({
      student_id: studentRow.id,
      resource_id: resourceId,
      status: nextStatus,
      progress_pct: nextPct,
      time_spent_mins: addedMins,
      updated_at: nowIso,
    });
  }

  const newlyCompleted = nextStatus === 'completed' && prevProgress?.status !== 'completed';
  const xpGain = Math.round(addedMins * 2 + (newlyCompleted ? 120 : 25));
  studentRow.xp += xpGain;

  const skillRec = store.studentSkills.find(
    (ss) => ss.student_id === studentRow.id && ss.skill_id === resRow.skill_id
  );
  if (skillRec) {
    skillRec.mastery = Math.min(100, skillRec.mastery + (newlyCompleted ? 5 : 2));
    skillRec.last_practiced_at = nowIso;
  }

  store.studySessions.push({
    id: `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    student_id: studentRow.id,
    skill_id: resRow.skill_id,
    session_date: todayDateStr(),
    minutes: addedMins,
    xp_earned: xpGain,
    lessons_completed: newlyCompleted ? 1 : 0,
    notes: `${newlyCompleted ? 'Completed' : 'Practiced'} ${resRow.title}`,
  });

  saveStore();
  res.json(buildDashboardPayload(studentRow.id));
});

app.post('/api/students/:studentId/sessions', (req, res) => {
  const studentRow = store.students.find((s) => s.id === req.params.studentId);
  if (!studentRow) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  const { skillId, minutes, notes = '' } = req.body as {
    skillId?: string;
    minutes?: number;
    notes?: string;
  };
  if (!skillId || !minutes || minutes <= 0) {
    res.status(400).json({ error: 'skillId and positive minutes are required' });
    return;
  }
  const mins = Math.min(360, Math.round(minutes));
  const xpGain = Math.round(mins * 1.8);
  const masteryGain = mins >= 45 ? 3 : 1.5;

  store.studySessions.push({
    id: `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    student_id: studentRow.id,
    skill_id: skillId,
    session_date: todayDateStr(),
    minutes: mins,
    xp_earned: xpGain,
    lessons_completed: 0,
    notes: notes || 'Self-directed study session',
  });

  studentRow.xp += xpGain;
  const skillRec = store.studentSkills.find(
    (ss) => ss.student_id === studentRow.id && ss.skill_id === skillId
  );
  if (skillRec) {
    skillRec.mastery = Math.min(100, skillRec.mastery + masteryGain);
    skillRec.last_practiced_at = new Date().toISOString();
  }

  saveStore();
  res.json(buildDashboardPayload(studentRow.id));
});

app.get('/api/students/:studentId/quiz', (req, res) => {
  const student = getStudent(req.params.studentId);
  if (!student) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  const skillFilter =
    typeof req.query.skillId === 'string' && req.query.skillId !== 'adaptive'
      ? req.query.skillId
      : null;
  const count = Math.min(8, Math.max(3, Number(req.query.count) || 5));
  const skillMap = new Map(store.skills.map((s) => [s.id, s]));

  let selected = [...store.questionBank];
  if (skillFilter) {
    const primary = selected.filter((r) => r.skill_id === skillFilter);
    const rest = selected.filter((r) => r.skill_id !== skillFilter);
    selected = primary.length < count ? [...primary, ...rest.slice(0, count - primary.length)] : primary;
  } else {
    const skills = getStudentSkills(student.id);
    const gapOrder = new Map(
      [...skills].sort((a, b) => b.gap - a.gap).map((s, idx) => [s.skillId, idx])
    );
    selected.sort((a, b) => {
      const rankA = gapOrder.get(a.skill_id) ?? 99;
      const rankB = gapOrder.get(b.skill_id) ?? 99;
      return rankA - rankB;
    });
  }

  const questions: QuizQuestionPrompt[] = selected.slice(0, count).map((q) => ({
    id: q.id,
    skillId: q.skill_id,
    skillName: skillMap.get(q.skill_id)?.name ?? q.skill_id,
    topic: q.topic,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: [...q.options],
  }));

  res.json({
    mode: skillFilter ? 'topic' : 'adaptive',
    title: skillFilter
      ? `${questions[0]?.skillName ?? 'Skill'} Focused Check`
      : `Adaptive Skill Assessment (${student.track})`,
    questions,
  });
});

app.post('/api/students/:studentId/tests/submit', (req, res) => {
  const studentRow = store.students.find((s) => s.id === req.params.studentId);
  if (!studentRow) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }

  const { title = 'Adaptive Skill Assessment', category = 'Adaptive Test', answers } = req.body as {
    title?: string;
    category?: string;
    answers?: Array<{ questionId: string; selectedOption: string; timeSpentSec?: number }>;
  };

  if (!Array.isArray(answers) || answers.length === 0) {
    res.status(400).json({ error: 'At least one answer is required' });
    return;
  }

  const bankMap = new Map(store.questionBank.map((r) => [r.id, r]));

  const evaluated = answers
    .map((ans) => {
      const q = bankMap.get(ans.questionId);
      if (!q) return null;
      const isCorrect = ans.selectedOption === q.correct_answer;
      return {
        skillId: q.skill_id,
        topic: q.topic,
        prompt: q.prompt,
        difficulty: q.difficulty as DifficultyLevel,
        isCorrect,
        timeSpentSec: Math.max(8, Math.round(ans.timeSpentSec ?? 35)),
        studentAnswer: ans.selectedOption,
        correctAnswer: q.correct_answer,
        explanation: q.explanation,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (evaluated.length === 0) {
    res.status(400).json({ error: 'No valid question IDs found' });
    return;
  }

  const totalQuestions = evaluated.length;
  const correctCount = evaluated.filter((e) => e.isCorrect).length;
  const scorePct = Math.round((correctCount / totalQuestions) * 100);
  const totalSec = evaluated.reduce((s, e) => s + e.timeSpentSec, 0);
  const durationMins = Math.max(1, Math.round(totalSec / 60));
  const testId = `test-${Date.now().toString(36)}`;
  const nowIso = new Date().toISOString();

  const weakTopics = Array.from(
    new Set(evaluated.filter((e) => !e.isCorrect).map((e) => e.topic))
  );
  const aiSummary =
    scorePct >= 80
      ? `Strong ${scorePct}% assessment score (${correctCount}/${totalQuestions}). ${
          weakTopics.length > 0
            ? `Review ${weakTopics.slice(0, 2).join(', ')} to reach 100% mastery.`
            : 'All tested concepts mastered cleanly.'
        }`
      : `Scored ${scorePct}% (${correctCount}/${totalQuestions}). SkillGrow recommends prioritizing ${
          weakTopics.slice(0, 2).join(' and ') || 'core fundamentals'
        } in your adaptive roadmap.`;

  store.tests.push({
    id: testId,
    student_id: studentRow.id,
    title,
    category,
    taken_at: nowIso,
    duration_mins: durationMins,
    total_questions: totalQuestions,
    correct_count: correctCount,
    score_pct: scorePct,
    difficulty: 'Intermediate',
    ai_summary: aiSummary,
  });

  const skillAdjustments = new Map<string, { correct: number; total: number }>();

  evaluated.forEach((q, i) => {
    store.testQuestions.push({
      id: `${testId}-q-${i + 1}`,
      test_id: testId,
      skill_id: q.skillId,
      topic: q.topic,
      prompt: q.prompt,
      difficulty: q.difficulty,
      is_correct: q.isCorrect,
      time_spent_sec: q.timeSpentSec,
      student_answer: q.studentAnswer,
      correct_answer: q.correctAnswer,
      explanation: q.explanation,
    });
    const agg = skillAdjustments.get(q.skillId) ?? { correct: 0, total: 0 };
    agg.total += 1;
    if (q.isCorrect) agg.correct += 1;
    skillAdjustments.set(q.skillId, agg);
  });

  for (const [skillId, agg] of skillAdjustments.entries()) {
    const acc = agg.correct / agg.total;
    const delta = acc >= 0.8 ? 4 : acc >= 0.5 ? 1.5 : -2;
    const skillRec = store.studentSkills.find(
      (ss) => ss.student_id === studentRow.id && ss.skill_id === skillId
    );
    if (skillRec) {
      skillRec.mastery = Math.max(15, Math.min(100, skillRec.mastery + delta));
      skillRec.last_practiced_at = nowIso;
    }
  }

  const xpGain = correctCount * 35 + 40;
  studentRow.xp += xpGain;

  store.studySessions.push({
    id: `sess-${testId}`,
    student_id: studentRow.id,
    skill_id: evaluated[0].skillId,
    session_date: todayDateStr(),
    minutes: Math.max(5, durationMins),
    xp_earned: xpGain,
    lessons_completed: 0,
    notes: `Completed test: ${title} (${scorePct}%)`,
  });

  saveStore();
  const dashboard = buildDashboardPayload(studentRow.id);
  const latestReport = dashboard?.testAnalytics.reports.find((r) => r.id === testId) ?? null;

  res.status(201).json({
    testReport: latestReport,
    dashboard,
  });
});

app.post('/api/students/:studentId/ai-coach', async (req, res) => {
  const student = getStudent(req.params.studentId);
  if (!student) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  const { apiKey } = req.body as { apiKey?: string };
  const skills = getStudentSkills(student.id);
  const testAnalytics = buildTestAnalytics(student.id);
  const result = await generateOptionalGeminiInsight(student, skills, testAnalytics, apiKey);
  res.json(result);
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Serve built SPA in non-Vercel local production mode
if (!process.env.VERCEL) {
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
}

function isExecutedDirectly(): boolean {
  if (process.env.VERCEL || !process.argv[1]) return false;
  try {
    return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isExecutedDirectly()) {
  const port = Number(process.env.PORT) || 3001;
  app.listen(port, '0.0.0.0', () => {
    console.log(`SkillGrow API server running on http://localhost:${port}`);
  });
}

export default app;
