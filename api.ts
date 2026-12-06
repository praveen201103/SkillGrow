import type {
  AuthResponse,
  DashboardPayload,
  LearningStyle,
  QuizQuestionPrompt,
  Student,
  TestReportItem,
} from '../shared/types.ts';

const TOKEN_STORAGE_KEY = 'skillgrow_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const fetchInit: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
    ...options,
  };

  let res: Response;
  try {
    res = await fetch(url, fetchInit);
  } catch {
    // Fallback directly to local API port if Vite proxy is unavailable
    if (
      url.startsWith('/api') &&
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      window.location.port !== '3001'
    ) {
      try {
        res = await fetch(`http://127.0.0.1:3001${url}`, fetchInit);
      } catch {
        throw new Error(
          'Cannot connect to the SkillGrow API server (port 3001). Start the app with "npm run dev" and try again.'
        );
      }
    } else {
      throw new Error(
        'Cannot connect to the SkillGrow API server. Make sure the server is running and try again.'
      );
    }
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getDemos(): Promise<
    Array<{
      id: string;
      name: string;
      email: string;
      track: string;
      avatarColor: string;
      xp: number;
      streakDays: number;
    }>
  > {
    return request('/api/auth/demos');
  },

  register(data: {
    name: string;
    email: string;
    password: string;
    track: string;
    learningStyle: LearningStyle;
    weeklyGoalHours: number;
    interests: string[];
    goalSummary?: string;
    inviteCode?: string;
  }): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  login(data: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  loginDemo(studentId: string): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/demo', {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    });
  },

  getMe(): Promise<{ student: Student; dashboard: DashboardPayload }> {
    return request('/api/auth/me');
  },

  logout(): Promise<{ ok: boolean }> {
    return request('/api/auth/logout', { method: 'POST' });
  },

  addFriend(studentId: string, identifier: string): Promise<DashboardPayload> {
    return request(`/api/students/${encodeURIComponent(studentId)}/friends`, {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    });
  },

  removeFriend(studentId: string, friendId: string): Promise<DashboardPayload> {
    return request(
      `/api/students/${encodeURIComponent(studentId)}/friends/${encodeURIComponent(friendId)}`,
      { method: 'DELETE' }
    );
  },

  getDashboard(studentId: string): Promise<DashboardPayload> {
    return request<DashboardPayload>(`/api/dashboard/${encodeURIComponent(studentId)}`);
  },

  updateStudent(
    studentId: string,
    data: Partial<{
      learningStyle: LearningStyle;
      weeklyGoalHours: number;
      interests: string[];
      goalSummary: string;
      track: string;
    }>
  ): Promise<DashboardPayload> {
    return request<DashboardPayload>(`/api/students/${encodeURIComponent(studentId)}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  updateResourceProgress(
    studentId: string,
    data: {
      resourceId: string;
      status: 'not_started' | 'in_progress' | 'completed';
      progressPct: number;
      minutesSpent: number;
    }
  ): Promise<DashboardPayload> {
    return request<DashboardPayload>(`/api/students/${encodeURIComponent(studentId)}/progress`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  logStudySession(
    studentId: string,
    data: { skillId: string; minutes: number; notes?: string }
  ): Promise<DashboardPayload> {
    return request<DashboardPayload>(`/api/students/${encodeURIComponent(studentId)}/sessions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getQuiz(
    studentId: string,
    skillId: string = 'adaptive',
    count: number = 5
  ): Promise<{ mode: string; title: string; questions: QuizQuestionPrompt[] }> {
    return request(
      `/api/students/${encodeURIComponent(studentId)}/quiz?skillId=${encodeURIComponent(skillId)}&count=${count}`
    );
  },

  submitTest(
    studentId: string,
    data: {
      title: string;
      category: string;
      answers: Array<{ questionId: string; selectedOption: string; timeSpentSec: number }>;
    }
  ): Promise<{ testReport: TestReportItem | null; dashboard: DashboardPayload }> {
    return request(`/api/students/${encodeURIComponent(studentId)}/tests/submit`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getAiCoachNote(
    studentId: string,
    apiKey?: string
  ): Promise<{ usedGemini: boolean; coachingNote: string }> {
    return request(`/api/students/${encodeURIComponent(studentId)}/ai-coach`, {
      method: 'POST',
      body: JSON.stringify({ apiKey }),
    });
  },
};
