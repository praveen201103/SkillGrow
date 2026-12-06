export type LearningStyle = 'Visual' | 'Hands-on' | 'Theory-first' | 'Project-based';
export type ResourceFormat = 'Video' | 'Interactive Lab' | 'Article' | 'Project' | 'Practice Set';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Student {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  track: string;
  learningStyle: LearningStyle;
  weeklyGoalHours: number;
  streakDays: number;
  xp: number;
  interests: string[];
  goalSummary: string;
  inviteCode: string;
  createdAt: string;
}

export interface FriendSummary {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  track: string;
  streakDays: number;
  xp: number;
  weeklyHours: number;
  avgTestScore: number;
  isDemo?: boolean;
}

export interface AuthResponse {
  token: string;
  student: Student;
  dashboard: DashboardPayload;
}

export interface StudentSkill {
  skillId: string;
  skillName: string;
  category: string;
  mastery: number;
  targetMastery: number;
  previousWeekMastery: number;
  previousMonthMastery: number;
  weeklyDelta: number;
  monthlyDelta: number;
  gap: number;
  lastPracticedAt: string;
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  format: ResourceFormat;
  difficulty: DifficultyLevel;
  durationMins: number;
  skillId: string;
  skillName: string;
  category: string;
  tags: string[];
  prerequisites: string[];
  summary: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progressPct: number;
  timeSpentMins: number;
}

export interface RecommendedResource {
  resource: LearningResource;
  matchScore: number;
  priority: 'Critical Gap' | 'High Impact' | 'Interest Boost' | 'Next Step';
  reasons: string[];
  estimatedMasteryGain: number;
}

export interface LearningPathStep {
  stepNumber: number;
  phase: 'Foundation & Gap Repair' | 'Core Skill Acceleration' | 'Applied Mastery Project';
  skillId: string;
  skillName: string;
  currentMastery: number;
  targetMastery: number;
  rationale: string;
  resources: RecommendedResource[];
  estimatedHours: number;
  milestoneCheck: string;
  isCompleted: boolean;
}

export interface CustomizedLearningPath {
  studentId: string;
  pathTitle: string;
  generatedAt: string;
  aiMode: 'SkillGrow Adaptive Engine' | 'Gemini + Adaptive Engine';
  overallReadinessPct: number;
  estimatedTotalHours: number;
  focusSummary: string;
  steps: LearningPathStep[];
}

export interface DailyStudyStat {
  date: string;
  dayLabel: string;
  minutes: number;
  hours: number;
  sessions: number;
  xpEarned: number;
  topSkill: string;
}

export interface WeeklyReport {
  studentId: string;
  periodLabel: string;
  startDate: string;
  endDate: string;
  totalHours: number;
  previousWeekHours: number;
  hoursDeltaPct: number;
  goalHours: number;
  goalCompletionPct: number;
  sessionsCount: number;
  lessonsCompleted: number;
  testsTaken: number;
  avgTestScore: number;
  previousWeekAvgTestScore: number;
  xpEarned: number;
  dailyBreakdown: DailyStudyStat[];
  skillMovers: {
    skillId: string;
    skillName: string;
    current: number;
    previous: number;
    delta: number;
  }[];
  aiInsights: string[];
  nextWeekFocus: string[];
}

export interface MonthlyWeekBucket {
  weekLabel: string;
  dateRange: string;
  hours: number;
  avgTestScore: number;
  xpEarned: number;
  lessonsCompleted: number;
}

export interface MonthlyReport {
  studentId: string;
  periodLabel: string;
  startDate: string;
  endDate: string;
  totalHours: number;
  previousMonthHours: number;
  hoursGrowthPct: number;
  activeDays: number;
  totalDays: number;
  consistencyPct: number;
  avgTestScore: number;
  previousMonthAvgTestScore: number;
  scoreDelta: number;
  lessonsCompleted: number;
  testsTaken: number;
  xpEarned: number;
  weeklyTrajectory: MonthlyWeekBucket[];
  categoryDistribution: {
    category: string;
    hours: number;
    sharePct: number;
    avgMastery: number;
  }[];
  dailyHeatmap: {
    date: string;
    minutes: number;
    intensity: 0 | 1 | 2 | 3 | 4;
  }[];
  topGrowthSkills: {
    skillId: string;
    skillName: string;
    current: number;
    previousMonth: number;
    delta: number;
  }[];
  aiExecutiveSummary: string;
  milestones: string[];
}

export interface TestQuestionResult {
  id: string;
  skillId: string;
  skillName: string;
  topic: string;
  prompt: string;
  difficulty: DifficultyLevel;
  isCorrect: boolean;
  timeSpentSec: number;
  studentAnswer: string;
  correctAnswer: string;
  explanation: string;
}

export interface TestReportItem {
  id: string;
  studentId: string;
  title: string;
  category: string;
  takenAt: string;
  durationMins: number;
  totalQuestions: number;
  correctCount: number;
  scorePct: number;
  difficulty: DifficultyLevel;
  avgTimePerQuestionSec: number;
  aiSummary: string;
  topicBreakdown: {
    skillId: string;
    skillName: string;
    topic: string;
    total: number;
    correct: number;
    accuracyPct: number;
    avgTimeSec: number;
  }[];
  questions: TestQuestionResult[];
}

export interface TestAnalyticsOverview {
  totalTests: number;
  avgScorePct: number;
  bestScorePct: number;
  latestScorePct: number;
  scoreTrendDelta: number;
  avgAccuracyByDifficulty: {
    difficulty: DifficultyLevel;
    accuracyPct: number;
    totalQuestions: number;
  }[];
  weakestTopics: {
    skillId: string;
    skillName: string;
    accuracyPct: number;
    attempts: number;
  }[];
  strongestTopics: {
    skillId: string;
    skillName: string;
    accuracyPct: number;
    attempts: number;
  }[];
  scoreHistory: {
    testId: string;
    title: string;
    date: string;
    scorePct: number;
  }[];
  reports: TestReportItem[];
}

export interface QuizQuestionPrompt {
  id: string;
  skillId: string;
  skillName: string;
  topic: string;
  difficulty: DifficultyLevel;
  prompt: string;
  options: string[];
}

export interface DashboardPayload {
  student: Student;
  allStudents: Pick<Student, 'id' | 'name' | 'track' | 'avatarColor' | 'xp' | 'streakDays'>[];
  friends: FriendSummary[];
  skills: StudentSkill[];
  resources: LearningResource[];
  recommendations: RecommendedResource[];
  learningPath: CustomizedLearningPath;
  weeklyReport: WeeklyReport;
  monthlyReport: MonthlyReport;
  testAnalytics: TestAnalyticsOverview;
}
