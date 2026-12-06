import type {
  CustomizedLearningPath,
  LearningPathStep,
  LearningResource,
  LearningStyle,
  RecommendedResource,
  Student,
  StudentSkill,
  TestAnalyticsOverview,
} from '../shared/types.ts';

const STYLE_FORMAT_BONUS: Record<LearningStyle, Record<string, number>> = {
  'Hands-on': { 'Interactive Lab': 10, 'Practice Set': 8, Project: 6, Video: 3, Article: 2 },
  'Project-based': { Project: 10, 'Interactive Lab': 8, 'Practice Set': 5, Video: 3, Article: 2 },
  Visual: { Video: 10, 'Interactive Lab': 7, Project: 5, 'Practice Set': 3, Article: 2 },
  'Theory-first': { Article: 10, Video: 7, 'Practice Set': 6, 'Interactive Lab': 4, Project: 3 },
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function difficultyFitScore(mastery: number, difficulty: string): { score: number; reason?: string } {
  if (difficulty === 'Beginner') {
    if (mastery < 55) return { score: 10, reason: 'Matches your current foundational level' };
    if (mastery < 72) return { score: 4 };
    return { score: -8 };
  }
  if (difficulty === 'Intermediate') {
    if (mastery >= 42 && mastery <= 82) return { score: 11, reason: 'Right-sized challenge for your current mastery' };
    if (mastery < 42) return { score: 2 };
    return { score: 5 };
  }
  // Advanced
  if (mastery >= 65) return { score: 11, reason: 'Pushes you into advanced mastery territory' };
  if (mastery >= 50) return { score: 4 };
  return { score: -12 };
}

export function generateRecommendations(
  student: Student,
  skills: StudentSkill[],
  resources: LearningResource[],
  testAnalytics: TestAnalyticsOverview
): RecommendedResource[] {
  const skillMap = new Map(skills.map((s) => [s.skillId, s]));
  const testTopicMap = new Map<string, { accuracyPct: number; attempts: number }>();
  for (const t of [...testAnalytics.weakestTopics, ...testAnalytics.strongestTopics]) {
    testTopicMap.set(t.skillId, { accuracyPct: t.accuracyPct, attempts: t.attempts });
  }
  const normalizedInterests = student.interests.map((i) => i.toLowerCase());

  const scored: RecommendedResource[] = [];

  for (const res of resources) {
    if (res.status === 'completed') continue;

    const skill = skillMap.get(res.skillId);
    const mastery = skill?.mastery ?? 50;
    const gap = skill ? Math.max(0, skill.targetMastery - skill.mastery) : 20;
    const reasons: string[] = [];

    // 1. Skill gap urgency (0..36)
    const gapScore = clamp((gap / 40) * 34, 4, 36);
    if (gap >= 20) {
      reasons.push(`Closes a ${Math.round(gap)}-point skill gap in ${res.skillName}`);
    } else if (gap > 0) {
      reasons.push(`Advances ${res.skillName} toward your ${skill?.targetMastery}% target`);
    }

    // 2. Test performance boost (0..24)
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

    // 3. Interest alignment (0..18)
    const matchingInterests = res.tags.filter((tag) =>
      normalizedInterests.some(
        (interest) =>
          tag.toLowerCase().includes(interest) || interest.includes(tag.toLowerCase())
      )
    );
    const interestScore = clamp(matchingInterests.length * 7, 0, 18);
    if (matchingInterests.length > 0) {
      reasons.push(`Aligned with your interest in ${matchingInterests.slice(0, 2).join(' & ')}`);
    }

    // 4. Learning style fit (0..10)
    const styleScore = STYLE_FORMAT_BONUS[student.learningStyle]?.[res.format] ?? 5;
    if (styleScore >= 8) {
      reasons.push(`${res.format} format fits your ${student.learningStyle} learning style`);
    }

    // 5. Difficulty & prerequisite readiness
    const diffFit = difficultyFitScore(mastery, res.difficulty);
    if (diffFit.reason) reasons.push(diffFit.reason);

    const unmetPrereqs = res.prerequisites.filter((pid) => (skillMap.get(pid)?.mastery ?? 0) < 48);
    const prereqPenalty = unmetPrereqs.length * -10;

    // 6. Continuity bonus if already started
    const continuityBonus = res.status === 'in_progress' ? 8 : 0;
    if (res.status === 'in_progress') {
      reasons.unshift(`Resume where you left off (${Math.round(res.progressPct)}% complete)`);
    }

    const rawTotal = gapScore + perfScore + interestScore + styleScore + diffFit.score + prereqPenalty + continuityBonus;
    const matchScore = clamp(Math.round(rawTotal), 42, 99);

    let priority: RecommendedResource['priority'] = 'Next Step';
    if ((testPerf && testPerf.accuracyPct < 70) || gap >= 26) {
      priority = 'Critical Gap';
    } else if (gap >= 16 || res.status === 'in_progress') {
      priority = 'High Impact';
    } else if (matchingInterests.length > 0) {
      priority = 'Interest Boost';
    }

    const estimatedMasteryGain = clamp(
      Math.round((res.durationMins / 12) + (res.difficulty === 'Advanced' ? 4 : 2)),
      3,
      12
    );

    scored.push({
      resource: res,
      matchScore,
      priority,
      reasons: reasons.slice(0, 3),
      estimatedMasteryGain,
    });
  }

  return scored.sort((a, b) => b.matchScore - a.matchScore);
}

export function generateLearningPath(
  student: Student,
  skills: StudentSkill[],
  recommendations: RecommendedResource[],
  testAnalytics: TestAnalyticsOverview
): CustomizedLearningPath {
  const testMap = new Map(
    [...testAnalytics.weakestTopics, ...testAnalytics.strongestTopics].map((t) => [t.skillId, t])
  );

  // Rank skills by priority score: gap + test weakness + interest relevance
  const normalizedInterests = student.interests.map((i) => i.toLowerCase());
  const rankedSkills = [...skills]
    .map((skill) => {
      const testInfo = testMap.get(skill.skillId);
      const testPenalty = testInfo && testInfo.accuracyPct < 75 ? (80 - testInfo.accuracyPct) * 0.8 : 0;
      const interestBoost = normalizedInterests.some(
        (i) =>
          skill.skillName.toLowerCase().includes(i) ||
          skill.category.toLowerCase().includes(i) ||
          i.includes(skill.skillName.toLowerCase().split(' ')[0])
      )
        ? 12
        : 0;
      const urgency = skill.gap + testPenalty + interestBoost;
      return { skill, urgency, testInfo };
    })
    .filter((item) => item.skill.gap > 0 || item.urgency > 15)
    .sort((a, b) => b.urgency - a.urgency);

  const selectedSkills = rankedSkills.slice(0, 4);
  const steps: LearningPathStep[] = selectedSkills.map((item, idx) => {
    const { skill, testInfo } = item;
    const skillRecs = recommendations
      .filter((r) => r.resource.skillId === skill.skillId)
      .slice(0, 2);

    let phase: LearningPathStep['phase'] = 'Core Skill Acceleration';
    if (idx === 0 || skill.mastery < 58 || (testInfo && testInfo.accuracyPct < 70)) {
      phase = 'Foundation & Gap Repair';
    } else if (idx === selectedSkills.length - 1) {
      phase = 'Applied Mastery Project';
    }

    const totalMins = skillRecs.reduce((sum, r) => sum + r.resource.durationMins, 0) || 45;
    const rationaleParts: string[] = [];
    if (testInfo && testInfo.accuracyPct < 75) {
      rationaleParts.push(`Test diagnostics show ${testInfo.accuracyPct}% accuracy in ${skill.skillName}.`);
    }
    if (skill.gap > 0) {
      rationaleParts.push(`Closing a ${Math.round(skill.gap)}-point gap (${Math.round(skill.mastery)}% → ${Math.round(skill.targetMastery)}%).`);
    }
    rationaleParts.push(`Prioritizes ${student.learningStyle} modules matched to your track.`);

    return {
      stepNumber: idx + 1,
      phase,
      skillId: skill.skillId,
      skillName: skill.skillName,
      currentMastery: Math.round(skill.mastery),
      targetMastery: Math.round(skill.targetMastery),
      rationale: rationaleParts.join(' '),
      resources: skillRecs,
      estimatedHours: Number((totalMins / 60).toFixed(1)),
      milestoneCheck: `Complete ${skillRecs[0]?.resource.title ?? skill.skillName + ' drill'} and score ≥ 80% on a ${skill.skillName} Skill Check`,
      isCompleted: skill.mastery >= skill.targetMastery,
    };
  });

  const avgMastery = skills.reduce((s, sk) => s + sk.mastery, 0) / Math.max(1, skills.length);
  const avgTarget = skills.reduce((s, sk) => s + sk.targetMastery, 0) / Math.max(1, skills.length);
  const overallReadinessPct = clamp(Math.round((avgMastery / Math.max(1, avgTarget)) * 100), 10, 100);
  const estimatedTotalHours = Number(
    steps.reduce((acc, st) => acc + st.estimatedHours, 0).toFixed(1)
  );

  const primaryFocus = steps[0]?.skillName ?? 'Core Skills';
  const secondaryFocus = steps[1]?.skillName ?? 'Applied Projects';

  return {
    studentId: student.id,
    pathTitle: `${student.track} — Adaptive Roadmap`,
    generatedAt: new Date().toISOString(),
    aiMode: 'SkillGrow Adaptive Engine',
    overallReadinessPct,
    estimatedTotalHours,
    focusSummary: `Based on your ${student.learningStyle} preference, recent test accuracy (${testAnalytics.latestScorePct}% latest), and skill gaps, SkillGrow sequences ${primaryFocus} first before accelerating into ${secondaryFocus}.`,
    steps,
  };
}

export async function generateOptionalGeminiInsight(
  student: Student,
  skills: StudentSkill[],
  testAnalytics: TestAnalyticsOverview,
  apiKey?: string
): Promise<{ usedGemini: boolean; coachingNote: string }> {
  const key = apiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    const topGap = [...skills].sort((a, b) => b.gap - a.gap)[0];
    const weakest = testAnalytics.weakestTopics[0];
    return {
      usedGemini: false,
      coachingNote: `Adaptive Coach Insight: Focus your next 2 sessions on ${weakest ? weakest.skillName : topGap?.skillName ?? 'core fundamentals'} using ${student.learningStyle.toLowerCase()} modules. Closing your ${Math.round(topGap?.gap ?? 15)}-point gap here unlocks downstream capstone readiness.`,
    };
  }

  try {
    const prompt = [
      `You are SkillGrow's AI learning coach. Give a concise 3-sentence personalized study strategy for ${student.name}.`,
      `Track: ${student.track}. Learning style: ${student.learningStyle}. Interests: ${student.interests.join(', ')}.`,
      `Top skill gaps: ${[...skills]
        .sort((a, b) => b.gap - a.gap)
        .slice(0, 3)
        .map((s) => `${s.skillName} (${s.mastery}%/${s.targetMastery}%)`)
        .join('; ')}.`,
      `Latest test score: ${testAnalytics.latestScorePct}%, weakest test areas: ${testAnalytics.weakestTopics
        .slice(0, 2)
        .map((t) => `${t.skillName} ${t.accuracyPct}%`)
        .join(', ')}.`,
    ].join(' ');

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!resp.ok) {
      throw new Error(`Gemini HTTP ${resp.status}`);
    }
    const json = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error('Empty Gemini response');
    return { usedGemini: true, coachingNote: text };
  } catch {
    const topGap = [...skills].sort((a, b) => b.gap - a.gap)[0];
    return {
      usedGemini: false,
      coachingNote: `Adaptive Coach Insight: Prioritize ${topGap?.skillName ?? 'core gaps'} this week and pair practice sets with short timed assessments to lock in retention.`,
    };
  }
}
