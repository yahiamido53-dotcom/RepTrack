import { Workout, Exercise, AIProgressionAnalysis, ExerciseProgressionStat, MuscleGroup } from '../types';
import { syncAnalysisToCloud, saveLocalAnalyses, getLocalAnalyses } from '../lib/firebase';

// Helper to calculate estimated 1RM using Epley formula: Weight * (1 + Reps / 30)
export function calculate1RM(weight: number, reps: number): number {
  if (reps <= 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

// Fallback intelligent progressive overload analyzer if offline or API key missing
export function analyzeProgressLocally(
  workouts: Workout[],
  exercises: Exercise[]
): AIProgressionAnalysis {
  const sortedWorkouts = [...workouts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Map exercise history
  const exerciseLogs: Record<string, { weight: number; reps: number; date: string }[]> = {};
  
  sortedWorkouts.forEach(w => {
    w.exercises.forEach(we => {
      if (!exerciseLogs[we.exerciseId]) {
        exerciseLogs[we.exerciseId] = [];
      }
      // find max weight completed in this session
      const validSets = we.sets.filter(s => s.isCompleted && s.weight > 0);
      if (validSets.length > 0) {
        const heaviest = validSets.reduce((prev, curr) => (curr.weight > prev.weight ? curr : prev));
        exerciseLogs[we.exerciseId].push({
          weight: heaviest.weight,
          reps: heaviest.reps,
          date: w.date
        });
      }
    });
  });

  const progressiveTargets: ExerciseProgressionStat[] = [];
  const plateauWarnings: AIProgressionAnalysis['plateauWarnings'] = [];
  const keyStrengths: AIProgressionAnalysis['keyStrengths'] = [];

  let totalProgressionPoints = 0;
  let evaluatedCount = 0;

  exercises.forEach(ex => {
    const logs = exerciseLogs[ex.id] || [];
    if (logs.length === 0) return;

    evaluatedCount++;
    const currentLog = logs[0];
    const previousLog = logs[1] || logs[0];
    const currentMax = currentLog.weight;
    const prevMax = previousLog.weight;

    const diff = currentMax - prevMax;
    const percent = prevMax > 0 ? Math.round((diff / prevMax) * 100) : 0;

    let trend: ExerciseProgressionStat['trend'] = 'new';
    let recWeight = currentMax;
    let recReps = currentLog.reps >= 10 ? 8 : currentLog.reps + 2;
    let adviceAr = '';
    let adviceEn = '';

    if (logs.length === 1) {
      trend = 'new';
      recWeight = currentMax;
      recReps = currentLog.reps + 1;
      adviceAr = `أول تسجيل لهذا التمرين! استهدف إضافة 1-2 تكرار في الجلسة القادمة قبل زيادة الوزن.`;
      adviceEn = `First logged session! Aim for 1-2 more reps before bumping up the weight.`;
      totalProgressionPoints += 70;
    } else if (diff > 0) {
      trend = 'increasing';
      recWeight = currentMax + (ex.equipment === 'dumbbell' ? 2 : 2.5);
      recReps = 6;
      adviceAr = `تطور رائع! قمت بزيادة الوزن بمقدار +${diff} كجم. في المرة القادمة حاول الوصول لنفس الوزن بـ 8 تكرارات.`;
      adviceEn = `Great lift! Weight increased by +${diff}kg. Aim to stabilize this weight with 8 clean reps.`;
      totalProgressionPoints += 95;
      keyStrengths.push({
        ar: `زيادة ممتازة في وزن ${ex.nameAr} (+${diff} كجم)`,
        en: `Solid progression in ${ex.nameEn} (+${diff}kg)`
      });
    } else if (logs.length >= 3 && logs[0].weight === logs[1].weight && logs[1].weight === logs[2].weight) {
      trend = 'stalled';
      recWeight = currentMax;
      recReps = currentLog.reps + 2;
      adviceAr = `ثبات في الوزن لعدة جلسات. جرب تقنية Drop-Set أو زيادة التكرارات لكسر الثبات.`;
      adviceEn = `Weight plateaued across last sessions. Try adding +2 reps or drop-sets to break through.`;
      totalProgressionPoints += 45;
      plateauWarnings.push({
        exerciseName: ex.nameAr,
        ar: `ثبات وزن تمرين ${ex.nameAr} عند ${currentMax} كجم خلال الجلسات الأخيرة`,
        en: `Plateau in ${ex.nameEn} at ${currentMax}kg over recent sessions`,
        actionTipAr: `ركز على التحكم في النزول البطيء (3 ثوانٍ) أو أضف مجموعة دروب سيت أخيرة.`,
        actionTipEn: `Incorporate 3-second eccentric tempo or an end-of-set drop set.`
      });
    } else {
      trend = 'increasing';
      recWeight = currentMax + (currentLog.reps >= 10 ? 2.5 : 0);
      recReps = currentLog.reps >= 10 ? 6 : currentLog.reps + 1;
      adviceAr = `حافظ على ثبات الأداء واستهدف الوصول لـ 10 تكرارات نظيفة.`;
      adviceEn = `Keep strict form and aim to hit 10 clean reps before loading more.`;
      totalProgressionPoints += 80;
    }

    progressiveTargets.push({
      exerciseName: ex.nameAr,
      muscleGroup: ex.muscleGroup,
      currentMaxWeight: currentMax,
      previousMaxWeight: prevMax,
      weightGainPercentage: percent,
      trend,
      recommendedTargetWeight: recWeight,
      recommendedReps: recReps,
      coachAdviceAr: adviceAr,
      coachAdviceEn: adviceEn
    });
  });

  const overloadScore = evaluatedCount > 0 ? Math.min(100, Math.round(totalProgressionPoints / evaluatedCount)) : 75;
  let overloadStatus: AIProgressionAnalysis['overloadStatus'] = 'optimal';
  if (overloadScore >= 80) overloadStatus = 'optimal';
  else if (overloadScore >= 65) overloadStatus = 'moderate';
  else if (overloadScore >= 50) overloadStatus = 'plateau';
  else overloadStatus = 'fatigue_warning';

  if (keyStrengths.length === 0) {
    keyStrengths.push({
      ar: 'التزام رائع بتسجيل وتوثيق أوزانك بدقة',
      en: 'Great consistency in tracking your weights and reps'
    });
  }

  const totalVol = sortedWorkouts.reduce((sum, w) => sum + (w.totalVolume || 0), 0);

  return {
    id: 'analysis_' + Date.now(),
    userId: workouts[0]?.userId || 'guest',
    date: new Date().toISOString(),
    overloadStatus,
    overloadScore,
    totalWorkoutsAnalyzed: workouts.length,
    totalVolumeMonth: totalVol,
    keyStrengths,
    plateauWarnings,
    progressiveTargets,
    coachSummaryAr: `أداء ممتاز يا بطل! مؤشر الزيادة التدريجية (Progressive Overload) لديك يعادل ${overloadScore}%. تذكر دائماً أن البناء العضلي يعتمد على تحدي العضلة بأوزان متزايدة أو تكرارات أعلى مع الحفاظ على التكنيك الصحيح. راجع أهداف الجلسة القادمة وطبقها بدقة!`,
    coachSummaryEn: `Outstanding effort! Your progressive overload score is ${overloadScore}%. Hypertrophy requires constant stimulus through either adding weight or reps with pristine form. Check out your targeted numbers for the next session!`,
    recoveryAdviceAr: 'احرص على شرب 3-4 لتر ماء يومياً، وتناول 1.6-2.2 جم بروتين لكل كجم من وزن جسمك، مع نوم عميق 7-8 ساعات لتحقيق أقصى استشفاء للألياف العضلية.',
    recoveryAdviceEn: 'Maintain 3-4L of daily water intake, 1.6-2.2g of protein per kg of bodyweight, and 7-8 hours of sleep for peak muscle recovery and strength rebound.',
    createdAt: new Date().toISOString()
  };
}

export async function requestAIProgressionAnalysis(
  workouts: Workout[],
  exercises: Exercise[],
  userId: string,
  language: 'ar' | 'en' = 'ar'
): Promise<AIProgressionAnalysis> {
  if (workouts.length === 0) {
    throw new Error('No workouts available to analyze');
  }

  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workouts, exercises, language })
    });

    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        const aiData = json.data;
        const analysis: AIProgressionAnalysis = {
          id: 'analysis_' + Date.now(),
          userId,
          date: new Date().toISOString(),
          overloadStatus: aiData.overloadStatus || 'optimal',
          overloadScore: aiData.overloadScore || 85,
          totalWorkoutsAnalyzed: workouts.length,
          totalVolumeMonth: workouts.reduce((sum, w) => sum + (w.totalVolume || 0), 0),
          keyStrengths: aiData.keyStrengths || [],
          plateauWarnings: aiData.plateauWarnings || [],
          progressiveTargets: aiData.progressiveTargets || [],
          coachSummaryAr: aiData.coachSummaryAr || '',
          coachSummaryEn: aiData.coachSummaryEn || '',
          recoveryAdviceAr: aiData.recoveryAdviceAr || '',
          recoveryAdviceEn: aiData.recoveryAdviceEn || '',
          createdAt: new Date().toISOString()
        };

        // Save to cloud & local
        const localList = getLocalAnalyses();
        saveLocalAnalyses([analysis, ...localList]);
        if (userId && !userId.startsWith('guest')) {
          await syncAnalysisToCloud(analysis, userId);
        }

        return analysis;
      }
    }
  } catch (e) {
    console.warn('AI API network call failed, switching to local progressive overload engine:', e);
  }

  // Fallback to local science-based progressive overload calculation
  const localAnalysis = analyzeProgressLocally(workouts, exercises);
  localAnalysis.userId = userId;

  const localList = getLocalAnalyses();
  saveLocalAnalyses([localAnalysis, ...localList]);
  if (userId && !userId.startsWith('guest')) {
    await syncAnalysisToCloud(localAnalysis, userId);
  }

  return localAnalysis;
}
