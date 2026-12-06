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

export interface AuthResponse {
  token: string;
  student: Student;
  dashboard: DashboardPayload;
}

export interface DashboardPayload {
  student: Student;
  [key: string]: unknown;
}
