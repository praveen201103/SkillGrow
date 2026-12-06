import { saveStore, store } from './store.ts';
import { hashPassword } from './auth.ts';
import type { DifficultyLevel, ResourceFormat } from '../shared/types.ts';

function daysAgoIso(daysAgo: number, hour = 18): string {
  const d = new Date();
  d.setHours(hour, 15, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

function daysAgoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function seedIfEmpty(): void {
  if (store.students.length > 0) return;

  store.skills.push(
    { id: 'py', name: 'Python Programming', category: 'Programming', description: 'Core Python syntax, idioms, async patterns, and clean modular code.' },
    { id: 'dsa', name: 'Data Structures & Algorithms', category: 'Computer Science', description: 'Trees, graphs, dynamic programming, and time-space complexity analysis.' },
    { id: 'ml', name: 'Machine Learning', category: 'AI & Data', description: 'Supervised/unsupervised learning, feature engineering, evaluation, and regularization.' },
    { id: 'sql', name: 'SQL & Relational Modeling', category: 'Data Engineering', description: 'Joins, window functions, CTEs, query optimization, and schema design.' },
    { id: 'stats', name: 'Statistics & Probability', category: 'AI & Data', description: 'Distributions, hypothesis testing, Bayes theorem, and confidence intervals.' },
    { id: 'react', name: 'React & TypeScript', category: 'Web Engineering', description: 'Component architecture, hooks, type safety, and state management.' },
    { id: 'cloud', name: 'Cloud & DevOps', category: 'Infrastructure', description: 'Containers, CI/CD pipelines, IAM, observability, and serverless architecture.' },
    { id: 'dataviz', name: 'Data Visualization & BI', category: 'Analytics', description: 'Visual encoding, executive dashboards, cohort charts, and storytelling.' }
  );

  const rawResources: Array<[string, string, string, ResourceFormat, DifficultyLevel, number, string, string[], string[], string]> = [
    ['res-py-1', 'Pythonic Data Pipelines & Generators Lab', 'SkillGrow Labs', 'Interactive Lab', 'Intermediate', 45, 'py', ['Python', 'Data Engineering', 'Automation'], [], 'Build memory-efficient streaming data pipelines using generators, comprehensions, and typing.'],
    ['res-py-2', 'Async Python & API Integration Patterns', 'DeepCode Academy', 'Video', 'Advanced', 55, 'py', ['Python', 'APIs', 'Backend'], ['py'], 'Master asyncio task groups, rate-limiting retries, and structured HTTP clients.'],
    ['res-py-3', 'Python Foundations: Clean Functions & Testing', 'SkillGrow Core', 'Practice Set', 'Beginner', 35, 'py', ['Python', 'Testing'], [], 'Solidify foundational control flow, dicts, list slicing, and pytest assertions.'],

    ['res-dsa-1', 'Graph Traversal & Shortest Path Visual Lab', 'AlgoForge', 'Interactive Lab', 'Intermediate', 60, 'dsa', ['Algorithms', 'Computer Science', 'Problem Solving'], ['py'], 'Interactive BFS, DFS, and Dijkstra visualizer with step-by-step edge relaxation drills.'],
    ['res-dsa-2', 'Dynamic Programming State Transitions Guide', 'CS Blueprint', 'Article', 'Advanced', 40, 'dsa', ['Algorithms', 'Optimization'], ['dsa'], 'Turn recursive brute-force solutions into memoized and bottom-up DP tables.'],
    ['res-dsa-3', 'Big-O, Hash Maps & Two-Pointer Drills', 'SkillGrow Core', 'Practice Set', 'Beginner', 35, 'dsa', ['Algorithms', 'Python', 'Interviews'], [], 'Build speed on hash lookups, sliding windows, and time complexity estimation.'],

    ['res-ml-1', 'Feature Engineering & Cross-Validation Workshop', 'AI Studio', 'Interactive Lab', 'Intermediate', 65, 'ml', ['Machine Learning', 'Python', 'AI'], ['py', 'stats'], 'Prevent data leakage, tune hyperparameters, and compare precision-recall tradeoffs.'],
    ['res-ml-2', 'Gradient Boosting & Model Interpretability Project', 'SkillGrow Projects', 'Project', 'Advanced', 90, 'ml', ['Machine Learning', 'AI', 'Data Visualization'], ['ml', 'stats'], 'Train an XGBoost churn predictor and explain predictions using SHAP feature attributions.'],
    ['res-ml-3', 'Intuitive Linear & Logistic Regression Visualized', 'StatCraft', 'Video', 'Beginner', 35, 'ml', ['Machine Learning', 'Statistics'], [], 'Understand loss landscapes, gradient descent, and decision boundaries visually.'],

    ['res-sql-1', 'Window Functions & Analytical SQL Mastery', 'DataQuery Pro', 'Interactive Lab', 'Intermediate', 50, 'sql', ['SQL', 'Analytics', 'Data Engineering'], [], 'Solve retention cohorts, running totals, and top-N-per-group problems using OVER().'],
    ['res-sql-2', 'Indexing, Query Plans & Postgres Tuning', 'ScaleDB', 'Article', 'Advanced', 45, 'sql', ['SQL', 'System Design', 'Backend'], ['sql'], 'Read EXPLAIN ANALYZE trees, eliminate sequential scans, and design composite indexes.'],
    ['res-sql-3', 'Relational Modeling & Multi-Table Joins', 'SkillGrow Core', 'Practice Set', 'Beginner', 30, 'sql', ['SQL', 'Databases'], [], 'Practice INNER, LEFT, and anti-joins across normalized e-commerce schemas.'],

    ['res-stats-1', 'Hypothesis Testing & A/B Experimentation Lab', 'StatCraft', 'Interactive Lab', 'Intermediate', 50, 'stats', ['Statistics', 'Analytics', 'Product'], [], 'Calculate statistical power, p-values, confidence intervals, and avoid peeking traps.'],
    ['res-stats-2', 'Bayesian Inference for Real-World Decisions', 'AI Studio', 'Video', 'Advanced', 55, 'stats', ['Statistics', 'Machine Learning', 'AI'], ['stats'], 'Update priors with observed evidence and model posterior uncertainty cleanly.'],
    ['res-stats-3', 'Probability Distributions & Variance Foundations', 'SkillGrow Core', 'Article', 'Beginner', 25, 'stats', ['Statistics', 'Math'], [], 'Intuitive visual guide to normal, binomial, and Poisson distributions.'],

    ['res-react-1', 'Type-Safe React Hooks & Custom State Patterns', 'Frontend Craft', 'Interactive Lab', 'Intermediate', 55, 'react', ['React & TypeScript', 'Frontend', 'Web'], [], 'Build reusable generic hooks, discriminated union props, and optimistic UI updates.'],
    ['res-react-2', 'Full-Stack Dashboard Architecture Project', 'SkillGrow Projects', 'Project', 'Advanced', 95, 'react', ['React & TypeScript', 'SQL', 'System Design'], ['react'], 'Architect an API-backed analytics web app with clean separation and error boundaries.'],
    ['res-react-3', 'Modern React Component Composition Essentials', 'Frontend Craft', 'Video', 'Beginner', 35, 'react', ['React & TypeScript', 'UI/UX'], [], 'Learn props, state lifting, effects, and clean component boundaries.'],

    ['res-cloud-1', 'Docker Containers & Multi-Stage Builds Lab', 'CloudNative Lab', 'Interactive Lab', 'Intermediate', 50, 'cloud', ['Cloud & DevOps', 'Backend', 'System Design'], [], 'Containerize Node/Python services with lean images, health checks, and compose networks.'],
    ['res-cloud-2', 'CI/CD Pipelines & Zero-Downtime Deployments', 'InfraGuide', 'Project', 'Advanced', 75, 'cloud', ['Cloud & DevOps', 'Automation'], ['cloud'], 'Automate lint, test, build, and staged rollout workflows with rollback safety.'],
    ['res-cloud-3', 'Cloud Architecture Fundamentals: Compute & IAM', 'CloudNative Lab', 'Video', 'Beginner', 40, 'cloud', ['Cloud & DevOps', 'Architecture'], [], 'Map VPCs, least-privilege roles, object storage, and managed databases.'],

    ['res-viz-1', 'Executive Metric Design & Cohort Storytelling', 'VizLab', 'Article', 'Intermediate', 35, 'dataviz', ['Data Visualization', 'Analytics', 'Product'], ['sql'], 'Choose the right chart encodings, reduce cognitive clutter, and highlight actionability.'],
    ['res-viz-2', 'Interactive KPI & Funnel Analytics Project', 'SkillGrow Projects', 'Project', 'Intermediate', 70, 'dataviz', ['Data Visualization', 'SQL', 'Python'], ['dataviz'], 'Transform raw event logs into an executive retention and conversion report.'],
    ['res-viz-3', 'Visual Hierarchy & Color Accessibility Basics', 'VizLab', 'Video', 'Beginner', 25, 'dataviz', ['Data Visualization', 'UI/UX'], [], 'Design high-contrast, colorblind-safe charts and scannable KPI summaries.'],
  ];

  for (const r of rawResources) {
    store.resources.push({
      id: r[0],
      title: r[1],
      provider: r[2],
      format: r[3],
      difficulty: r[4],
      duration_mins: r[5],
      skill_id: r[6],
      tags: r[7],
      prerequisites: r[8],
      summary: r[9],
    });
  }

  const demoPasswordHash = hashPassword('skillgrow123');
  store.students.push(
    {
      id: 'maya-lin',
      name: 'Maya Lin',
      email: 'maya.lin@skillgrow.edu',
      avatar_color: '#059669',
      track: 'Applied AI & Data Science',
      learning_style: 'Hands-on',
      weekly_goal_hours: 10,
      streak_days: 12,
      xp: 3840,
      interests: ['Machine Learning', 'Python', 'Data Visualization', 'AI'],
      goal_summary: 'Reach production readiness in Machine Learning and Statistics while sharpening algorithmic coding.',
      password_hash: demoPasswordHash,
      invite_code: 'MAYA-2026',
      is_demo: true,
      created_at: daysAgoIso(45, 9),
    },
    {
      id: 'alex-rivera',
      name: 'Alex Rivera',
      email: 'alex.rivera@skillgrow.edu',
      avatar_color: '#0284c7',
      track: 'Full-Stack & Cloud Engineering',
      learning_style: 'Project-based',
      weekly_goal_hours: 12,
      streak_days: 8,
      xp: 3120,
      interests: ['React & TypeScript', 'Cloud & DevOps', 'SQL', 'System Design'],
      goal_summary: 'Bridge frontend mastery with Cloud DevOps and relational query optimization for senior full-stack roles.',
      password_hash: demoPasswordHash,
      invite_code: 'ALEX-2026',
      is_demo: true,
      created_at: daysAgoIso(40, 10),
    },
    {
      id: 'priya-nair',
      name: 'Priya Nair',
      email: 'priya.nair@skillgrow.edu',
      avatar_color: '#d97706',
      track: 'Product Analytics & BI',
      learning_style: 'Visual',
      weekly_goal_hours: 8,
      streak_days: 15,
      xp: 4210,
      interests: ['SQL', 'Statistics', 'Data Visualization', 'Analytics'],
      goal_summary: 'Master A/B experimentation statistics and automated Python-to-BI storytelling pipelines.',
      password_hash: demoPasswordHash,
      invite_code: 'PRYA-2026',
      is_demo: true,
      created_at: daysAgoIso(50, 11),
    }
  );

  const nowIso = new Date().toISOString();
  store.friendships.push(
    { student_id: 'maya-lin', friend_id: 'alex-rivera', created_at: nowIso },
    { student_id: 'alex-rivera', friend_id: 'maya-lin', created_at: nowIso },
    { student_id: 'maya-lin', friend_id: 'priya-nair', created_at: nowIso },
    { student_id: 'priya-nair', friend_id: 'maya-lin', created_at: nowIso }
  );

  const studentSkillsMap: Record<string, Array<[string, number, number, number, number, number]>> = {
    'maya-lin': [
      ['py', 82, 90, 78, 70, 1],
      ['dsa', 54, 80, 50, 42, 3],
      ['ml', 61, 88, 55, 44, 0],
      ['sql', 74, 85, 72, 65, 2],
      ['stats', 58, 85, 53, 46, 1],
      ['react', 45, 65, 45, 43, 9],
      ['cloud', 38, 70, 35, 30, 6],
      ['dataviz', 76, 85, 71, 62, 2],
    ],
    'alex-rivera': [
      ['py', 62, 75, 60, 55, 4],
      ['dsa', 68, 85, 64, 58, 2],
      ['ml', 35, 60, 34, 30, 11],
      ['sql', 59, 85, 54, 46, 1],
      ['stats', 42, 65, 41, 39, 10],
      ['react', 86, 92, 82, 74, 0],
      ['cloud', 52, 85, 46, 38, 1],
      ['dataviz', 64, 75, 62, 57, 5],
    ],
    'priya-nair': [
      ['py', 56, 80, 51, 43, 1],
      ['dsa', 40, 60, 39, 36, 12],
      ['ml', 48, 70, 45, 38, 4],
      ['sql', 88, 95, 84, 77, 0],
      ['stats', 64, 90, 58, 49, 1],
      ['react', 34, 50, 34, 34, 15],
      ['cloud', 31, 55, 30, 28, 14],
      ['dataviz', 85, 92, 81, 72, 0],
    ],
  };

  for (const [studentId, list] of Object.entries(studentSkillsMap)) {
    for (const [skillId, mastery, target, prevWeek, prevMonth, daysAgo] of list) {
      store.studentSkills.push({
        student_id: studentId,
        skill_id: skillId,
        mastery,
        target_mastery: target,
        previous_week_mastery: prevWeek,
        previous_month_mastery: prevMonth,
        last_practiced_at: daysAgoIso(daysAgo),
      });
    }
  }

  const progressRows: Array<[string, string, 'completed' | 'in_progress', number, number, number]> = [
    ['maya-lin', 'res-py-1', 'completed', 100, 45, 5],
    ['maya-lin', 'res-py-3', 'completed', 100, 35, 18],
    ['maya-lin', 'res-ml-3', 'completed', 100, 35, 14],
    ['maya-lin', 'res-ml-1', 'in_progress', 65, 42, 0],
    ['maya-lin', 'res-stats-3', 'completed', 100, 25, 10],
    ['maya-lin', 'res-stats-1', 'in_progress', 40, 20, 1],
    ['maya-lin', 'res-sql-3', 'completed', 100, 30, 12],
    ['maya-lin', 'res-viz-1', 'completed', 100, 35, 4],

    ['alex-rivera', 'res-react-3', 'completed', 100, 35, 20],
    ['alex-rivera', 'res-react-1', 'completed', 100, 55, 6],
    ['alex-rivera', 'res-cloud-3', 'completed', 100, 40, 9],
    ['alex-rivera', 'res-cloud-1', 'in_progress', 55, 28, 1],
    ['alex-rivera', 'res-sql-3', 'completed', 100, 30, 14],
    ['alex-rivera', 'res-sql-1', 'in_progress', 30, 15, 2],

    ['priya-nair', 'res-sql-3', 'completed', 100, 30, 22],
    ['priya-nair', 'res-sql-1', 'completed', 100, 50, 7],
    ['priya-nair', 'res-viz-3', 'completed', 100, 25, 19],
    ['priya-nair', 'res-viz-1', 'completed', 100, 35, 5],
    ['priya-nair', 'res-stats-1', 'in_progress', 70, 35, 1],
    ['priya-nair', 'res-py-3', 'in_progress', 60, 22, 2],
  ];

  for (const [sid, rid, status, pct, mins, daysAgo] of progressRows) {
    store.studentProgress.push({
      student_id: sid,
      resource_id: rid,
      status,
      progress_pct: pct,
      time_spent_mins: mins,
      updated_at: daysAgoIso(daysAgo),
    });
  }

  const studentFocusSkills: Record<string, string[]> = {
    'maya-lin': ['ml', 'stats', 'py', 'dsa', 'dataviz', 'sql'],
    'alex-rivera': ['react', 'cloud', 'sql', 'dsa', 'py'],
    'priya-nair': ['sql', 'dataviz', 'stats', 'py', 'ml'],
  };
  const studentDailyPatterns: Record<string, number[]> = {
    'maya-lin': [65, 80, 45, 95, 75, 110, 0, 70, 85, 60, 50, 90, 105, 30, 60, 75, 40, 80, 0, 90, 55, 70, 65, 45, 85, 50, 0, 60, 45, 75, 55, 40, 60, 35, 50],
    'alex-rivera': [90, 60, 105, 0, 80, 95, 70, 85, 50, 110, 75, 60, 0, 85, 95, 70, 65, 80, 45, 0, 90, 75, 60, 85, 50, 70, 40, 65, 80, 55, 45, 70, 0, 60, 50],
    'priya-nair': [50, 65, 55, 70, 45, 80, 40, 60, 75, 50, 65, 55, 70, 0, 60, 50, 65, 45, 70, 55, 60, 45, 50, 65, 40, 55, 45, 60, 50, 35, 55, 45, 60, 40, 50],
  };

  for (const [studentId, pattern] of Object.entries(studentDailyPatterns)) {
    const focusList = studentFocusSkills[studentId];
    for (let d = 0; d < pattern.length; d++) {
      const mins = pattern[d];
      if (mins <= 0) continue;
      const skillId = focusList[d % focusList.length];
      store.studySessions.push({
        id: `sess-${studentId}-${d}`,
        student_id: studentId,
        skill_id: skillId,
        session_date: daysAgoDate(d),
        minutes: mins,
        xp_earned: Math.round(mins * 1.8),
        lessons_completed: mins >= 75 ? 1 : d % 4 === 0 ? 1 : 0,
        notes: `Focused practice session on ${skillId.toUpperCase()}`,
      });
    }
  }

  type SeedQuestion = [string, string, string, DifficultyLevel, boolean, number, string, string, string];
  type SeedTest = {
    id: string;
    studentId: string;
    title: string;
    category: string;
    daysAgo: number;
    durationMins: number;
    difficulty: DifficultyLevel;
    aiSummary: string;
    questions: SeedQuestion[];
  };

  const seedTests: SeedTest[] = [
    {
      id: 'test-maya-1',
      studentId: 'maya-lin',
      title: 'Foundations Diagnostic: Python & Stats',
      category: 'Diagnostic',
      daysAgo: 26,
      durationMins: 18,
      difficulty: 'Intermediate',
      aiSummary: 'Solid Python syntax fluency, with early friction on p-value interpretation and conditional probability.',
      questions: [
        ['py', 'Generators & Iterators', 'What is the primary memory advantage of a Python generator over a list comprehension?', 'Beginner', true, 42, 'Yields items lazily one at a time', 'Yields items lazily one at a time', 'Generators compute values on demand without materializing the full sequence in RAM.'],
        ['py', 'Dictionary Comprehensions', 'Which data structure offers O(1) average lookup for membership checks?', 'Beginner', true, 34, 'set', 'set', 'Hash-based sets support O(1) average-case membership lookup compared to O(n) for lists.'],
        ['stats', 'Hypothesis Testing', 'What does a p-value of 0.03 mean under a significance threshold alpha = 0.05?', 'Intermediate', false, 95, 'There is a 3% chance the null hypothesis is true', 'Assuming H0 is true, observing data this extreme has a 3% probability', 'A p-value conditions on H0 being true; it is not the posterior probability of H0.'],
        ['stats', 'Variance & Spread', 'If every value in a dataset is multiplied by 3, how does the standard deviation change?', 'Beginner', true, 51, 'Multiplied by 3', 'Multiplied by 3', 'Scaling a random variable by k scales its standard deviation by |k|.'],
        ['sql', 'Window Functions', 'Which SQL clause defines the partition without collapsing rows?', 'Intermediate', true, 63, 'OVER (PARTITION BY ...)', 'OVER (PARTITION BY ...)', 'Window functions preserve row granularity while computing group aggregates.'],
      ],
    },
    {
      id: 'test-maya-2',
      studentId: 'maya-lin',
      title: 'ML Evaluation & Data Structures Checkpoint',
      category: 'Skill Check',
      daysAgo: 12,
      durationMins: 22,
      difficulty: 'Intermediate',
      aiSummary: 'Strong improvement in Python and ML metrics, while Graph BFS/DFS complexity and regularization tradeoffs need targeted drills.',
      questions: [
        ['ml', 'Class Imbalance Metrics', 'Which metric is most informative for a 1% fraud-rate classifier?', 'Intermediate', true, 58, 'Precision-Recall AUC (PR-AUC)', 'Precision-Recall AUC (PR-AUC)', 'PR-AUC focuses on positive class predictions without being inflated by true negatives.'],
        ['ml', 'Regularization', 'What happens to model weights as L1 (Lasso) penalty lambda increases?', 'Intermediate', false, 88, 'Weights shrink uniformly without reaching zero', 'Many feature weights shrink to exact zero (sparsity)', 'L1 penalty induces sparse models by driving weak feature coefficients to zero.'],
        ['dsa', 'Graph Traversal', 'Which traversal guarantees shortest path in an unweighted graph?', 'Intermediate', true, 46, 'Breadth-First Search (BFS)', 'Breadth-First Search (BFS)', 'BFS explores vertices level by level, discovering shortest hop paths first.'],
        ['dsa', 'Dynamic Programming', 'What two properties make a problem suitable for Dynamic Programming?', 'Advanced', false, 112, 'Greedy choice and sorting', 'Optimal substructure and overlapping subproblems', 'DP caches solutions to overlapping subproblems that compose optimally.'],
        ['py', 'Data Pipelines', 'Why use functools.lru_cache on pure recursive functions?', 'Intermediate', true, 39, 'Memoizes repeated calls in O(1) lookup', 'Memoizes repeated calls in O(1) lookup', 'Caching avoids recomputing identical subproblem arguments.'],
        ['dataviz', 'Chart Selection', 'Which chart best compares distributions across 4 user segments?', 'Intermediate', true, 44, 'Box plot or violin plot', 'Box plot or violin plot', 'Box and violin plots preserve median, spread, and outliers simultaneously.'],
      ],
    },
    {
      id: 'test-maya-3',
      studentId: 'maya-lin',
      title: 'Weekly Adaptive Mastery Test #3',
      category: 'Adaptive Test',
      daysAgo: 3,
      durationMins: 19,
      difficulty: 'Intermediate',
      aiSummary: 'Accuracy climbed to 83% (+16 pts vs prior test). Ready for Applied ML Feature Engineering and Graph Lab exercises.',
      questions: [
        ['ml', 'Cross-Validation', 'Why fit scalers only on training folds inside K-Fold CV?', 'Intermediate', true, 49, 'To avoid leaking validation distribution into training', 'To avoid leaking validation distribution into training', 'Computing fold means on all data leaks target/test statistics into the model.'],
        ['ml', 'Bias-Variance Tradeoff', 'High training accuracy with low validation accuracy indicates:', 'Beginner', true, 31, 'High variance (overfitting)', 'High variance (overfitting)', 'The model memorizes training noise and fails to generalize.'],
        ['stats', 'A/B Testing', 'What is the primary risk of stopping an A/B test early when p < 0.05 appears?', 'Intermediate', true, 64, 'Inflated false positive rate due to peeking', 'Inflated false positive rate due to peeking', 'Repeated significance checks inflate Type I error unless sequential correction is used.'],
        ['dsa', 'Sliding Window', 'What is the time complexity of finding the longest substring without repeats using a sliding window?', 'Intermediate', true, 55, 'O(n)', 'O(n)', 'Each pointer moves across the string at most once, yielding linear time.'],
        ['dsa', 'DP Transitions', 'In 0/1 Knapsack, why iterate capacity backwards in a 1D DP array?', 'Advanced', false, 108, 'To sort item weights first', 'To avoid reusing the same item multiple times in one state', 'Reverse iteration ensures transitions read from the previous item row.'],
        ['sql', 'CTEs & Ranking', 'Which window function assigns identical ranks without gaps on ties?', 'Intermediate', true, 47, 'DENSE_RANK()', 'DENSE_RANK()', 'DENSE_RANK increments by 1 after ties, unlike RANK() which skips numbers.'],
      ],
    },
    {
      id: 'test-alex-1',
      studentId: 'alex-rivera',
      title: 'Full-Stack Architecture & React Assessment',
      category: 'Skill Check',
      daysAgo: 18,
      durationMins: 20,
      difficulty: 'Intermediate',
      aiSummary: 'Excellent React & TypeScript proficiency; SQL query plans and Docker multi-stage caching require focused review.',
      questions: [
        ['react', 'Hooks & Stale Closures', 'How do you safely update state based on previous state inside async callbacks?', 'Intermediate', true, 38, 'Pass an updater function setState(prev => ...)', 'Pass an updater function setState(prev => ...)', 'Functional updaters receive the latest queued state instead of a stale closure snapshot.'],
        ['react', 'TypeScript Unions', 'Why prefer discriminated unions over optional fields for async UI states?', 'Intermediate', true, 44, 'Makes impossible states unrepresentable at compile time', 'Makes impossible states unrepresentable at compile time', 'Discriminated unions narrow fields reliably via the status literal.'],
        ['sql', 'Indexing', 'When is a composite index (user_id, created_at) most effective?', 'Intermediate', false, 92, 'Only when querying created_at alone', 'When filtering by user_id and sorting/filtering by created_at', 'B-tree composite indexes follow the leftmost prefix rule.'],
        ['cloud', 'Containers', 'Why use multi-stage Docker builds for TypeScript apps?', 'Intermediate', true, 51, 'Excludes build tools and devDependencies from final image', 'Excludes build tools and devDependencies from final image', 'Multi-stage builds shrink production image surface area and pull times.'],
        ['cloud', 'CI/CD', 'What makes a deployment pipeline idempotent?', 'Advanced', false, 99, 'Running tests in parallel', 'Re-running produces the exact same environment state safely', 'Idempotency prevents duplicate side effects during retries.'],
      ],
    },
    {
      id: 'test-alex-2',
      studentId: 'alex-rivera',
      title: 'Cloud, SQL & System Reliability Sprint Test',
      category: 'Adaptive Test',
      daysAgo: 4,
      durationMins: 17,
      difficulty: 'Intermediate',
      aiSummary: '80% overall score with strong React and improved Cloud fundamentals. Focus next on composite SQL indexing.',
      questions: [
        ['cloud', 'Health Checks', 'What is the difference between a liveness probe and a readiness probe?', 'Intermediate', true, 47, 'Readiness gates traffic; liveness triggers container restart', 'Readiness gates traffic; liveness triggers container restart', 'Readiness removes unready pods from load balancing without killing startup.'],
        ['react', 'Rendering Performance', 'When does useMemo actually help performance?', 'Intermediate', true, 41, 'Expensive derivations or preserving referential equality for memoized children', 'Expensive derivations or preserving referential equality for memoized children', 'Trivial calculations cost less than memoization overhead.'],
        ['sql', 'Query Optimization', 'Which EXPLAIN node often signals a missing index on a large table filter?', 'Intermediate', false, 84, 'Index Only Scan', 'Seq Scan with high row filter discard', 'Sequential scans read the entire table when no selective index applies.'],
        ['dsa', 'Rate Limiter Design', 'Which data structure underpins a sliding-window log rate limiter?', 'Intermediate', true, 58, 'Sorted queue / deque of timestamps', 'Sorted queue / deque of timestamps', 'Expired timestamps are popped from the front in amortized O(1).'],
        ['py', 'API Clients', 'Why configure exponential backoff with jitter on retries?', 'Intermediate', true, 49, 'Prevents synchronized retry storms (thundering herd)', 'Prevents synchronized retry storms (thundering herd)', 'Jitter spreads retry spikes across time.'],
      ],
    },
    {
      id: 'test-priya-1',
      studentId: 'priya-nair',
      title: 'Analytics SQL & Experimentation Mastery Test',
      category: 'Adaptive Test',
      daysAgo: 5,
      durationMins: 16,
      difficulty: 'Intermediate',
      aiSummary: '80% score on SQL & BI storytelling; Bayesian priors and Python vectorization are top growth levers.',
      questions: [
        ['sql', 'Cohort Retention', 'What is the cleanest way to compute Day-7 retention in SQL?', 'Intermediate', true, 43, 'Join signup cohort date with activity date truncated to day and filter diff = 7', 'Join signup cohort date with activity date truncated to day and filter diff = 7', 'Cohort grouping by first_seen_date enables clean relative day offsets.'],
        ['dataviz', 'Metric Framing', 'Why pair conversion rate with sample size or confidence intervals?', 'Beginner', true, 32, 'Prevents overreacting to noisy low-volume segments', 'Prevents overreacting to noisy low-volume segments', 'Small denominators create volatile percentage swings.'],
        ['stats', 'Statistical Power', 'How does increasing minimum detectable effect (MDE) affect required sample size?', 'Intermediate', true, 59, 'Decreases required sample size', 'Decreases required sample size', 'Larger effects are easier to detect with fewer observations.'],
        ['stats', 'Bayesian Thinking', 'In Bayes theorem, what is the posterior proportional to?', 'Intermediate', false, 87, 'Prior divided by likelihood', 'Likelihood times prior', 'Posterior is proportional to Likelihood times Prior.'],
        ['py', 'Pandas Vectorization', 'Why prefer vectorized operations over DataFrame.iterrows()?', 'Intermediate', true, 46, 'Executes in C-level contiguous arrays orders of magnitude faster', 'Executes in C-level contiguous arrays orders of magnitude faster', 'iterrows boxes each row as a Series in Python loops.'],
      ],
    },
  ];

  for (const t of seedTests) {
    const total = t.questions.length;
    const correct = t.questions.filter((q) => q[4]).length;
    const scorePct = Math.round((correct / total) * 100);
    store.tests.push({
      id: t.id,
      student_id: t.studentId,
      title: t.title,
      category: t.category,
      taken_at: daysAgoIso(t.daysAgo, 17),
      duration_mins: t.durationMins,
      total_questions: total,
      correct_count: correct,
      score_pct: scorePct,
      difficulty: t.difficulty,
      ai_summary: t.aiSummary,
    });
    t.questions.forEach((q, idx) => {
      store.testQuestions.push({
        id: `${t.id}-q-${idx + 1}`,
        test_id: t.id,
        skill_id: q[0],
        topic: q[1],
        prompt: q[2],
        difficulty: q[3],
        is_correct: q[4],
        time_spent_sec: q[5],
        student_answer: q[6],
        correct_answer: q[7],
        explanation: q[8],
      });
    });
  }

  const bankQuestions: Array<[string, string, string, DifficultyLevel, string, string[], string, string]> = [
    ['qb-py-1', 'py', 'Python Foundations', 'Beginner', 'Which built-in Python function pairs elements from two iterables lazily into tuples?', ['enumerate()', 'zip()', 'map()', 'sorted()'], 'zip()', 'zip() returns an iterator of tuples pairing corresponding elements from each iterable.'],
    ['qb-py-2', 'py', 'Generators & Memory', 'Intermediate', 'What keyword turns a Python function into a lazy generator?', ['return', 'yield', 'async', 'lambda'], 'yield', 'A function containing yield produces a generator object that suspends and resumes state.'],
    ['qb-py-3', 'py', 'Concurrency', 'Advanced', 'Which Python module is best suited for I/O-bound concurrent HTTP requests on a single thread?', ['multiprocessing', 'asyncio', 'pickle', 'ctypes'], 'asyncio', 'asyncio interleaves non-blocking I/O coroutines efficiently on a single event loop.'],

    ['qb-dsa-1', 'dsa', 'Complexity Analysis', 'Beginner', 'What is the average-case lookup time complexity of a hash table?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 'O(1)', 'With a good hash function and load factor, bucket lookup runs in O(1) average time.'],
    ['qb-dsa-2', 'dsa', 'Graph Traversal', 'Intermediate', 'Which data structure does Breadth-First Search (BFS) rely on to track frontier nodes?', ['Min-Heap', 'Stack', 'Queue (FIFO)', 'Trie'], 'Queue (FIFO)', 'BFS uses a FIFO queue so nodes are visited in increasing order of distance from the source.'],
    ['qb-dsa-3', 'dsa', 'Dynamic Programming', 'Advanced', 'What differentiates memoization from tabulation in Dynamic Programming?', ['Memoization is top-down with recursion; tabulation is bottom-up iterative', 'Tabulation cannot solve graph problems', 'Memoization always uses O(1) space', 'Tabulation has worse asymptotic time'], 'Memoization is top-down with recursion; tabulation is bottom-up iterative', 'Both cache subproblem results, differing in top-down vs bottom-up evaluation order.'],

    ['qb-ml-1', 'ml', 'Overfitting & Generalization', 'Beginner', 'A model gets 99% accuracy on training data and 61% on validation data. What is happening?', ['Underfitting', 'Overfitting (High Variance)', 'Data standardization', 'Zero bias'], 'Overfitting (High Variance)', 'A large train-validation gap indicates the model memorized training noise.'],
    ['qb-ml-2', 'ml', 'Evaluation Metrics', 'Intermediate', 'For a medical screening test where missing a positive case is very costly, which metric should you prioritize?', ['Specificity only', 'Recall (Sensitivity)', 'R-squared', 'Silhouette score'], 'Recall (Sensitivity)', 'Recall measures TP / (TP + FN), penalizing false negatives directly.'],
    ['qb-ml-3', 'ml', 'Regularization & Trees', 'Advanced', 'Why does Random Forest reduce variance compared to a single deep Decision Tree?', ['It trains trees sequentially on residuals', 'It averages predictions across bootstrap samples with random feature subsets', 'It applies L1 pruning after training', 'It removes all nonlinear splits'], 'It averages predictions across bootstrap samples with random feature subsets', 'Bagging plus feature subsampling decorrelates trees, lowering ensemble variance.'],

    ['qb-sql-1', 'sql', 'Relational Joins', 'Beginner', 'Which join keeps all rows from the left table even when no matching row exists in the right table?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL JOIN'], 'LEFT JOIN', 'LEFT JOIN preserves every row from the left table and fills unmatched right columns with NULL.'],
    ['qb-sql-2', 'sql', 'Window Functions', 'Intermediate', 'Which SQL function computes a 7-day rolling average without collapsing rows?', ['GROUP BY date', 'AVG(val) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)', 'HAVING AVG(val)', 'DISTINCT ON (dt)'], 'AVG(val) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)', 'Window frames allow sliding aggregates across ordered rows while keeping row granularity.'],
    ['qb-sql-3', 'sql', 'Query Optimization', 'Advanced', 'Why can wrapping an indexed column in a function like WHERE YEAR(created_at) = 2026 disable an index?', ['SQL forbids functions in WHERE', 'The B-tree index stores raw column values, not transformed outputs', 'It triggers a Cartesian product', 'Functions lock the table'], 'The B-tree index stores raw column values, not transformed outputs', 'Non-sargable predicates prevent B-tree range seeks unless a functional index exists.'],

    ['qb-stats-1', 'stats', 'Central Tendency', 'Beginner', 'Which summary statistic is most resistant to extreme income outliers?', ['Mean', 'Median', 'Range', 'Variance'], 'Median', 'The median depends only on middle rank order and is robust to skewed extremes.'],
    ['qb-stats-2', 'stats', 'Experimentation', 'Intermediate', 'If you double the sample size in an A/B test (all else equal), what happens to the standard error?', ['Doubles', 'Decreases by a factor of sqrt(2)', 'Stays identical', 'Drops to zero'], 'Decreases by a factor of sqrt(2)', 'Standard error is sigma / sqrt(n), so doubling n divides SE by sqrt(2).'],
    ['qb-stats-3', 'stats', 'Bayesian Inference', 'Advanced', 'In Bayesian updating, what happens to the influence of the prior as sample size grows very large?', ['The prior dominates completely', 'The likelihood dominates and posterior converges toward the data', 'The posterior becomes uniform', 'Alpha equals beta'], 'The likelihood dominates and posterior converges toward the data', 'Accumulated evidence in the likelihood outweighs the initial prior distribution.'],

    ['qb-react-1', 'react', 'Component State', 'Beginner', 'Why must React list items have stable, unique `key` props instead of array indices when items reorder?', ['To style elements with CSS', 'So React reconciles identity and state accurately across reorders', 'Keys are required by HTML5', 'Indices cause TypeScript errors'], 'So React reconciles identity and state accurately across reorders', 'Stable keys let React match DOM nodes and component state to the right data item.'],
    ['qb-react-2', 'react', 'TypeScript Patterns', 'Intermediate', 'Which TypeScript feature ensures exhaustive handling of a union type in a switch statement?', ['any type', 'never check in default branch', 'optional chaining', 'enum casting'], 'never check in default branch', 'Assigning the unhandled discriminant to `never` causes a compile error if a case is missed.'],
    ['qb-react-3', 'react', 'Effects & Architecture', 'Advanced', 'What is the cleanest way to avoid race conditions when fetching data inside useEffect on rapid filter changes?', ['Increase setTimeout delay', 'Abort previous request with AbortController or ignore stale closure flag', 'Use var instead of const', 'Call fetch twice'], 'Abort previous request with AbortController or ignore stale closure flag', 'Cleanup aborts or ignores out-of-order responses from superseded renders.'],

    ['qb-cloud-1', 'cloud', 'Cloud Fundamentals', 'Beginner', 'What principle dictates granting a service only the minimum permissions required for its task?', ['High availability', 'Least privilege', 'Horizontal scaling', 'Eventual consistency'], 'Least privilege', 'Principle of least privilege limits blast radius if credentials are compromised.'],
    ['qb-cloud-2', 'cloud', 'Docker & Containers', 'Intermediate', 'Why place `COPY package*.json` and `npm ci` before `COPY . .` in a Dockerfile?', ['Required by Docker syntax', 'Preserves dependency layer cache when only app source code changes', 'Reduces CPU cores used', 'Compresses JSON automatically'], 'Preserves dependency layer cache when only app source code changes', 'Docker reuses cached layers until an instruction or its copied files change.'],
    ['qb-cloud-3', 'cloud', 'Reliability & Rollouts', 'Advanced', 'What is a canary deployment?', ['Deleting old databases before deploy', 'Routing a small fraction of live traffic to the new version before full rollout', 'Running unit tests on production', 'Scaling to zero overnight'], 'Routing a small fraction of live traffic to the new version before full rollout', 'Canary releases validate real telemetry on limited traffic to contain blast radius.'],

    ['qb-viz-1', 'dataviz', 'Visual Encoding', 'Beginner', 'Which visual encoding allows the most accurate quantitative comparison by human perception?', ['Color hue', 'Area of circles', 'Position along a common aligned scale', 'Angle in a pie chart'], 'Position along a common aligned scale', 'Cleveland & McGill perceptual hierarchy ranks aligned position highest for precision.'],
    ['qb-viz-2', 'dataviz', 'Analytics Design', 'Intermediate', 'When tracking weekly signup-to-paid conversion over 6 months, which view reveals behavioral shifts best?', ['Single overall average KPI card', 'Cohort retention / conversion matrix by signup week', '3D pie chart', 'Word cloud'], 'Cohort retention / conversion matrix by signup week', 'Cohort views isolate time-window effects from blended cumulative averages.'],
    ['qb-viz-3', 'dataviz', 'Metric Pitfalls', 'Advanced', 'What is Simpsons Paradox in product analytics?', ['A trend appearing in aggregated data reverses when segmented by a confounding group', 'Missing axis labels on a bar chart', 'Logarithmic scaling on zero values', 'Overlapping tooltip z-index'], 'A trend appearing in aggregated data reverses when segmented by a confounding group', 'Unequal segment mix weights can flip overall averages compared to subgroup trends.'],
  ];

  for (const q of bankQuestions) {
    store.questionBank.push({
      id: q[0],
      skill_id: q[1],
      topic: q[2],
      difficulty: q[3],
      prompt: q[4],
      options: q[5],
      correct_answer: q[6],
      explanation: q[7],
    });
  }

  saveStore();
}
