import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { DifficultyLevel, LearningStyle, ResourceFormat } from '../shared/types.ts';

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  avatar_color: string;
  track: string;
  learning_style: LearningStyle;
  weekly_goal_hours: number;
  streak_days: number;
  xp: number;
  interests: string[];
  goal_summary: string;
  password_hash: string;
  invite_code: string;
  is_demo: boolean;
  created_at: string;
}

export interface SkillRecord {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface StudentSkillRecord {
  student_id: string;
  skill_id: string;
  mastery: number;
  target_mastery: number;
  previous_week_mastery: number;
  previous_month_mastery: number;
  last_practiced_at: string;
}

export interface ResourceRecord {
  id: string;
  title: string;
  provider: string;
  format: ResourceFormat;
  difficulty: DifficultyLevel;
  duration_mins: number;
  skill_id: string;
  tags: string[];
  prerequisites: string[];
  summary: string;
}

export interface StudentProgressRecord {
  student_id: string;
  resource_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress_pct: number;
  time_spent_mins: number;
  updated_at: string;
}

export interface StudySessionRecord {
  id: string;
  student_id: string;
  skill_id: string;
  session_date: string;
  minutes: number;
  xp_earned: number;
  lessons_completed: number;
  notes: string;
}

export interface TestRecord {
  id: string;
  student_id: string;
  title: string;
  category: string;
  taken_at: string;
  duration_mins: number;
  total_questions: number;
  correct_count: number;
  score_pct: number;
  difficulty: DifficultyLevel;
  ai_summary: string;
}

export interface TestQuestionRecord {
  id: string;
  test_id: string;
  skill_id: string;
  topic: string;
  prompt: string;
  difficulty: DifficultyLevel;
  is_correct: boolean;
  time_spent_sec: number;
  student_answer: string;
  correct_answer: string;
  explanation: string;
}

export interface QuestionBankRecord {
  id: string;
  skill_id: string;
  topic: string;
  difficulty: DifficultyLevel;
  prompt: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

export interface AuthSessionRecord {
  token: string;
  student_id: string;
  created_at: string;
  expires_at: string;
}

export interface FriendshipRecord {
  student_id: string;
  friend_id: string;
  created_at: string;
}

export interface StoreData {
  students: StudentRecord[];
  skills: SkillRecord[];
  studentSkills: StudentSkillRecord[];
  resources: ResourceRecord[];
  studentProgress: StudentProgressRecord[];
  studySessions: StudySessionRecord[];
  tests: TestRecord[];
  testQuestions: TestQuestionRecord[];
  questionBank: QuestionBankRecord[];
  authSessions: AuthSessionRecord[];
  friendships: FriendshipRecord[];
}

function emptyStore(): StoreData {
  return {
    students: [],
    skills: [],
    studentSkills: [],
    resources: [],
    studentProgress: [],
    studySessions: [],
    tests: [],
    testQuestions: [],
    questionBank: [],
    authSessions: [],
    friendships: [],
  };
}

function resolveStorePath(): string {
  // Vercel and serverless runtimes have a read-only workspace; only os.tmpdir() (/tmp) is writable
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), 'skillgrow-store.json');
  }
  const localDir = path.resolve(process.cwd(), 'data');
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    return path.join(localDir, 'skillgrow-store.json');
  } catch {
    return path.join(os.tmpdir(), 'skillgrow-store.json');
  }
}

const storePath = resolveStorePath();

function loadInitialStore(): StoreData {
  try {
    if (fs.existsSync(storePath)) {
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      return {
        ...emptyStore(),
        ...parsed,
      };
    }
  } catch {
    // Fall back to fresh store if corrupted or unreadable
  }
  return emptyStore();
}

export const store: StoreData = loadInitialStore();

export function saveStore(): void {
  try {
    const dir = path.dirname(storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(storePath, JSON.stringify(store), 'utf8');
  } catch {
    // Keep operating cleanly in memory if filesystem is unavailable
  }
}

export function initSchema(): void {
  // No-op for JSON store (kept for API compatibility)
}
