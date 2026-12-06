import test from 'node:test';
import assert from 'node:assert/strict';
import { initSchema } from '../store.ts';
import { seedIfEmpty } from '../seed.ts';
import { buildDashboardPayload } from '../index.ts';
import { generateRecommendations, generateLearningPath } from '../aiEngine.ts';
import {
  createAuthSession,
  getStudentIdFromToken,
  hashPassword,
  verifyPassword,
} from '../auth.ts';

initSchema();
seedIfEmpty();

test('Dashboard payload builds complete student progress, AI paths, and reports', () => {
  const payload = buildDashboardPayload('maya-lin');
  assert.ok(payload, 'Expected maya-lin payload to exist');
  assert.equal(payload.student.name, 'Maya Lin');
  assert.ok(payload.skills.length >= 8, 'Expected at least 8 tracked skills');
  assert.ok(payload.recommendations.length > 0, 'Expected personalized recommendations');
  assert.ok(payload.learningPath.steps.length >= 3, 'Expected multi-step customized learning path');

  // Weekly report validations
  assert.equal(payload.weeklyReport.dailyBreakdown.length, 7);
  assert.ok(payload.weeklyReport.totalHours >= 0);
  assert.ok(payload.weeklyReport.aiInsights.length >= 2);

  // Monthly report validations
  assert.equal(payload.monthlyReport.weeklyTrajectory.length, 4);
  assert.equal(payload.monthlyReport.dailyHeatmap.length, 30);
  assert.ok(payload.monthlyReport.categoryDistribution.length > 0);

  // Test analytics validations
  assert.ok(payload.testAnalytics.totalTests >= 3);
  assert.ok(payload.testAnalytics.reports[0].questions.length > 0);
  assert.ok(payload.testAnalytics.weakestTopics.length > 0);
});

test('AI recommendations prioritize weak test skills and learning style fit', () => {
  const payload = buildDashboardPayload('maya-lin');
  assert.ok(payload);

  const recs = generateRecommendations(
    payload.student,
    payload.skills,
    payload.resources,
    payload.testAnalytics
  );
  assert.ok(recs[0].matchScore >= recs[recs.length - 1].matchScore, 'Recommendations must be sorted descending');
  assert.ok(recs[0].reasons.length > 0, 'Each recommendation must include explainable reasons');

  const path = generateLearningPath(
    payload.student,
    payload.skills,
    recs,
    payload.testAnalytics
  );
  assert.equal(path.steps[0].stepNumber, 1);
  assert.ok(path.estimatedTotalHours > 0);
});

test('Password hashing and session token verification work end-to-end', () => {
  const hashed = hashPassword('my-secret-pass');
  assert.equal(verifyPassword('my-secret-pass', hashed), true);
  assert.equal(verifyPassword('wrong-pass', hashed), false);

  const token = createAuthSession('maya-lin');
  assert.equal(getStudentIdFromToken(token), 'maya-lin');
  assert.equal(getStudentIdFromToken('nonexistent-token'), null);

  const payload = buildDashboardPayload('maya-lin');
  assert.ok(payload?.student.inviteCode, 'Expected student inviteCode to be populated');
  assert.ok(Array.isArray(payload?.friends), 'Expected friends array on payload');
});
