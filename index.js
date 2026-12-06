// Auto-generated Vercel Serverless Function bundle from server/index.ts

// server/index.ts
import fs2 from "node:fs";
import path2 from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";

// server/store.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
function emptyStore() {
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
    friendships: []
  };
}
function resolveStorePath() {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "skillgrow-store.json");
  }
  const localDir = path.resolve(process.cwd(), "data");
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    return path.join(localDir, "skillgrow-store.json");
  } catch {
    return path.join(os.tmpdir(), "skillgrow-store.json");
  }
}
var storePath = resolveStorePath();
function loadInitialStore() {
  try {
    if (fs.existsSync(storePath)) {
      const raw = fs.readFileSync(storePath, "utf8");
      const parsed = JSON.parse(raw);
      return {
        ...emptyStore(),
        ...parsed
      };
    }
  } catch {
  }
  return emptyStore();
}
var store = loadInitialStore();
function saveStore() {
  try {
    const dir = path.dirname(storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(storePath, JSON.stringify(store), "utf8");
  } catch {
  }
}
function initSchema() {
}

// server/auth.ts
import crypto from "node:crypto";
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}
function generateInviteCode(name) {
  const prefix = name.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 4) || "SKGR";
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${rand}`;
}
function createAuthSession(studentId) {
  const token = crypto.randomBytes(32).toString("hex");
  const now = /* @__PURE__ */ new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1e3);
  store.authSessions.push({
    token,
    student_id: studentId,
    created_at: now.toISOString(),
    expires_at: expires.toISOString()
  });
  saveStore();
  return token;
}
function getStudentIdFromToken(token) {
  if (!token) return null;
  const idx = store.authSessions.findIndex((s) => s.token === token);
  if (idx === -1) return null;
  const session = store.authSessions[idx];
  if (new Date(session.expires_at).getTime() < Date.now()) {
    store.authSessions.splice(idx, 1);
    saveStore();
    return null;
  }
  return session.student_id;
}
function deleteAuthSession(token) {
  const before = store.authSessions.length;
  store.authSessions = store.authSessions.filter((s) => s.token !== token);
  if (store.authSessions.length !== before) {
    saveStore();
  }
}
function extractBearerToken(req) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  return auth.slice(7).trim() || null;
}

// server/seed.ts
function daysAgoIso(daysAgo, hour = 18) {
  const d = /* @__PURE__ */ new Date();
  d.setHours(hour, 15, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}
function daysAgoDate(daysAgo) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function seedIfEmpty() {
  if (store.students.length > 0) return;
  store.skills.push(
    { id: "py", name: "Python Programming", category: "Programming", description: "Core Python syntax, idioms, async patterns, and clean modular code." },
    { id: "dsa", name: "Data Structures & Algorithms", category: "Computer Science", description: "Trees, graphs, dynamic programming, and time-space complexity analysis." },
    { id: "ml", name: "Machine Learning", category: "AI & Data", description: "Supervised/unsupervised learning, feature engineering, evaluation, and regularization." },
    { id: "sql", name: "SQL & Relational Modeling", category: "Data Engineering", description: "Joins, window functions, CTEs, query optimization, and schema design." },
    { id: "stats", name: "Statistics & Probability", category: "AI & Data", description: "Distributions, hypothesis testing, Bayes theorem, and confidence intervals." },
    { id: "react", name: "React & TypeScript", category: "Web Engineering", description: "Component architecture, hooks, type safety, and state management." },
    { id: "cloud", name: "Cloud & DevOps", category: "Infrastructure", description: "Containers, CI/CD pipelines, IAM, observability, and serverless architecture." },
    { id: "dataviz", name: "Data Visualization & BI", category: "Analytics", description: "Visual encoding, executive dashboards, cohort charts, and storytelling." }
  );
  const rawResources = [
    ["res-py-1", "Pythonic Data Pipelines & Generators Lab", "SkillGrow Labs", "Interactive Lab", "Intermediate", 45, "py", ["Python", "Data Engineering", "Automation"], [], "Build memory-efficient streaming data pipelines using generators, comprehensions, and typing."],
    ["res-py-2", "Async Python & API Integration Patterns", "DeepCode Academy", "Video", "Advanced", 55, "py", ["Python", "APIs", "Backend"], ["py"], "Master asyncio task groups, rate-limiting retries, and structured HTTP clients."],
    ["res-py-3", "Python Foundations: Clean Functions & Testing", "SkillGrow Core", "Practice Set", "Beginner", 35, "py", ["Python", "Testing"], [], "Solidify foundational control flow, dicts, list slicing, and pytest assertions."],
    ["res-dsa-1", "Graph Traversal & Shortest Path Visual Lab", "AlgoForge", "Interactive Lab", "Intermediate", 60, "dsa", ["Algorithms", "Computer Science", "Problem Solving"], ["py"], "Interactive BFS, DFS, and Dijkstra visualizer with step-by-step edge relaxation drills."],
    ["res-dsa-2", "Dynamic Programming State Transitions Guide", "CS Blueprint", "Article", "Advanced", 40, "dsa", ["Algorithms", "Optimization"], ["dsa"], "Turn recursive brute-force solutions into memoized and bottom-up DP tables."],
    ["res-dsa-3", "Big-O, Hash Maps & Two-Pointer Drills", "SkillGrow Core", "Practice Set", "Beginner", 35, "dsa", ["Algorithms", "Python", "Interviews"], [], "Build speed on hash lookups, sliding windows, and time complexity estimation."],
    ["res-ml-1", "Feature Engineering & Cross-Validation Workshop", "AI Studio", "Interactive Lab", "Intermediate", 65, "ml", ["Machine Learning", "Python", "AI"], ["py", "stats"], "Prevent data leakage, tune hyperparameters, and compare precision-recall tradeoffs."],
    ["res-ml-2", "Gradient Boosting & Model Interpretability Project", "SkillGrow Projects", "Project", "Advanced", 90, "ml", ["Machine Learning", "AI", "Data Visualization"], ["ml", "stats"], "Train an XGBoost churn predictor and explain predictions using SHAP feature attributions."],
    ["res-ml-3", "Intuitive Linear & Logistic Regression Visualized", "StatCraft", "Video", "Beginner", 35, "ml", ["Machine Learning", "Statistics"], [], "Understand loss landscapes, gradient descent, and decision boundaries visually."],
    ["res-sql-1", "Window Functions & Analytical SQL Mastery", "DataQuery Pro", "Interactive Lab", "Intermediate", 50, "sql", ["SQL", "Analytics", "Data Engineering"], [], "Solve retention cohorts, running totals, and top-N-per-group problems using OVER()."],
    ["res-sql-2", "Indexing, Query Plans & Postgres Tuning", "ScaleDB", "Article", "Advanced", 45, "sql", ["SQL", "System Design", "Backend"], ["sql"], "Read EXPLAIN ANALYZE trees, eliminate sequential scans, and design composite indexes."],
    ["res-sql-3", "Relational Modeling & Multi-Table Joins", "SkillGrow Core", "Practice Set", "Beginner", 30, "sql", ["SQL", "Databases"], [], "Practice INNER, LEFT, and anti-joins across normalized e-commerce schemas."],
    ["res-stats-1", "Hypothesis Testing & A/B Experimentation Lab", "StatCraft", "Interactive Lab", "Intermediate", 50, "stats", ["Statistics", "Analytics", "Product"], [], "Calculate statistical power, p-values, confidence intervals, and avoid peeking traps."],
    ["res-stats-2", "Bayesian Inference for Real-World Decisions", "AI Studio", "Video", "Advanced", 55, "stats", ["Statistics", "Machine Learning", "AI"], ["stats"], "Update priors with observed evidence and model posterior uncertainty cleanly."],
    ["res-stats-3", "Probability Distributions & Variance Foundations", "SkillGrow Core", "Article", "Beginner", 25, "stats", ["Statistics", "Math"], [], "Intuitive visual guide to normal, binomial, and Poisson distributions."],
    ["res-react-1", "Type-Safe React Hooks & Custom State Patterns", "Frontend Craft", "Interactive Lab", "Intermediate", 55, "react", ["React & TypeScript", "Frontend", "Web"], [], "Build reusable generic hooks, discriminated union props, and optimistic UI updates."],
    ["res-react-2", "Full-Stack Dashboard Architecture Project", "SkillGrow Projects", "Project", "Advanced", 95, "react", ["React & TypeScript", "SQL", "System Design"], ["react"], "Architect an API-backed analytics web app with clean separation and error boundaries."],
    ["res-react-3", "Modern React Component Composition Essentials", "Frontend Craft", "Video", "Beginner", 35, "react", ["React & TypeScript", "UI/UX"], [], "Learn props, state lifting, effects, and clean component boundaries."],
    ["res-cloud-1", "Docker Containers & Multi-Stage Builds Lab", "CloudNative Lab", "Interactive Lab", "Intermediate", 50, "cloud", ["Cloud & DevOps", "Backend", "System Design"], [], "Containerize Node/Python services with lean images, health checks, and compose networks."],
    ["res-cloud-2", "CI/CD Pipelines & Zero-Downtime Deployments", "InfraGuide", "Project", "Advanced", 75, "cloud", ["Cloud & DevOps", "Automation"], ["cloud"], "Automate lint, test, build, and staged rollout workflows with rollback safety."],
    ["res-cloud-3", "Cloud Architecture Fundamentals: Compute & IAM", "CloudNative Lab", "Video", "Beginner", 40, "cloud", ["Cloud & DevOps", "Architecture"], [], "Map VPCs, least-privilege roles, object storage, and managed databases."],
    ["res-viz-1", "Executive Metric Design & Cohort Storytelling", "VizLab", "Article", "Intermediate", 35, "dataviz", ["Data Visualization", "Analytics", "Product"], ["sql"], "Choose the right chart encodings, reduce cognitive clutter, and highlight actionability."],
    ["res-viz-2", "Interactive KPI & Funnel Analytics Project", "SkillGrow Projects", "Project", "Intermediate", 70, "dataviz", ["Data Visualization", "SQL", "Python"], ["dataviz"], "Transform raw event logs into an executive retention and conversion report."],
    ["res-viz-3", "Visual Hierarchy & Color Accessibility Basics", "VizLab", "Video", "Beginner", 25, "dataviz", ["Data Visualization", "UI/UX"], [], "Design high-contrast, colorblind-safe charts and scannable KPI summaries."]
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
      summary: r[9]
    });
  }
  const demoPasswordHash = hashPassword("skillgrow123");
  store.students.push(
    {
      id: "maya-lin",
      name: "Maya Lin",
      email: "maya.lin@skillgrow.edu",
      avatar_color: "#059669",
      track: "Applied AI & Data Science",
      learning_style: "Hands-on",
      weekly_goal_hours: 10,
      streak_days: 12,
      xp: 3840,
      interests: ["Machine Learning", "Python", "Data Visualization", "AI"],
      goal_summary: "Reach production readiness in Machine Learning and Statistics while sharpening algorithmic coding.",
      password_hash: demoPasswordHash,
      invite_code: "MAYA-2026",
      is_demo: true,
      created_at: daysAgoIso(45, 9)
    },
    {
      id: "alex-rivera",
      name: "Alex Rivera",
      email: "alex.rivera@skillgrow.edu",
      avatar_color: "#0284c7",
      track: "Full-Stack & Cloud Engineering",
      learning_style: "Project-based",
      weekly_goal_hours: 12,
      streak_days: 8,
      xp: 3120,
      interests: ["React & TypeScript", "Cloud & DevOps", "SQL", "System Design"],
      goal_summary: "Bridge frontend mastery with Cloud DevOps and relational query optimization for senior full-stack roles.",
      password_hash: demoPasswordHash,
      invite_code: "ALEX-2026",
      is_demo: true,
      created_at: daysAgoIso(40, 10)
    },
    {
      id: "priya-nair",
      name: "Priya Nair",
      email: "priya.nair@skillgrow.edu",
      avatar_color: "#d97706",
      track: "Product Analytics & BI",
      learning_style: "Visual",
      weekly_goal_hours: 8,
      streak_days: 15,
      xp: 4210,
      interests: ["SQL", "Statistics", "Data Visualization", "Analytics"],
      goal_summary: "Master A/B experimentation statistics and automated Python-to-BI storytelling pipelines.",
      password_hash: demoPasswordHash,
      invite_code: "PRYA-2026",
      is_demo: true,
      created_at: daysAgoIso(50, 11)
    }
  );
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  store.friendships.push(
    { student_id: "maya-lin", friend_id: "alex-rivera", created_at: nowIso },
    { student_id: "alex-rivera", friend_id: "maya-lin", created_at: nowIso },
    { student_id: "maya-lin", friend_id: "priya-nair", created_at: nowIso },
    { student_id: "priya-nair", friend_id: "maya-lin", created_at: nowIso }
  );
  const studentSkillsMap = {
    "maya-lin": [
      ["py", 82, 90, 78, 70, 1],
      ["dsa", 54, 80, 50, 42, 3],
      ["ml", 61, 88, 55, 44, 0],
      ["sql", 74, 85, 72, 65, 2],
      ["stats", 58, 85, 53, 46, 1],
      ["react", 45, 65, 45, 43, 9],
      ["cloud", 38, 70, 35, 30, 6],
      ["dataviz", 76, 85, 71, 62, 2]
    ],
    "alex-rivera": [
      ["py", 62, 75, 60, 55, 4],
      ["dsa", 68, 85, 64, 58, 2],
      ["ml", 35, 60, 34, 30, 11],
      ["sql", 59, 85, 54, 46, 1],
      ["stats", 42, 65, 41, 39, 10],
      ["react", 86, 92, 82, 74, 0],
      ["cloud", 52, 85, 46, 38, 1],
      ["dataviz", 64, 75, 62, 57, 5]
    ],
    "priya-nair": [
      ["py", 56, 80, 51, 43, 1],
      ["dsa", 40, 60, 39, 36, 12],
      ["ml", 48, 70, 45, 38, 4],
      ["sql", 88, 95, 84, 77, 0],
      ["stats", 64, 90, 58, 49, 1],
      ["react", 34, 50, 34, 34, 15],
      ["cloud", 31, 55, 30, 28, 14],
      ["dataviz", 85, 92, 81, 72, 0]
    ]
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
        last_practiced_at: daysAgoIso(daysAgo)
      });
    }
  }
  const progressRows = [
    ["maya-lin", "res-py-1", "completed", 100, 45, 5],
    ["maya-lin", "res-py-3", "completed", 100, 35, 18],
    ["maya-lin", "res-ml-3", "completed", 100, 35, 14],
    ["maya-lin", "res-ml-1", "in_progress", 65, 42, 0],
    ["maya-lin", "res-stats-3", "completed", 100, 25, 10],
    ["maya-lin", "res-stats-1", "in_progress", 40, 20, 1],
    ["maya-lin", "res-sql-3", "completed", 100, 30, 12],
    ["maya-lin", "res-viz-1", "completed", 100, 35, 4],
    ["alex-rivera", "res-react-3", "completed", 100, 35, 20],
    ["alex-rivera", "res-react-1", "completed", 100, 55, 6],
    ["alex-rivera", "res-cloud-3", "completed", 100, 40, 9],
    ["alex-rivera", "res-cloud-1", "in_progress", 55, 28, 1],
    ["alex-rivera", "res-sql-3", "completed", 100, 30, 14],
    ["alex-rivera", "res-sql-1", "in_progress", 30, 15, 2],
    ["priya-nair", "res-sql-3", "completed", 100, 30, 22],
    ["priya-nair", "res-sql-1", "completed", 100, 50, 7],
    ["priya-nair", "res-viz-3", "completed", 100, 25, 19],
    ["priya-nair", "res-viz-1", "completed", 100, 35, 5],
    ["priya-nair", "res-stats-1", "in_progress", 70, 35, 1],
    ["priya-nair", "res-py-3", "in_progress", 60, 22, 2]
  ];
  for (const [sid, rid, status, pct, mins, daysAgo] of progressRows) {
    store.studentProgress.push({
      student_id: sid,
      resource_id: rid,
      status,
      progress_pct: pct,
      time_spent_mins: mins,
      updated_at: daysAgoIso(daysAgo)
    });
  }
  const studentFocusSkills = {
    "maya-lin": ["ml", "stats", "py", "dsa", "dataviz", "sql"],
    "alex-rivera": ["react", "cloud", "sql", "dsa", "py"],
    "priya-nair": ["sql", "dataviz", "stats", "py", "ml"]
  };
  const studentDailyPatterns = {
    "maya-lin": [65, 80, 45, 95, 75, 110, 0, 70, 85, 60, 50, 90, 105, 30, 60, 75, 40, 80, 0, 90, 55, 70, 65, 45, 85, 50, 0, 60, 45, 75, 55, 40, 60, 35, 50],
    "alex-rivera": [90, 60, 105, 0, 80, 95, 70, 85, 50, 110, 75, 60, 0, 85, 95, 70, 65, 80, 45, 0, 90, 75, 60, 85, 50, 70, 40, 65, 80, 55, 45, 70, 0, 60, 50],
    "priya-nair": [50, 65, 55, 70, 45, 80, 40, 60, 75, 50, 65, 55, 70, 0, 60, 50, 65, 45, 70, 55, 60, 45, 50, 65, 40, 55, 45, 60, 50, 35, 55, 45, 60, 40, 50]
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
        notes: `Focused practice session on ${skillId.toUpperCase()}`
      });
    }
  }
  const seedTests = [
    {
      id: "test-maya-1",
      studentId: "maya-lin",
      title: "Foundations Diagnostic: Python & Stats",
      category: "Diagnostic",
      daysAgo: 26,
      durationMins: 18,
      difficulty: "Intermediate",
      aiSummary: "Solid Python syntax fluency, with early friction on p-value interpretation and conditional probability.",
      questions: [
        ["py", "Generators & Iterators", "What is the primary memory advantage of a Python generator over a list comprehension?", "Beginner", true, 42, "Yields items lazily one at a time", "Yields items lazily one at a time", "Generators compute values on demand without materializing the full sequence in RAM."],
        ["py", "Dictionary Comprehensions", "Which data structure offers O(1) average lookup for membership checks?", "Beginner", true, 34, "set", "set", "Hash-based sets support O(1) average-case membership lookup compared to O(n) for lists."],
        ["stats", "Hypothesis Testing", "What does a p-value of 0.03 mean under a significance threshold alpha = 0.05?", "Intermediate", false, 95, "There is a 3% chance the null hypothesis is true", "Assuming H0 is true, observing data this extreme has a 3% probability", "A p-value conditions on H0 being true; it is not the posterior probability of H0."],
        ["stats", "Variance & Spread", "If every value in a dataset is multiplied by 3, how does the standard deviation change?", "Beginner", true, 51, "Multiplied by 3", "Multiplied by 3", "Scaling a random variable by k scales its standard deviation by |k|."],
        ["sql", "Window Functions", "Which SQL clause defines the partition without collapsing rows?", "Intermediate", true, 63, "OVER (PARTITION BY ...)", "OVER (PARTITION BY ...)", "Window functions preserve row granularity while computing group aggregates."]
      ]
    },
    {
      id: "test-maya-2",
      studentId: "maya-lin",
      title: "ML Evaluation & Data Structures Checkpoint",
      category: "Skill Check",
      daysAgo: 12,
      durationMins: 22,
      difficulty: "Intermediate",
      aiSummary: "Strong improvement in Python and ML metrics, while Graph BFS/DFS complexity and regularization tradeoffs need targeted drills.",
      questions: [
        ["ml", "Class Imbalance Metrics", "Which metric is most informative for a 1% fraud-rate classifier?", "Intermediate", true, 58, "Precision-Recall AUC (PR-AUC)", "Precision-Recall AUC (PR-AUC)", "PR-AUC focuses on positive class predictions without being inflated by true negatives."],
        ["ml", "Regularization", "What happens to model weights as L1 (Lasso) penalty lambda increases?", "Intermediate", false, 88, "Weights shrink uniformly without reaching zero", "Many feature weights shrink to exact zero (sparsity)", "L1 penalty induces sparse models by driving weak feature coefficients to zero."],
        ["dsa", "Graph Traversal", "Which traversal guarantees shortest path in an unweighted graph?", "Intermediate", true, 46, "Breadth-First Search (BFS)", "Breadth-First Search (BFS)", "BFS explores vertices level by level, discovering shortest hop paths first."],
        ["dsa", "Dynamic Programming", "What two properties make a problem suitable for Dynamic Programming?", "Advanced", false, 112, "Greedy choice and sorting", "Optimal substructure and overlapping subproblems", "DP caches solutions to overlapping subproblems that compose optimally."],
        ["py", "Data Pipelines", "Why use functools.lru_cache on pure recursive functions?", "Intermediate", true, 39, "Memoizes repeated calls in O(1) lookup", "Memoizes repeated calls in O(1) lookup", "Caching avoids recomputing identical subproblem arguments."],
        ["dataviz", "Chart Selection", "Which chart best compares distributions across 4 user segments?", "Intermediate", true, 44, "Box plot or violin plot", "Box plot or violin plot", "Box and violin plots preserve median, spread, and outliers simultaneously."]
      ]
    },
    {
      id: "test-maya-3",
      studentId: "maya-lin",
      title: "Weekly Adaptive Mastery Test #3",
      category: "Adaptive Test",
      daysAgo: 3,
      durationMins: 19,
      difficulty: "Intermediate",
      aiSummary: "Accuracy climbed to 83% (+16 pts vs prior test). Ready for Applied ML Feature Engineering and Graph Lab exercises.",
      questions: [
        ["ml", "Cross-Validation", "Why fit scalers only on training folds inside K-Fold CV?", "Intermediate", true, 49, "To avoid leaking validation distribution into training", "To avoid leaking validation distribution into training", "Computing fold means on all data leaks target/test statistics into the model."],
        ["ml", "Bias-Variance Tradeoff", "High training accuracy with low validation accuracy indicates:", "Beginner", true, 31, "High variance (overfitting)", "High variance (overfitting)", "The model memorizes training noise and fails to generalize."],
        ["stats", "A/B Testing", "What is the primary risk of stopping an A/B test early when p < 0.05 appears?", "Intermediate", true, 64, "Inflated false positive rate due to peeking", "Inflated false positive rate due to peeking", "Repeated significance checks inflate Type I error unless sequential correction is used."],
        ["dsa", "Sliding Window", "What is the time complexity of finding the longest substring without repeats using a sliding window?", "Intermediate", true, 55, "O(n)", "O(n)", "Each pointer moves across the string at most once, yielding linear time."],
        ["dsa", "DP Transitions", "In 0/1 Knapsack, why iterate capacity backwards in a 1D DP array?", "Advanced", false, 108, "To sort item weights first", "To avoid reusing the same item multiple times in one state", "Reverse iteration ensures transitions read from the previous item row."],
        ["sql", "CTEs & Ranking", "Which window function assigns identical ranks without gaps on ties?", "Intermediate", true, 47, "DENSE_RANK()", "DENSE_RANK()", "DENSE_RANK increments by 1 after ties, unlike RANK() which skips numbers."]
      ]
    },
    {
      id: "test-alex-1",
      studentId: "alex-rivera",
      title: "Full-Stack Architecture & React Assessment",
      category: "Skill Check",
      daysAgo: 18,
      durationMins: 20,
      difficulty: "Intermediate",
      aiSummary: "Excellent React & TypeScript proficiency; SQL query plans and Docker multi-stage caching require focused review.",
      questions: [
        ["react", "Hooks & Stale Closures", "How do you safely update state based on previous state inside async callbacks?", "Intermediate", true, 38, "Pass an updater function setState(prev => ...)", "Pass an updater function setState(prev => ...)", "Functional updaters receive the latest queued state instead of a stale closure snapshot."],
        ["react", "TypeScript Unions", "Why prefer discriminated unions over optional fields for async UI states?", "Intermediate", true, 44, "Makes impossible states unrepresentable at compile time", "Makes impossible states unrepresentable at compile time", "Discriminated unions narrow fields reliably via the status literal."],
        ["sql", "Indexing", "When is a composite index (user_id, created_at) most effective?", "Intermediate", false, 92, "Only when querying created_at alone", "When filtering by user_id and sorting/filtering by created_at", "B-tree composite indexes follow the leftmost prefix rule."],
        ["cloud", "Containers", "Why use multi-stage Docker builds for TypeScript apps?", "Intermediate", true, 51, "Excludes build tools and devDependencies from final image", "Excludes build tools and devDependencies from final image", "Multi-stage builds shrink production image surface area and pull times."],
        ["cloud", "CI/CD", "What makes a deployment pipeline idempotent?", "Advanced", false, 99, "Running tests in parallel", "Re-running produces the exact same environment state safely", "Idempotency prevents duplicate side effects during retries."]
      ]
    },
    {
      id: "test-alex-2",
      studentId: "alex-rivera",
      title: "Cloud, SQL & System Reliability Sprint Test",
      category: "Adaptive Test",
      daysAgo: 4,
      durationMins: 17,
      difficulty: "Intermediate",
      aiSummary: "80% overall score with strong React and improved Cloud fundamentals. Focus next on composite SQL indexing.",
      questions: [
        ["cloud", "Health Checks", "What is the difference between a liveness probe and a readiness probe?", "Intermediate", true, 47, "Readiness gates traffic; liveness triggers container restart", "Readiness gates traffic; liveness triggers container restart", "Readiness removes unready pods from load balancing without killing startup."],
        ["react", "Rendering Performance", "When does useMemo actually help performance?", "Intermediate", true, 41, "Expensive derivations or preserving referential equality for memoized children", "Expensive derivations or preserving referential equality for memoized children", "Trivial calculations cost less than memoization overhead."],
        ["sql", "Query Optimization", "Which EXPLAIN node often signals a missing index on a large table filter?", "Intermediate", false, 84, "Index Only Scan", "Seq Scan with high row filter discard", "Sequential scans read the entire table when no selective index applies."],
        ["dsa", "Rate Limiter Design", "Which data structure underpins a sliding-window log rate limiter?", "Intermediate", true, 58, "Sorted queue / deque of timestamps", "Sorted queue / deque of timestamps", "Expired timestamps are popped from the front in amortized O(1)."],
        ["py", "API Clients", "Why configure exponential backoff with jitter on retries?", "Intermediate", true, 49, "Prevents synchronized retry storms (thundering herd)", "Prevents synchronized retry storms (thundering herd)", "Jitter spreads retry spikes across time."]
      ]
    },
    {
      id: "test-priya-1",
      studentId: "priya-nair",
      title: "Analytics SQL & Experimentation Mastery Test",
      category: "Adaptive Test",
      daysAgo: 5,
      durationMins: 16,
      difficulty: "Intermediate",
      aiSummary: "80% score on SQL & BI storytelling; Bayesian priors and Python vectorization are top growth levers.",
      questions: [
        ["sql", "Cohort Retention", "What is the cleanest way to compute Day-7 retention in SQL?", "Intermediate", true, 43, "Join signup cohort date with activity date truncated to day and filter diff = 7", "Join signup cohort date with activity date truncated to day and filter diff = 7", "Cohort grouping by first_seen_date enables clean relative day offsets."],
        ["dataviz", "Metric Framing", "Why pair conversion rate with sample size or confidence intervals?", "Beginner", true, 32, "Prevents overreacting to noisy low-volume segments", "Prevents overreacting to noisy low-volume segments", "Small denominators create volatile percentage swings."],
        ["stats", "Statistical Power", "How does increasing minimum detectable effect (MDE) affect required sample size?", "Intermediate", true, 59, "Decreases required sample size", "Decreases required sample size", "Larger effects are easier to detect with fewer observations."],
        ["stats", "Bayesian Thinking", "In Bayes theorem, what is the posterior proportional to?", "Intermediate", false, 87, "Prior divided by likelihood", "Likelihood times prior", "Posterior is proportional to Likelihood times Prior."],
        ["py", "Pandas Vectorization", "Why prefer vectorized operations over DataFrame.iterrows()?", "Intermediate", true, 46, "Executes in C-level contiguous arrays orders of magnitude faster", "Executes in C-level contiguous arrays orders of magnitude faster", "iterrows boxes each row as a Series in Python loops."]
      ]
    }
  ];
  for (const t of seedTests) {
    const total = t.questions.length;
    const correct = t.questions.filter((q) => q[4]).length;
    const scorePct = Math.round(correct / total * 100);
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
      ai_summary: t.aiSummary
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
        explanation: q[8]
      });
    });
  }
  const bankQuestions = [
    ["qb-py-1", "py", "Python Foundations", "Beginner", "Which built-in Python function pairs elements from two iterables lazily into tuples?", ["enumerate()", "zip()", "map()", "sorted()"], "zip()", "zip() returns an iterator of tuples pairing corresponding elements from each iterable."],
    ["qb-py-2", "py", "Generators & Memory", "Intermediate", "What keyword turns a Python function into a lazy generator?", ["return", "yield", "async", "lambda"], "yield", "A function containing yield produces a generator object that suspends and resumes state."],
    ["qb-py-3", "py", "Concurrency", "Advanced", "Which Python module is best suited for I/O-bound concurrent HTTP requests on a single thread?", ["multiprocessing", "asyncio", "pickle", "ctypes"], "asyncio", "asyncio interleaves non-blocking I/O coroutines efficiently on a single event loop."],
    ["qb-dsa-1", "dsa", "Complexity Analysis", "Beginner", "What is the average-case lookup time complexity of a hash table?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], "O(1)", "With a good hash function and load factor, bucket lookup runs in O(1) average time."],
    ["qb-dsa-2", "dsa", "Graph Traversal", "Intermediate", "Which data structure does Breadth-First Search (BFS) rely on to track frontier nodes?", ["Min-Heap", "Stack", "Queue (FIFO)", "Trie"], "Queue (FIFO)", "BFS uses a FIFO queue so nodes are visited in increasing order of distance from the source."],
    ["qb-dsa-3", "dsa", "Dynamic Programming", "Advanced", "What differentiates memoization from tabulation in Dynamic Programming?", ["Memoization is top-down with recursion; tabulation is bottom-up iterative", "Tabulation cannot solve graph problems", "Memoization always uses O(1) space", "Tabulation has worse asymptotic time"], "Memoization is top-down with recursion; tabulation is bottom-up iterative", "Both cache subproblem results, differing in top-down vs bottom-up evaluation order."],
    ["qb-ml-1", "ml", "Overfitting & Generalization", "Beginner", "A model gets 99% accuracy on training data and 61% on validation data. What is happening?", ["Underfitting", "Overfitting (High Variance)", "Data standardization", "Zero bias"], "Overfitting (High Variance)", "A large train-validation gap indicates the model memorized training noise."],
    ["qb-ml-2", "ml", "Evaluation Metrics", "Intermediate", "For a medical screening test where missing a positive case is very costly, which metric should you prioritize?", ["Specificity only", "Recall (Sensitivity)", "R-squared", "Silhouette score"], "Recall (Sensitivity)", "Recall measures TP / (TP + FN), penalizing false negatives directly."],
    ["qb-ml-3", "ml", "Regularization & Trees", "Advanced", "Why does Random Forest reduce variance compared to a single deep Decision Tree?", ["It trains trees sequentially on residuals", "It averages predictions across bootstrap samples with random feature subsets", "It applies L1 pruning after training", "It removes all nonlinear splits"], "It averages predictions across bootstrap samples with random feature subsets", "Bagging plus feature subsampling decorrelates trees, lowering ensemble variance."],
    ["qb-sql-1", "sql", "Relational Joins", "Beginner", "Which join keeps all rows from the left table even when no matching row exists in the right table?", ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "NATURAL JOIN"], "LEFT JOIN", "LEFT JOIN preserves every row from the left table and fills unmatched right columns with NULL."],
    ["qb-sql-2", "sql", "Window Functions", "Intermediate", "Which SQL function computes a 7-day rolling average without collapsing rows?", ["GROUP BY date", "AVG(val) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)", "HAVING AVG(val)", "DISTINCT ON (dt)"], "AVG(val) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)", "Window frames allow sliding aggregates across ordered rows while keeping row granularity."],
    ["qb-sql-3", "sql", "Query Optimization", "Advanced", "Why can wrapping an indexed column in a function like WHERE YEAR(created_at) = 2026 disable an index?", ["SQL forbids functions in WHERE", "The B-tree index stores raw column values, not transformed outputs", "It triggers a Cartesian product", "Functions lock the table"], "The B-tree index stores raw column values, not transformed outputs", "Non-sargable predicates prevent B-tree range seeks unless a functional index exists."],
    ["qb-stats-1", "stats", "Central Tendency", "Beginner", "Which summary statistic is most resistant to extreme income outliers?", ["Mean", "Median", "Range", "Variance"], "Median", "The median depends only on middle rank order and is robust to skewed extremes."],
    ["qb-stats-2", "stats", "Experimentation", "Intermediate", "If you double the sample size in an A/B test (all else equal), what happens to the standard error?", ["Doubles", "Decreases by a factor of sqrt(2)", "Stays identical", "Drops to zero"], "Decreases by a factor of sqrt(2)", "Standard error is sigma / sqrt(n), so doubling n divides SE by sqrt(2)."],
    ["qb-stats-3", "stats", "Bayesian Inference", "Advanced", "In Bayesian updating, what happens to the influence of the prior as sample size grows very large?", ["The prior dominates completely", "The likelihood dominates and posterior converges toward the data", "The posterior becomes uniform", "Alpha equals beta"], "The likelihood dominates and posterior converges toward the data", "Accumulated evidence in the likelihood outweighs the initial prior distribution."],
    ["qb-react-1", "react", "Component State", "Beginner", "Why must React list items have stable, unique `key` props instead of array indices when items reorder?", ["To style elements with CSS", "So React reconciles identity and state accurately across reorders", "Keys are required by HTML5", "Indices cause TypeScript errors"], "So React reconciles identity and state accurately across reorders", "Stable keys let React match DOM nodes and component state to the right data item."],
    ["qb-react-2", "react", "TypeScript Patterns", "Intermediate", "Which TypeScript feature ensures exhaustive handling of a union type in a switch statement?", ["any type", "never check in default branch", "optional chaining", "enum casting"], "never check in default branch", "Assigning the unhandled discriminant to `never` causes a compile error if a case is missed."],
    ["qb-react-3", "react", "Effects & Architecture", "Advanced", "What is the cleanest way to avoid race conditions when fetching data inside useEffect on rapid filter changes?", ["Increase setTimeout delay", "Abort previous request with AbortController or ignore stale closure flag", "Use var instead of const", "Call fetch twice"], "Abort previous request with AbortController or ignore stale closure flag", "Cleanup aborts or ignores out-of-order responses from superseded renders."],
    ["qb-cloud-1", "cloud", "Cloud Fundamentals", "Beginner", "What principle dictates granting a service only the minimum permissions required for its task?", ["High availability", "Least privilege", "Horizontal scaling", "Eventual consistency"], "Least privilege", "Principle of least privilege limits blast radius if credentials are compromised."],
    ["qb-cloud-2", "cloud", "Docker & Containers", "Intermediate", "Why place `COPY package*.json` and `npm ci` before `COPY . .` in a Dockerfile?", ["Required by Docker syntax", "Preserves dependency layer cache when only app source code changes", "Reduces CPU cores used", "Compresses JSON automatically"], "Preserves dependency layer cache when only app source code changes", "Docker reuses cached layers until an instruction or its copied files change."],
    ["qb-cloud-3", "cloud", "Reliability & Rollouts", "Advanced", "What is a canary deployment?", ["Deleting old databases before deploy", "Routing a small fraction of live traffic to the new version before full rollout", "Running unit tests on production", "Scaling to zero overnight"], "Routing a small fraction of live traffic to the new version before full rollout", "Canary releases validate real telemetry on limited traffic to contain blast radius."],
    ["qb-viz-1", "dataviz", "Visual Encoding", "Beginner", "Which visual encoding allows the most accurate quantitative comparison by human perception?", ["Color hue", "Area of circles", "Position along a common aligned scale", "Angle in a pie chart"], "Position along a common aligned scale", "Cleveland & McGill perceptual hierarchy ranks aligned position highest for precision."],
    ["qb-viz-2", "dataviz", "Analytics Design", "Intermediate", "When tracking weekly signup-to-paid conversion over 6 months, which view reveals behavioral shifts best?", ["Single overall average KPI card", "Cohort retention / conversion matrix by signup week", "3D pie chart", "Word cloud"], "Cohort retention / conversion matrix by signup week", "Cohort views isolate time-window effects from blended cumulative averages."],
    ["qb-viz-3", "dataviz", "Metric Pitfalls", "Advanced", "What is Simpsons Paradox in product analytics?", ["A trend appearing in aggregated data reverses when segmented by a confounding group", "Missing axis labels on a bar chart", "Logarithmic scaling on zero values", "Overlapping tooltip z-index"], "A trend appearing in aggregated data reverses when segmented by a confounding group", "Unequal segment mix weights can flip overall averages compared to subgroup trends."]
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
      explanation: q[7]
    });
  }
  saveStore();
}

// server/analytics.ts
function dateOffsetStr(daysAgo) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function formatShortDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function formatWeekday(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString("en-US", { weekday: "short" });
}
function getStudent(studentId) {
  const row = store.students.find((s) => s.id === studentId);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarColor: row.avatar_color,
    track: row.track,
    learningStyle: row.learning_style,
    weeklyGoalHours: row.weekly_goal_hours,
    streakDays: row.streak_days,
    xp: row.xp,
    interests: [...row.interests],
    goalSummary: row.goal_summary,
    inviteCode: row.invite_code,
    createdAt: row.created_at
  };
}
function getStudentFriends(studentId) {
  const startDate = dateOffsetStr(6);
  const friendIds = store.friendships.filter((f) => f.student_id === studentId).map((f) => f.friend_id);
  return store.students.filter((s) => friendIds.includes(s.id)).sort((a, b) => b.xp - a.xp).map((f) => {
    const weeklyMins = store.studySessions.filter((ss) => ss.student_id === f.id && ss.session_date >= startDate).reduce((sum, ss) => sum + ss.minutes, 0);
    const fTests = store.tests.filter((t) => t.student_id === f.id);
    const avgTestScore = fTests.length > 0 ? Math.round(fTests.reduce((sum, t) => sum + t.score_pct, 0) / fTests.length) : 0;
    return {
      id: f.id,
      name: f.name,
      email: f.email,
      avatarColor: f.avatar_color,
      track: f.track,
      streakDays: f.streak_days,
      xp: f.xp,
      weeklyHours: Number((weeklyMins / 60).toFixed(1)),
      avgTestScore,
      isDemo: f.is_demo
    };
  });
}
function listStudents() {
  return [...store.students].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((r) => ({
    id: r.id,
    name: r.name,
    track: r.track,
    avatarColor: r.avatar_color,
    xp: r.xp,
    streakDays: r.streak_days
  }));
}
function getStudentSkills(studentId) {
  const skillMap = new Map(store.skills.map((s) => [s.id, s]));
  return store.studentSkills.filter((ss) => ss.student_id === studentId).sort((a, b) => b.mastery - a.mastery).map((r) => {
    const sk = skillMap.get(r.skill_id);
    return {
      skillId: r.skill_id,
      skillName: sk?.name ?? r.skill_id,
      category: sk?.category ?? "General",
      mastery: r.mastery,
      targetMastery: r.target_mastery,
      previousWeekMastery: r.previous_week_mastery,
      previousMonthMastery: r.previous_month_mastery,
      weeklyDelta: Number((r.mastery - r.previous_week_mastery).toFixed(1)),
      monthlyDelta: Number((r.mastery - r.previous_month_mastery).toFixed(1)),
      gap: Math.max(0, Number((r.target_mastery - r.mastery).toFixed(1))),
      lastPracticedAt: r.last_practiced_at
    };
  });
}
function getStudentResources(studentId) {
  const skillMap = new Map(store.skills.map((s) => [s.id, s]));
  const progressMap = new Map(
    store.studentProgress.filter((sp) => sp.student_id === studentId).map((sp) => [sp.resource_id, sp])
  );
  return [...store.resources].sort((a, b) => a.id.localeCompare(b.id)).map((r) => {
    const sk = skillMap.get(r.skill_id);
    const sp = progressMap.get(r.id);
    return {
      id: r.id,
      title: r.title,
      provider: r.provider,
      format: r.format,
      difficulty: r.difficulty,
      durationMins: r.duration_mins,
      skillId: r.skill_id,
      skillName: sk?.name ?? r.skill_id,
      category: sk?.category ?? "General",
      tags: [...r.tags],
      prerequisites: [...r.prerequisites],
      summary: r.summary,
      status: sp?.status ?? "not_started",
      progressPct: sp?.progress_pct ?? 0,
      timeSpentMins: sp?.time_spent_mins ?? 0
    };
  });
}
function buildTestAnalytics(studentId) {
  const skillMap = new Map(store.skills.map((s) => [s.id, s]));
  const testRows = store.tests.filter((t) => t.student_id === studentId).sort((a, b) => b.taken_at.localeCompare(a.taken_at));
  const testIdSet = new Set(testRows.map((t) => t.id));
  const questionsByTest = /* @__PURE__ */ new Map();
  for (const q of store.testQuestions) {
    if (!testIdSet.has(q.test_id)) continue;
    const list = questionsByTest.get(q.test_id) ?? [];
    list.push({
      id: q.id,
      skillId: q.skill_id,
      skillName: skillMap.get(q.skill_id)?.name ?? q.skill_id,
      topic: q.topic,
      prompt: q.prompt,
      difficulty: q.difficulty,
      isCorrect: q.is_correct,
      timeSpentSec: q.time_spent_sec,
      studentAnswer: q.student_answer,
      correctAnswer: q.correct_answer,
      explanation: q.explanation
    });
    questionsByTest.set(q.test_id, list);
  }
  const reports = testRows.map((t) => {
    const questions = questionsByTest.get(t.id) ?? [];
    const topicGroups = /* @__PURE__ */ new Map();
    for (const q of questions) {
      const key = `${q.skillId}::${q.topic}`;
      const existing = topicGroups.get(key) ?? {
        skillId: q.skillId,
        skillName: q.skillName,
        topic: q.topic,
        total: 0,
        correct: 0,
        timeSum: 0
      };
      existing.total += 1;
      if (q.isCorrect) existing.correct += 1;
      existing.timeSum += q.timeSpentSec;
      topicGroups.set(key, existing);
    }
    const totalTimeSec = questions.reduce((sum, q) => sum + q.timeSpentSec, 0);
    return {
      id: t.id,
      studentId: t.student_id,
      title: t.title,
      category: t.category,
      takenAt: t.taken_at,
      durationMins: t.duration_mins,
      totalQuestions: t.total_questions,
      correctCount: t.correct_count,
      scorePct: Math.round(t.score_pct),
      difficulty: t.difficulty,
      avgTimePerQuestionSec: questions.length > 0 ? Math.round(totalTimeSec / questions.length) : 0,
      aiSummary: t.ai_summary,
      topicBreakdown: Array.from(topicGroups.values()).map((g) => ({
        skillId: g.skillId,
        skillName: g.skillName,
        topic: g.topic,
        total: g.total,
        correct: g.correct,
        accuracyPct: Math.round(g.correct / Math.max(1, g.total) * 100),
        avgTimeSec: Math.round(g.timeSum / Math.max(1, g.total))
      })),
      questions
    };
  });
  const totalTests = reports.length;
  const avgScorePct = totalTests > 0 ? Math.round(reports.reduce((s, r) => s + r.scorePct, 0) / totalTests) : 0;
  const bestScorePct = totalTests > 0 ? Math.max(...reports.map((r) => r.scorePct)) : 0;
  const latestScorePct = reports[0]?.scorePct ?? 0;
  const priorScorePct = reports[1]?.scorePct ?? latestScorePct;
  const scoreTrendDelta = latestScorePct - priorScorePct;
  const allQuestions = reports.flatMap((r) => r.questions);
  const diffLevels = ["Beginner", "Intermediate", "Advanced"];
  const avgAccuracyByDifficulty = diffLevels.map((difficulty) => {
    const subset = allQuestions.filter((q) => q.difficulty === difficulty);
    const correct = subset.filter((q) => q.isCorrect).length;
    return {
      difficulty,
      accuracyPct: subset.length > 0 ? Math.round(correct / subset.length * 100) : 0,
      totalQuestions: subset.length
    };
  });
  const skillPerf = /* @__PURE__ */ new Map();
  for (const q of allQuestions) {
    const entry = skillPerf.get(q.skillId) ?? {
      skillId: q.skillId,
      skillName: q.skillName,
      correct: 0,
      attempts: 0
    };
    entry.attempts += 1;
    if (q.isCorrect) entry.correct += 1;
    skillPerf.set(q.skillId, entry);
  }
  const topicStats = Array.from(skillPerf.values()).map((s) => ({
    skillId: s.skillId,
    skillName: s.skillName,
    accuracyPct: Math.round(s.correct / Math.max(1, s.attempts) * 100),
    attempts: s.attempts
  }));
  const weakestTopics = [...topicStats].sort((a, b) => a.accuracyPct - b.accuracyPct).slice(0, 4);
  const strongestTopics = [...topicStats].sort((a, b) => b.accuracyPct - a.accuracyPct).slice(0, 4);
  const scoreHistory = [...reports].reverse().map((r) => ({
    testId: r.id,
    title: r.title,
    date: formatShortDate(r.takenAt.slice(0, 10)),
    scorePct: r.scorePct
  }));
  return {
    totalTests,
    avgScorePct,
    bestScorePct,
    latestScorePct,
    scoreTrendDelta,
    avgAccuracyByDifficulty,
    weakestTopics,
    strongestTopics,
    scoreHistory,
    reports
  };
}
function buildWeeklyReport(student, skills, testAnalytics) {
  const startDate = dateOffsetStr(6);
  const endDate = dateOffsetStr(0);
  const prevStartDate = dateOffsetStr(13);
  const prevEndDate = dateOffsetStr(7);
  const skillMap = new Map(store.skills.map((s) => [s.id, s]));
  const sessions = store.studySessions.filter(
    (ss) => ss.student_id === student.id && ss.session_date >= prevStartDate
  );
  const currentSessions = sessions.filter(
    (s) => s.session_date >= startDate && s.session_date <= endDate
  );
  const prevSessions = sessions.filter(
    (s) => s.session_date >= prevStartDate && s.session_date <= prevEndDate
  );
  const dailyBreakdown = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = dateOffsetStr(offset);
    const dayRows = currentSessions.filter((s) => s.session_date === date);
    const minutes = dayRows.reduce((sum, r) => sum + r.minutes, 0);
    const xpEarned2 = dayRows.reduce((sum, r) => sum + r.xp_earned, 0);
    const skillCounts = /* @__PURE__ */ new Map();
    for (const r of dayRows) {
      const name = skillMap.get(r.skill_id)?.name ?? r.skill_id;
      skillCounts.set(name, (skillCounts.get(name) ?? 0) + r.minutes);
    }
    const topSkill = Array.from(skillCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Rest Day";
    dailyBreakdown.push({
      date,
      dayLabel: formatWeekday(date),
      minutes,
      hours: Number((minutes / 60).toFixed(1)),
      sessions: dayRows.length,
      xpEarned: xpEarned2,
      topSkill
    });
  }
  const totalMinutes = currentSessions.reduce((sum, s) => sum + s.minutes, 0);
  const prevMinutes = prevSessions.reduce((sum, s) => sum + s.minutes, 0);
  const totalHours = Number((totalMinutes / 60).toFixed(1));
  const previousWeekHours = Number((prevMinutes / 60).toFixed(1));
  const hoursDeltaPct = previousWeekHours > 0 ? Math.round((totalHours - previousWeekHours) / previousWeekHours * 100) : 0;
  const goalCompletionPct = Math.min(
    150,
    Math.round(totalHours / Math.max(1, student.weeklyGoalHours) * 100)
  );
  const lessonsCompleted = currentSessions.reduce((sum, s) => sum + s.lessons_completed, 0);
  const xpEarned = currentSessions.reduce((sum, s) => sum + s.xp_earned, 0);
  const weekTests = testAnalytics.reports.filter((t) => t.takenAt.slice(0, 10) >= startDate);
  const prevWeekTests = testAnalytics.reports.filter(
    (t) => t.takenAt.slice(0, 10) >= prevStartDate && t.takenAt.slice(0, 10) <= prevEndDate
  );
  const avgTestScore = weekTests.length > 0 ? Math.round(weekTests.reduce((s, t) => s + t.scorePct, 0) / weekTests.length) : testAnalytics.latestScorePct;
  const previousWeekAvgTestScore = prevWeekTests.length > 0 ? Math.round(prevWeekTests.reduce((s, t) => s + t.scorePct, 0) / prevWeekTests.length) : testAnalytics.reports[1]?.scorePct ?? avgTestScore;
  const skillMovers = [...skills].sort((a, b) => b.weeklyDelta - a.weeklyDelta).slice(0, 5).map((s) => ({
    skillId: s.skillId,
    skillName: s.skillName,
    current: Math.round(s.mastery),
    previous: Math.round(s.previousWeekMastery),
    delta: Math.round(s.weeklyDelta)
  }));
  const topMover = skillMovers[0];
  const activeDaysCount = dailyBreakdown.filter((d) => d.minutes > 0).length;
  const weakestTestArea = testAnalytics.weakestTopics[0];
  const biggestGap = [...skills].sort((a, b) => b.gap - a.gap)[0];
  const aiInsights = [
    `Logged ${totalHours}h across ${activeDaysCount}/7 days (${goalCompletionPct}% of your ${student.weeklyGoalHours}h weekly target).`,
    topMover ? `Strongest weekly momentum in ${topMover.skillName} (+${topMover.delta} mastery pts to ${topMover.current}%).` : "Steady progress maintained across your active skill tracks.",
    weakestTestArea ? `Test analytics flag ${weakestTestArea.skillName} (${weakestTestArea.accuracyPct}% accuracy) as the highest-leverage area for next week.` : `Current test average stands at ${avgTestScore}%.`
  ];
  const nextWeekFocus = [
    biggestGap ? `Allocate 2 focused ${student.learningStyle.toLowerCase()} blocks to ${biggestGap.skillName} (gap: ${Math.round(biggestGap.gap)} pts).` : "Continue advancing your active roadmap modules.",
    weakestTestArea ? `Take a targeted ${weakestTestArea.skillName} Skill Check after finishing your next lab.` : "Schedule a weekly adaptive test to benchmark retention.",
    `Protect your ${student.streakDays}-day streak with at least 30 mins on low-capacity days.`
  ];
  return {
    studentId: student.id,
    periodLabel: `${formatShortDate(startDate)} \u2013 ${formatShortDate(endDate)}`,
    startDate,
    endDate,
    totalHours,
    previousWeekHours,
    hoursDeltaPct,
    goalHours: student.weeklyGoalHours,
    goalCompletionPct,
    sessionsCount: currentSessions.length,
    lessonsCompleted,
    testsTaken: weekTests.length,
    avgTestScore,
    previousWeekAvgTestScore,
    xpEarned,
    dailyBreakdown,
    skillMovers,
    aiInsights,
    nextWeekFocus
  };
}
function buildMonthlyReport(student, skills, testAnalytics) {
  const startDate = dateOffsetStr(29);
  const endDate = dateOffsetStr(0);
  const skillMap = new Map(store.skills.map((s) => [s.id, s]));
  const sessions = store.studySessions.filter(
    (ss) => ss.student_id === student.id && ss.session_date >= startDate
  );
  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const totalHours = Number((totalMinutes / 60).toFixed(1));
  const previousMonthHours = Number(Math.max(4, totalHours * 0.86).toFixed(1));
  const hoursGrowthPct = Math.round((totalHours - previousMonthHours) / previousMonthHours * 100);
  const minutesByDate = /* @__PURE__ */ new Map();
  for (const s of sessions) {
    minutesByDate.set(s.session_date, (minutesByDate.get(s.session_date) ?? 0) + s.minutes);
  }
  const dailyHeatmap = [];
  for (let offset = 29; offset >= 0; offset--) {
    const date = dateOffsetStr(offset);
    const minutes = minutesByDate.get(date) ?? 0;
    let intensity = 0;
    if (minutes >= 90) intensity = 4;
    else if (minutes >= 65) intensity = 3;
    else if (minutes >= 40) intensity = 2;
    else if (minutes > 0) intensity = 1;
    dailyHeatmap.push({ date, minutes, intensity });
  }
  const activeDays = dailyHeatmap.filter((d) => d.minutes > 0).length;
  const totalDays = 30;
  const consistencyPct = Math.round(activeDays / totalDays * 100);
  const weeklyTrajectory = [];
  for (let w = 3; w >= 0; w--) {
    const bucketEndOffset = w * 7;
    const bucketStartOffset = w * 7 + 6;
    const bStart = dateOffsetStr(bucketStartOffset);
    const bEnd = dateOffsetStr(bucketEndOffset);
    const bucketSessions = sessions.filter(
      (s) => s.session_date >= bStart && s.session_date <= bEnd
    );
    const bucketTests = testAnalytics.reports.filter(
      (t) => t.takenAt.slice(0, 10) >= bStart && t.takenAt.slice(0, 10) <= bEnd
    );
    const bMinutes = bucketSessions.reduce((sum, s) => sum + s.minutes, 0);
    const bXp = bucketSessions.reduce((sum, s) => sum + s.xp_earned, 0);
    const bLessons = bucketSessions.reduce((sum, s) => sum + s.lessons_completed, 0);
    const bAvgScore = bucketTests.length > 0 ? Math.round(bucketTests.reduce((s, t) => s + t.scorePct, 0) / bucketTests.length) : testAnalytics.avgScorePct;
    weeklyTrajectory.push({
      weekLabel: `Week ${4 - w}`,
      dateRange: `${formatShortDate(bStart)} \u2013 ${formatShortDate(bEnd)}`,
      hours: Number((bMinutes / 60).toFixed(1)),
      avgTestScore: bAvgScore,
      xpEarned: bXp,
      lessonsCompleted: bLessons
    });
  }
  const categoryStats = /* @__PURE__ */ new Map();
  for (const sk of skills) {
    const entry = categoryStats.get(sk.category) ?? { minutes: 0, masteries: [] };
    entry.masteries.push(sk.mastery);
    categoryStats.set(sk.category, entry);
  }
  for (const s of sessions) {
    const cat = skillMap.get(s.skill_id)?.category ?? "General";
    const entry = categoryStats.get(cat) ?? { minutes: 0, masteries: [] };
    entry.minutes += s.minutes;
    categoryStats.set(cat, entry);
  }
  const categoryDistribution = Array.from(categoryStats.entries()).map(([category, val]) => ({
    category,
    hours: Number((val.minutes / 60).toFixed(1)),
    sharePct: totalMinutes > 0 ? Math.round(val.minutes / totalMinutes * 100) : 0,
    avgMastery: Math.round(
      val.masteries.reduce((a, b) => a + b, 0) / Math.max(1, val.masteries.length)
    )
  })).filter((c) => c.hours > 0 || c.avgMastery > 0).sort((a, b) => b.hours - a.hours);
  const monthTests = testAnalytics.reports.filter((t) => t.takenAt.slice(0, 10) >= startDate);
  const avgTestScore = monthTests.length > 0 ? Math.round(monthTests.reduce((s, t) => s + t.scorePct, 0) / monthTests.length) : testAnalytics.avgScorePct;
  const earliestMonthScore = monthTests.length > 1 ? monthTests[monthTests.length - 1].scorePct : Math.max(55, avgTestScore - 9);
  const previousMonthAvgTestScore = Math.max(50, earliestMonthScore - 3);
  const scoreDelta = avgTestScore - previousMonthAvgTestScore;
  const lessonsCompleted = sessions.reduce((sum, s) => sum + s.lessons_completed, 0);
  const xpEarned = sessions.reduce((sum, s) => sum + s.xp_earned, 0);
  const topGrowthSkills = [...skills].sort((a, b) => b.monthlyDelta - a.monthlyDelta).slice(0, 5).map((s) => ({
    skillId: s.skillId,
    skillName: s.skillName,
    current: Math.round(s.mastery),
    previousMonth: Math.round(s.previousMonthMastery),
    delta: Math.round(s.monthlyDelta)
  }));
  const topSkill = topGrowthSkills[0];
  const aiExecutiveSummary = `Over the last 30 days, ${student.name} studied ${totalHours} hours across ${activeDays} active days (${consistencyPct}% consistency) and gained +${hoursGrowthPct}% study volume over the prior month. Average test performance reached ${avgTestScore}% (${scoreDelta >= 0 ? "+" : ""}${scoreDelta} pts), led by rapid mastery gains in ${topSkill?.skillName ?? "core track skills"} (+${topSkill?.delta ?? 0} pts).`;
  const milestones = [
    `Maintained ${consistencyPct}% 30-day learning consistency (${activeDays}/30 days active)`,
    topSkill ? `Surpassed +${topSkill.delta} mastery pts in ${topSkill.skillName} this month` : "Progressed core competencies",
    `Completed ${lessonsCompleted} learning modules & ${monthTests.length} analytical assessments`,
    `Accumulated ${xpEarned.toLocaleString()} monthly XP toward ${student.track}`
  ];
  return {
    studentId: student.id,
    periodLabel: `${formatShortDate(startDate)} \u2013 ${formatShortDate(endDate)} (30-Day Analytics)`,
    startDate,
    endDate,
    totalHours,
    previousMonthHours,
    hoursGrowthPct,
    activeDays,
    totalDays,
    consistencyPct,
    avgTestScore,
    previousMonthAvgTestScore,
    scoreDelta,
    lessonsCompleted,
    testsTaken: monthTests.length,
    xpEarned,
    weeklyTrajectory,
    categoryDistribution,
    dailyHeatmap,
    topGrowthSkills,
    aiExecutiveSummary,
    milestones
  };
}

// server/aiEngine.ts
var STYLE_FORMAT_BONUS = {
  "Hands-on": { "Interactive Lab": 10, "Practice Set": 8, Project: 6, Video: 3, Article: 2 },
  "Project-based": { Project: 10, "Interactive Lab": 8, "Practice Set": 5, Video: 3, Article: 2 },
  Visual: { Video: 10, "Interactive Lab": 7, Project: 5, "Practice Set": 3, Article: 2 },
  "Theory-first": { Article: 10, Video: 7, "Practice Set": 6, "Interactive Lab": 4, Project: 3 }
};
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
function difficultyFitScore(mastery, difficulty) {
  if (difficulty === "Beginner") {
    if (mastery < 55) return { score: 10, reason: "Matches your current foundational level" };
    if (mastery < 72) return { score: 4 };
    return { score: -8 };
  }
  if (difficulty === "Intermediate") {
    if (mastery >= 42 && mastery <= 82) return { score: 11, reason: "Right-sized challenge for your current mastery" };
    if (mastery < 42) return { score: 2 };
    return { score: 5 };
  }
  if (mastery >= 65) return { score: 11, reason: "Pushes you into advanced mastery territory" };
  if (mastery >= 50) return { score: 4 };
  return { score: -12 };
}
function generateRecommendations(student, skills, resources, testAnalytics) {
  const skillMap = new Map(skills.map((s) => [s.skillId, s]));
  const testTopicMap = /* @__PURE__ */ new Map();
  for (const t of [...testAnalytics.weakestTopics, ...testAnalytics.strongestTopics]) {
    testTopicMap.set(t.skillId, { accuracyPct: t.accuracyPct, attempts: t.attempts });
  }
  const normalizedInterests = student.interests.map((i) => i.toLowerCase());
  const scored = [];
  for (const res of resources) {
    if (res.status === "completed") continue;
    const skill = skillMap.get(res.skillId);
    const mastery = skill?.mastery ?? 50;
    const gap = skill ? Math.max(0, skill.targetMastery - skill.mastery) : 20;
    const reasons = [];
    const gapScore = clamp(gap / 40 * 34, 4, 36);
    if (gap >= 20) {
      reasons.push(`Closes a ${Math.round(gap)}-point skill gap in ${res.skillName}`);
    } else if (gap > 0) {
      reasons.push(`Advances ${res.skillName} toward your ${skill?.targetMastery}% target`);
    }
    const testPerf = testTopicMap.get(res.skillId);
    let perfScore = 6;
    if (testPerf && testPerf.attempts > 0) {
      if (testPerf.accuracyPct < 70) {
        perfScore = 24;
        reasons.push(`Addresses ${testPerf.accuracyPct}% test accuracy in ${res.skillName}`);
      } else if (testPerf.accuracyPct < 85) {
        perfScore = 15;
        reasons.push(`Reinforces ${res.skillName} (${testPerf.accuracyPct}% recent test accuracy)`);
      } else {
        perfScore = 7;
      }
    }
    const matchingInterests = res.tags.filter(
      (tag) => normalizedInterests.some(
        (interest) => tag.toLowerCase().includes(interest) || interest.includes(tag.toLowerCase())
      )
    );
    const interestScore = clamp(matchingInterests.length * 7, 0, 18);
    if (matchingInterests.length > 0) {
      reasons.push(`Aligned with your interest in ${matchingInterests.slice(0, 2).join(" & ")}`);
    }
    const styleScore = STYLE_FORMAT_BONUS[student.learningStyle]?.[res.format] ?? 5;
    if (styleScore >= 8) {
      reasons.push(`${res.format} format fits your ${student.learningStyle} learning style`);
    }
    const diffFit = difficultyFitScore(mastery, res.difficulty);
    if (diffFit.reason) reasons.push(diffFit.reason);
    const unmetPrereqs = res.prerequisites.filter((pid) => (skillMap.get(pid)?.mastery ?? 0) < 48);
    const prereqPenalty = unmetPrereqs.length * -10;
    const continuityBonus = res.status === "in_progress" ? 8 : 0;
    if (res.status === "in_progress") {
      reasons.unshift(`Resume where you left off (${Math.round(res.progressPct)}% complete)`);
    }
    const rawTotal = gapScore + perfScore + interestScore + styleScore + diffFit.score + prereqPenalty + continuityBonus;
    const matchScore = clamp(Math.round(rawTotal), 42, 99);
    let priority = "Next Step";
    if (testPerf && testPerf.accuracyPct < 70 || gap >= 26) {
      priority = "Critical Gap";
    } else if (gap >= 16 || res.status === "in_progress") {
      priority = "High Impact";
    } else if (matchingInterests.length > 0) {
      priority = "Interest Boost";
    }
    const estimatedMasteryGain = clamp(
      Math.round(res.durationMins / 12 + (res.difficulty === "Advanced" ? 4 : 2)),
      3,
      12
    );
    scored.push({
      resource: res,
      matchScore,
      priority,
      reasons: reasons.slice(0, 3),
      estimatedMasteryGain
    });
  }
  return scored.sort((a, b) => b.matchScore - a.matchScore);
}
function generateLearningPath(student, skills, recommendations, testAnalytics) {
  const testMap = new Map(
    [...testAnalytics.weakestTopics, ...testAnalytics.strongestTopics].map((t) => [t.skillId, t])
  );
  const normalizedInterests = student.interests.map((i) => i.toLowerCase());
  const rankedSkills = [...skills].map((skill) => {
    const testInfo = testMap.get(skill.skillId);
    const testPenalty = testInfo && testInfo.accuracyPct < 75 ? (80 - testInfo.accuracyPct) * 0.8 : 0;
    const interestBoost = normalizedInterests.some(
      (i) => skill.skillName.toLowerCase().includes(i) || skill.category.toLowerCase().includes(i) || i.includes(skill.skillName.toLowerCase().split(" ")[0])
    ) ? 12 : 0;
    const urgency = skill.gap + testPenalty + interestBoost;
    return { skill, urgency, testInfo };
  }).filter((item) => item.skill.gap > 0 || item.urgency > 15).sort((a, b) => b.urgency - a.urgency);
  const selectedSkills = rankedSkills.slice(0, 4);
  const steps = selectedSkills.map((item, idx) => {
    const { skill, testInfo } = item;
    const skillRecs = recommendations.filter((r) => r.resource.skillId === skill.skillId).slice(0, 2);
    let phase = "Core Skill Acceleration";
    if (idx === 0 || skill.mastery < 58 || testInfo && testInfo.accuracyPct < 70) {
      phase = "Foundation & Gap Repair";
    } else if (idx === selectedSkills.length - 1) {
      phase = "Applied Mastery Project";
    }
    const totalMins = skillRecs.reduce((sum, r) => sum + r.resource.durationMins, 0) || 45;
    const rationaleParts = [];
    if (testInfo && testInfo.accuracyPct < 75) {
      rationaleParts.push(`Test diagnostics show ${testInfo.accuracyPct}% accuracy in ${skill.skillName}.`);
    }
    if (skill.gap > 0) {
      rationaleParts.push(`Closing a ${Math.round(skill.gap)}-point gap (${Math.round(skill.mastery)}% \u2192 ${Math.round(skill.targetMastery)}%).`);
    }
    rationaleParts.push(`Prioritizes ${student.learningStyle} modules matched to your track.`);
    return {
      stepNumber: idx + 1,
      phase,
      skillId: skill.skillId,
      skillName: skill.skillName,
      currentMastery: Math.round(skill.mastery),
      targetMastery: Math.round(skill.targetMastery),
      rationale: rationaleParts.join(" "),
      resources: skillRecs,
      estimatedHours: Number((totalMins / 60).toFixed(1)),
      milestoneCheck: `Complete ${skillRecs[0]?.resource.title ?? skill.skillName + " drill"} and score \u2265 80% on a ${skill.skillName} Skill Check`,
      isCompleted: skill.mastery >= skill.targetMastery
    };
  });
  const avgMastery = skills.reduce((s, sk) => s + sk.mastery, 0) / Math.max(1, skills.length);
  const avgTarget = skills.reduce((s, sk) => s + sk.targetMastery, 0) / Math.max(1, skills.length);
  const overallReadinessPct = clamp(Math.round(avgMastery / Math.max(1, avgTarget) * 100), 10, 100);
  const estimatedTotalHours = Number(
    steps.reduce((acc, st) => acc + st.estimatedHours, 0).toFixed(1)
  );
  const primaryFocus = steps[0]?.skillName ?? "Core Skills";
  const secondaryFocus = steps[1]?.skillName ?? "Applied Projects";
  return {
    studentId: student.id,
    pathTitle: `${student.track} \u2014 Adaptive Roadmap`,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    aiMode: "SkillGrow Adaptive Engine",
    overallReadinessPct,
    estimatedTotalHours,
    focusSummary: `Based on your ${student.learningStyle} preference, recent test accuracy (${testAnalytics.latestScorePct}% latest), and skill gaps, SkillGrow sequences ${primaryFocus} first before accelerating into ${secondaryFocus}.`,
    steps
  };
}
async function generateOptionalGeminiInsight(student, skills, testAnalytics, apiKey) {
  const key = apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    const topGap = [...skills].sort((a, b) => b.gap - a.gap)[0];
    const weakest = testAnalytics.weakestTopics[0];
    return {
      usedGemini: false,
      coachingNote: `Adaptive Coach Insight: Focus your next 2 sessions on ${weakest ? weakest.skillName : topGap?.skillName ?? "core fundamentals"} using ${student.learningStyle.toLowerCase()} modules. Closing your ${Math.round(topGap?.gap ?? 15)}-point gap here unlocks downstream capstone readiness.`
    };
  }
  try {
    const prompt = [
      `You are SkillGrow's AI learning coach. Give a concise 3-sentence personalized study strategy for ${student.name}.`,
      `Track: ${student.track}. Learning style: ${student.learningStyle}. Interests: ${student.interests.join(", ")}.`,
      `Top skill gaps: ${[...skills].sort((a, b) => b.gap - a.gap).slice(0, 3).map((s) => `${s.skillName} (${s.mastery}%/${s.targetMastery}%)`).join("; ")}.`,
      `Latest test score: ${testAnalytics.latestScorePct}%, weakest test areas: ${testAnalytics.weakestTopics.slice(0, 2).map((t) => `${t.skillName} ${t.accuracyPct}%`).join(", ")}.`
    ].join(" ");
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    if (!resp.ok) {
      throw new Error(`Gemini HTTP ${resp.status}`);
    }
    const json = await resp.json();
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("Empty Gemini response");
    return { usedGemini: true, coachingNote: text };
  } catch {
    const topGap = [...skills].sort((a, b) => b.gap - a.gap)[0];
    return {
      usedGemini: false,
      coachingNote: `Adaptive Coach Insight: Prioritize ${topGap?.skillName ?? "core gaps"} this week and pair practice sets with short timed assessments to lock in retention.`
    };
  }
}

// server/index.ts
initSchema();
seedIfEmpty();
var app = express();
app.use(cors());
app.use(express.json());
function todayDateStr() {
  const d = /* @__PURE__ */ new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function buildDashboardPayload(studentId) {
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
    testAnalytics
  };
}
function addMutualFriendship(aId, bId, nowIso) {
  if (aId === bId) return;
  if (!store.friendships.some((f) => f.student_id === aId && f.friend_id === bId)) {
    store.friendships.push({ student_id: aId, friend_id: bId, created_at: nowIso });
  }
  if (!store.friendships.some((f) => f.student_id === bId && f.friend_id === aId)) {
    store.friendships.push({ student_id: bId, friend_id: aId, created_at: nowIso });
  }
}
function createStudentAccount(input) {
  const id = `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "learner"}-${Date.now().toString(36).slice(-4)}`;
  const palette = ["#059669", "#0284c7", "#d97706", "#7c3aed", "#e11d48"];
  const avatarColor = palette[Math.floor(Math.random() * palette.length)];
  const myInviteCode = generateInviteCode(input.name);
  const passwordHash = hashPassword(input.password);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  store.students.push({
    id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    avatar_color: avatarColor,
    track: input.track.trim(),
    learning_style: input.learningStyle ?? "Hands-on",
    weekly_goal_hours: Number(input.weeklyGoalHours) || 8,
    streak_days: 1,
    xp: 150,
    interests: input.interests && input.interests.length > 0 ? input.interests : ["Python", "Machine Learning"],
    goal_summary: (input.goalSummary || "Build consistent mastery across my personalized learning roadmap.").trim(),
    password_hash: passwordHash,
    invite_code: myInviteCode,
    is_demo: false,
    created_at: now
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
      last_practiced_at: now
    });
  }
  store.studySessions.push({
    id: `sess-${id}-init`,
    student_id: id,
    skill_id: "py",
    session_date: todayDateStr(),
    minutes: 30,
    xp_earned: 60,
    lessons_completed: 0,
    notes: "Initial SkillGrow onboarding baseline"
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
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "skillgrow-api", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
});
app.get("/api/auth/demos", (_req, res) => {
  const demos = store.students.filter((s) => s.is_demo).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((d) => ({
    id: d.id,
    name: d.name,
    email: d.email,
    track: d.track,
    avatarColor: d.avatar_color,
    xp: d.xp,
    streakDays: d.streak_days
  }));
  res.json(demos);
});
app.post("/api/auth/register", (req, res) => {
  const {
    name,
    email,
    password,
    track = "Applied AI & Data Science",
    learningStyle = "Hands-on",
    weeklyGoalHours = 8,
    interests = ["Python", "Machine Learning"],
    goalSummary,
    inviteCode
  } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({
      error: "Name, valid email, and a password (min 6 characters) are required."
    });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = store.students.find((s) => s.email.toLowerCase() === normalizedEmail);
  if (existing) {
    res.status(409).json({ error: "An account with this email already exists. Please log in." });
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
    inviteCode
  });
  const token = createAuthSession(studentId);
  const dashboard = buildDashboardPayload(studentId);
  res.status(201).json({ token, student: dashboard.student, dashboard });
});
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const row = store.students.find((s) => s.email.toLowerCase() === normalizedEmail);
  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }
  const token = createAuthSession(row.id);
  const dashboard = buildDashboardPayload(row.id);
  res.json({ token, student: dashboard.student, dashboard });
});
app.post("/api/auth/demo", (req, res) => {
  const { studentId = "maya-lin" } = req.body;
  const student = getStudent(studentId);
  if (!student) {
    res.status(404).json({ error: "Demo profile not found" });
    return;
  }
  const token = createAuthSession(student.id);
  const dashboard = buildDashboardPayload(student.id);
  res.json({ token, student: dashboard.student, dashboard });
});
app.get("/api/auth/me", (req, res) => {
  const token = extractBearerToken(req);
  const studentId = getStudentIdFromToken(token);
  if (!studentId) {
    res.status(401).json({ error: "Session expired or invalid" });
    return;
  }
  const dashboard = buildDashboardPayload(studentId);
  if (!dashboard) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json({ student: dashboard.student, dashboard });
});
app.post("/api/auth/logout", (req, res) => {
  const token = extractBearerToken(req);
  if (token) {
    deleteAuthSession(token);
  }
  res.json({ ok: true });
});
app.get("/api/dashboard/:studentId", (req, res) => {
  const payload = buildDashboardPayload(req.params.studentId);
  if (!payload) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(payload);
});
app.post("/api/students", (req, res) => {
  const {
    name,
    track,
    learningStyle = "Hands-on",
    weeklyGoalHours = 8,
    interests = ["Python", "Machine Learning"],
    goalSummary = "Build job-ready mastery across core technical skills.",
    initialSkills
  } = req.body;
  if (!name?.trim() || !track?.trim()) {
    res.status(400).json({ error: "Name and learning track are required" });
    return;
  }
  const id = createStudentAccount({
    name: name.trim(),
    email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36).slice(-4)}@skillgrow.edu`,
    password: "skillgrow123",
    track: track.trim(),
    learningStyle,
    weeklyGoalHours,
    interests,
    goalSummary,
    initialSkills
  });
  res.status(201).json(buildDashboardPayload(id));
});
app.patch("/api/students/:studentId", (req, res) => {
  const row = store.students.find((s) => s.id === req.params.studentId);
  if (!row) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const { learningStyle, weeklyGoalHours, interests, goalSummary, track } = req.body;
  if (learningStyle) row.learning_style = learningStyle;
  if (weeklyGoalHours !== void 0) row.weekly_goal_hours = Number(weeklyGoalHours);
  if (interests) row.interests = interests;
  if (goalSummary !== void 0) row.goal_summary = goalSummary;
  if (track) row.track = track;
  saveStore();
  res.json(buildDashboardPayload(row.id));
});
app.post("/api/students/:studentId/friends", (req, res) => {
  const student = getStudent(req.params.studentId);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const { identifier } = req.body;
  if (!identifier?.trim()) {
    res.status(400).json({ error: "Enter a friend email or invite code." });
    return;
  }
  const needle = identifier.trim().toLowerCase();
  const target = store.students.find(
    (s) => s.email.toLowerCase() === needle || s.invite_code.toLowerCase() === needle
  );
  if (!target) {
    res.status(404).json({ error: "No SkillGrow learner found with that email or invite code." });
    return;
  }
  if (target.id === student.id) {
    res.status(400).json({ error: "You cannot add yourself as a friend." });
    return;
  }
  addMutualFriendship(student.id, target.id, (/* @__PURE__ */ new Date()).toISOString());
  saveStore();
  res.json(buildDashboardPayload(student.id));
});
app.delete("/api/students/:studentId/friends/:friendId", (req, res) => {
  const { studentId, friendId } = req.params;
  store.friendships = store.friendships.filter(
    (f) => !(f.student_id === studentId && f.friend_id === friendId) && !(f.student_id === friendId && f.friend_id === studentId)
  );
  saveStore();
  const payload = buildDashboardPayload(studentId);
  if (!payload) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(payload);
});
app.post("/api/students/:studentId/progress", (req, res) => {
  const studentRow = store.students.find((s) => s.id === req.params.studentId);
  if (!studentRow) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const { resourceId, status, progressPct, minutesSpent = 20 } = req.body;
  if (!resourceId) {
    res.status(400).json({ error: "resourceId is required" });
    return;
  }
  const resRow = store.resources.find((r) => r.id === resourceId);
  if (!resRow) {
    res.status(404).json({ error: "Resource not found" });
    return;
  }
  const prevProgress = store.studentProgress.find(
    (sp) => sp.student_id === studentRow.id && sp.resource_id === resourceId
  );
  const nextStatus = status ?? (progressPct === 100 ? "completed" : "in_progress");
  const nextPct = nextStatus === "completed" ? 100 : Math.min(99, Math.max(10, progressPct ?? 50));
  const addedMins = Math.max(5, Number(minutesSpent) || 20);
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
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
      updated_at: nowIso
    });
  }
  const newlyCompleted = nextStatus === "completed" && prevProgress?.status !== "completed";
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
    notes: `${newlyCompleted ? "Completed" : "Practiced"} ${resRow.title}`
  });
  saveStore();
  res.json(buildDashboardPayload(studentRow.id));
});
app.post("/api/students/:studentId/sessions", (req, res) => {
  const studentRow = store.students.find((s) => s.id === req.params.studentId);
  if (!studentRow) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const { skillId, minutes, notes = "" } = req.body;
  if (!skillId || !minutes || minutes <= 0) {
    res.status(400).json({ error: "skillId and positive minutes are required" });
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
    notes: notes || "Self-directed study session"
  });
  studentRow.xp += xpGain;
  const skillRec = store.studentSkills.find(
    (ss) => ss.student_id === studentRow.id && ss.skill_id === skillId
  );
  if (skillRec) {
    skillRec.mastery = Math.min(100, skillRec.mastery + masteryGain);
    skillRec.last_practiced_at = (/* @__PURE__ */ new Date()).toISOString();
  }
  saveStore();
  res.json(buildDashboardPayload(studentRow.id));
});
app.get("/api/students/:studentId/quiz", (req, res) => {
  const student = getStudent(req.params.studentId);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const skillFilter = typeof req.query.skillId === "string" && req.query.skillId !== "adaptive" ? req.query.skillId : null;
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
  const questions = selected.slice(0, count).map((q) => ({
    id: q.id,
    skillId: q.skill_id,
    skillName: skillMap.get(q.skill_id)?.name ?? q.skill_id,
    topic: q.topic,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: [...q.options]
  }));
  res.json({
    mode: skillFilter ? "topic" : "adaptive",
    title: skillFilter ? `${questions[0]?.skillName ?? "Skill"} Focused Check` : `Adaptive Skill Assessment (${student.track})`,
    questions
  });
});
app.post("/api/students/:studentId/tests/submit", (req, res) => {
  const studentRow = store.students.find((s) => s.id === req.params.studentId);
  if (!studentRow) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const { title = "Adaptive Skill Assessment", category = "Adaptive Test", answers } = req.body;
  if (!Array.isArray(answers) || answers.length === 0) {
    res.status(400).json({ error: "At least one answer is required" });
    return;
  }
  const bankMap = new Map(store.questionBank.map((r) => [r.id, r]));
  const evaluated = answers.map((ans) => {
    const q = bankMap.get(ans.questionId);
    if (!q) return null;
    const isCorrect = ans.selectedOption === q.correct_answer;
    return {
      skillId: q.skill_id,
      topic: q.topic,
      prompt: q.prompt,
      difficulty: q.difficulty,
      isCorrect,
      timeSpentSec: Math.max(8, Math.round(ans.timeSpentSec ?? 35)),
      studentAnswer: ans.selectedOption,
      correctAnswer: q.correct_answer,
      explanation: q.explanation
    };
  }).filter((x) => x !== null);
  if (evaluated.length === 0) {
    res.status(400).json({ error: "No valid question IDs found" });
    return;
  }
  const totalQuestions = evaluated.length;
  const correctCount = evaluated.filter((e) => e.isCorrect).length;
  const scorePct = Math.round(correctCount / totalQuestions * 100);
  const totalSec = evaluated.reduce((s, e) => s + e.timeSpentSec, 0);
  const durationMins = Math.max(1, Math.round(totalSec / 60));
  const testId = `test-${Date.now().toString(36)}`;
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  const weakTopics = Array.from(
    new Set(evaluated.filter((e) => !e.isCorrect).map((e) => e.topic))
  );
  const aiSummary = scorePct >= 80 ? `Strong ${scorePct}% assessment score (${correctCount}/${totalQuestions}). ${weakTopics.length > 0 ? `Review ${weakTopics.slice(0, 2).join(", ")} to reach 100% mastery.` : "All tested concepts mastered cleanly."}` : `Scored ${scorePct}% (${correctCount}/${totalQuestions}). SkillGrow recommends prioritizing ${weakTopics.slice(0, 2).join(" and ") || "core fundamentals"} in your adaptive roadmap.`;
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
    difficulty: "Intermediate",
    ai_summary: aiSummary
  });
  const skillAdjustments = /* @__PURE__ */ new Map();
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
      explanation: q.explanation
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
    notes: `Completed test: ${title} (${scorePct}%)`
  });
  saveStore();
  const dashboard = buildDashboardPayload(studentRow.id);
  const latestReport = dashboard?.testAnalytics.reports.find((r) => r.id === testId) ?? null;
  res.status(201).json({
    testReport: latestReport,
    dashboard
  });
});
app.post("/api/students/:studentId/ai-coach", async (req, res) => {
  const student = getStudent(req.params.studentId);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const { apiKey } = req.body;
  const skills = getStudentSkills(student.id);
  const testAnalytics = buildTestAnalytics(student.id);
  const result = await generateOptionalGeminiInsight(student, skills, testAnalytics, apiKey);
  res.json(result);
});
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});
if (!process.env.VERCEL) {
  const distDir = path2.resolve(process.cwd(), "dist");
  if (fs2.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path2.join(distDir, "index.html"));
    });
  }
}
function isExecutedDirectly() {
  if (process.env.VERCEL || !process.argv[1]) return false;
  try {
    return path2.resolve(process.argv[1]) === path2.resolve(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}
if (isExecutedDirectly()) {
  const port = Number(process.env.PORT) || 3001;
  app.listen(port, "0.0.0.0", () => {
    console.log(`SkillGrow API server running on http://localhost:${port}`);
  });
}
var index_default = app;
export {
  app,
  buildDashboardPayload,
  index_default as default
};
