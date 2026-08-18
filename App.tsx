import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { Navigation, TabType } from './components/Navigation';
import { ActiveWorkout } from './components/ActiveWorkout';
import { ExercisesList } from './components/ExercisesList';
import { AddExerciseModal } from './components/AddExerciseModal';
import { ExerciseDetailModal } from './components/ExerciseDetailModal';
import { AiAnalysisView } from './components/AiAnalysisView';
import { WorkoutHistoryView } from './components/WorkoutHistoryView';
import { RestTimerModal } from './components/RestTimerModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';

import { DEFAULT_EXERCISES } from './data/defaultExercises';
import { Exercise, Workout, AIProgressionAnalysis } from './types';
import {
  getLocalWorkouts,
  saveLocalWorkouts,
  getLocalCustomExercises,
  saveLocalCustomExercises,
  getLocalAnalyses,
  saveLocalAnalyses,
  syncWorkoutToCloud,
  deleteWorkoutFromCloud,
  syncCustomExerciseToCloud,
  deleteCustomExerciseFromCloud
} from './lib/firebase';
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy
} from 'firebase/firestore';
import { db } from './lib/firebase';
import {
  Dumbbell,
  PlayCircle,
  Sparkles,
  PlusCircle,
  Trophy,
  History,
  Timer,
  CheckCircle,
  ArrowRight,
  Flame
} from 'lucide-react';

const SEED_WORKOUTS: Workout[] = [
  {
    id: 'sample_workout_1',
    userId: 'seed_user',
    title: 'تمرين صدر وترايسبس (Chest & Triceps)',
    date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    durationSeconds: 3120, // 52 mins
    totalVolume: 5620,
    totalSets: 12,
    totalReps: 96,
    musclesTrained: ['chest', 'triceps'],
    prBrokenCount: 1,
    unit: 'kg',
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    exercises: [
      {
        exerciseId: 'def_bench_press',
        exerciseNameAr: 'بنش بريس بار مستوي',
        exerciseNameEn: 'Barbell Bench Press',
        muscleGroup: 'chest',
        equipment: 'barbell',
        sets: [
          { id: 's1', setNumber: 1, weight: 70, reps: 10, isCompleted: true },
          { id: 's2', setNumber: 2, weight: 75, reps: 8, isCompleted: true },
          { id: 's3', setNumber: 3, weight: 80, reps: 6, isCompleted: true, isPR: true }
        ]
      },
      {
        exerciseId: 'def_incline_db_press',
        exerciseNameAr: 'تجميع دمبل بنش عالي (صدر علوي)',
        exerciseNameEn: 'Incline Dumbbell Press',
        muscleGroup: 'chest',
        equipment: 'dumbbell',
        sets: [
          { id: 's4', setNumber: 1, weight: 24, reps: 10, isCompleted: true },
          { id: 's5', setNumber: 2, weight: 26, reps: 8, isCompleted: true },
          { id: 's6', setNumber: 3, weight: 28, reps: 8, isCompleted: true }
        ]
      },
      {
        exerciseId: 'def_tricep_rope_pushdown',
        exerciseNameAr: 'ترايسبس بالحبل كيبل لأسفل',
        exerciseNameEn: 'Tricep Rope Pushdown',
        muscleGroup: 'triceps',
        equipment: 'cable',
        sets: [
          { id: 's7', setNumber: 1, weight: 30, reps: 12, isCompleted: true },
          { id: 's8', setNumber: 2, weight: 35, reps: 10, isCompleted: true },
          { id: 's9', setNumber: 3, weight: 35, reps: 10, isCompleted: true }
        ]
      }
    ]
  },
  {
    id: 'sample_workout_2',
    userId: 'seed_user',
    title: 'تمرين ظهر وبايسبس (Back & Biceps)',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    durationSeconds: 2880, // 48 mins
    totalVolume: 6100,
    totalSets: 12,
    totalReps: 102,
    musclesTrained: ['back', 'biceps'],
    prBrokenCount: 2,
    unit: 'kg',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    exercises: [
      {
        exerciseId: 'def_lat_pulldown',
        exerciseNameAr: 'سحب عالي واسع (Lat Pulldown)',
        exerciseNameEn: 'Wide-Grip Lat Pulldown',
        muscleGroup: 'back',
        equipment: 'cable',
        sets: [
          { id: 's10', setNumber: 1, weight: 55, reps: 10, isCompleted: true },
          { id: 's11', setNumber: 2, weight: 60, reps: 8, isCompleted: true },
          { id: 's12', setNumber: 3, weight: 65, reps: 8, isCompleted: true, isPR: true }
        ]
      },
      {
        exerciseId: 'def_seated_cable_row',
        exerciseNameAr: 'سحب أرضي كيبل ضيق (Seated Row)',
        exerciseNameEn: 'Seated Cable Row',
        muscleGroup: 'back',
        equipment: 'cable',
        sets: [
          { id: 's13', setNumber: 1, weight: 50, reps: 10, isCompleted: true },
          { id: 's14', setNumber: 2, weight: 55, reps: 10, isCompleted: true },
          { id: 's15', setNumber: 3, weight: 60, reps: 8, isCompleted: true }
        ]
      },
      {
        exerciseId: 'def_ez_bar_curl',
        exerciseNameAr: 'مرجحة بايسبس بالبار الزجزاج',
        exerciseNameEn: 'EZ Bar Bicep Curl',
        muscleGroup: 'biceps',
        equipment: 'barbell',
        sets: [
          { id: 's16', setNumber: 1, weight: 25, reps: 10, isCompleted: true },
          { id: 's17', setNumber: 2, weight: 30, reps: 8, isCompleted: true },
          { id: 's18', setNumber: 3, weight: 30, reps: 8, isCompleted: true }
        ]
      }
    ]
  }
];

function MainApp() {
  const { t, language } = useLanguage();
  const { user, isGuest } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('workout');
  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    const local = getLocalWorkouts();
    return local.length > 0 ? local : SEED_WORKOUTS;
  });

  const [customExercises, setCustomExercises] = useState<Exercise[]>(() => {
    return getLocalCustomExercises();
  });

  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(() => {
    try {
      const draft = localStorage.getItem('reptrack_active_workout_draft');
      return draft ? JSON.parse(draft) : null;
    } catch {
      return null;
    }
  });

  const [latestAnalysis, setLatestAnalysis] = useState<AIProgressionAnalysis | null>(() => {
    const localAnalyses = getLocalAnalyses();
    return localAnalyses.length > 0 ? localAnalyses[0] : null;
  });

  // Modals state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAddExerciseModalOpen, setIsAddExerciseModalOpen] = useState(false);
  const [selectedExerciseForDetail, setSelectedExerciseForDetail] = useState<Exercise | null>(null);
  const [restTimerConfig, setRestTimerConfig] = useState<{ isOpen: boolean; duration: number }>({
    isOpen: false,
    duration: 90
  });

  // Combine Default Exercises + Custom Exercises + update their last used weight based on historical workouts
  const allExercises: Exercise[] = React.useMemo(() => {
    const combined = [...customExercises, ...DEFAULT_EXERCISES];

    // Compute latest used weight and PR per exercise from workouts
    return combined.map((ex) => {
      let latestWeight = ex.lastUsedWeight;
      let latestReps = ex.lastUsedReps;
      let latestDate = ex.lastUsedDate;
      let maxWeight = ex.personalRecord?.maxWeight || 0;
      let repsAtMax = ex.personalRecord?.repsAtMaxWeight || 0;

      workouts.forEach((w) => {
        const we = w.exercises?.find((e) => e.exerciseId === ex.id);
        if (we) {
          const completedSets = we.sets.filter((s) => s.isCompleted && s.weight > 0);
          if (completedSets.length > 0) {
            const lastSet = completedSets[completedSets.length - 1];
            if (!latestDate || new Date(w.date) > new Date(latestDate)) {
              latestWeight = lastSet.weight;
              latestReps = lastSet.reps;
              latestDate = w.date;
            }
            completedSets.forEach((s) => {
              if (s.weight > maxWeight) {
                maxWeight = s.weight;
                repsAtMax = s.reps;
              }
            });
          }
        }
      });

      return {
        ...ex,
        lastUsedWeight: latestWeight,
        lastUsedReps: latestReps,
        lastUsedDate: latestDate,
        personalRecord:
          maxWeight > 0
            ? {
                maxWeight,
                repsAtMaxWeight: repsAtMax,
                estimated1RM:
                  repsAtMax > 1 ? Math.round(maxWeight * (1 + repsAtMax / 30) * 10) / 10 : maxWeight,
                date: latestDate || new Date().toISOString()
              }
            : undefined
      };
    });
  }, [customExercises, workouts]);

  // Sync to Firestore when user is logged in
  useEffect(() => {
    if (user && !user.isAnonymous) {
      // Subscribe to workouts from Firestore
      try {
        const qWorkouts = query(collection(db, 'workouts'), where('userId', '==', user.uid));
        const unsubWorkouts = onSnapshot(qWorkouts, (snapshot) => {
          if (!snapshot.empty) {
            const cloudWorkouts: Workout[] = [];
            snapshot.forEach((doc) => {
              cloudWorkouts.push(doc.data() as Workout);
            });
            setWorkouts(cloudWorkouts);
            saveLocalWorkouts(cloudWorkouts);
          }
        });

        // Subscribe to custom exercises
        const qExercises = query(collection(db, 'exercises'), where('userId', '==', user.uid));
        const unsubExercises = onSnapshot(qExercises, (snapshot) => {
          if (!snapshot.empty) {
            const cloudEx: Exercise[] = [];
            snapshot.forEach((doc) => {
              cloudEx.push(doc.data() as Exercise);
            });
            setCustomExercises(cloudEx);
            saveLocalCustomExercises(cloudEx);
          }
        });

        // Subscribe to AI analyses
        const qAnalyses = query(collection(db, 'analyses'), where('userId', '==', user.uid));
        const unsubAnalyses = onSnapshot(qAnalyses, (snapshot) => {
          if (!snapshot.empty) {
            const cloudAnalyses: AIProgressionAnalysis[] = [];
            snapshot.forEach((doc) => {
              cloudAnalyses.push(doc.data() as AIProgressionAnalysis);
            });
            cloudAnalyses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setLatestAnalysis(cloudAnalyses[0]);
            saveLocalAnalyses(cloudAnalyses);
          }
        });

        return () => {
          unsubWorkouts();
          unsubExercises();
          unsubAnalyses();
        };
      } catch (err) {
        console.warn('Firestore subscription notice:', err);
      }
    }
  }, [user]);

  // Persist active workout draft
  const handleUpdateActiveWorkout = (updated: Workout) => {
    setActiveWorkout(updated);
    try {
      localStorage.setItem('reptrack_active_workout_draft', JSON.stringify(updated));
    } catch {}
  };

  // Start new workout
  const handleStartNewWorkout = (customTitle?: string) => {
    const newSession: Workout = {
      id: 'workout_' + Date.now(),
      userId: user?.uid || 'guest',
      title:
        customTitle ||
        (language === 'ar'
          ? `تمرين ${new Date().toLocaleDateString('ar-EG', { weekday: 'long' })}`
          : `Workout ${new Date().toLocaleDateString('en-US', { weekday: 'long' })}`),
      date: new Date().toISOString(),
      durationSeconds: 0,
      exercises: [],
      totalVolume: 0,
      totalSets: 0,
      totalReps: 0,
      musclesTrained: [],
      prBrokenCount: 0,
      unit: 'kg',
      createdAt: new Date().toISOString()
    };

    handleUpdateActiveWorkout(newSession);
    setActiveTab('workout');
  };

  // Finish and save workout
  const handleFinishWorkout = async (completedWorkout: Workout) => {
    let totalVol = 0;
    let totalSets = 0;
    let totalReps = 0;
    let prCount = 0;
    const muscles: string[] = [];

    // Calculate final metrics
    completedWorkout.exercises.forEach((ex) => {
      if (!muscles.includes(ex.muscleGroup)) muscles.push(ex.muscleGroup);
      const exMeta = allExercises.find((e) => e.id === ex.exerciseId);
      const prevPR = exMeta?.personalRecord?.maxWeight || 0;

      ex.sets.forEach((s) => {
        if (s.isCompleted) {
          totalSets++;
          totalReps += s.reps || 0;
          totalVol += (s.weight || 0) * (s.reps || 0);
          if (s.weight > prevPR && prevPR > 0) {
            prCount++;
          }
        }
      });
    });

    const finalWorkout: Workout = {
      ...completedWorkout,
      totalVolume: Math.round(totalVol),
      totalSets,
      totalReps,
      prBrokenCount: prCount,
      musclesTrained: muscles as any,
      userId: user?.uid || 'guest'
    };

    const nextWorkouts = [finalWorkout, ...workouts.filter((w) => w.id !== finalWorkout.id)];
    setWorkouts(nextWorkouts);
    saveLocalWorkouts(nextWorkouts);

    // Save to Firestore
    if (user && !user.isAnonymous) {
      await syncWorkoutToCloud(finalWorkout, user.uid);
    }

    // Clear active draft
    setActiveWorkout(null);
    localStorage.removeItem('reptrack_active_workout_draft');

    setActiveTab('history');
  };

  const handleCancelWorkout = () => {
    if (confirm(t.confirmCancelWorkout)) {
      setActiveWorkout(null);
      localStorage.removeItem('reptrack_active_workout_draft');
    }
  };

  // Delete workout
  const handleDeleteWorkout = async (id: string) => {
    const filtered = workouts.filter((w) => w.id !== id);
    setWorkouts(filtered);
    saveLocalWorkouts(filtered);
    if (user && !user.isAnonymous) {
      await deleteWorkoutFromCloud(id);
    }
  };

  // Add custom exercise
  const handleCustomExerciseAdded = (newEx: Exercise) => {
    const updated = [newEx, ...customExercises];
    setCustomExercises(updated);
    saveLocalCustomExercises(updated);
  };

  // Delete custom exercise
  const handleDeleteCustomExercise = async (id: string) => {
    const filtered = customExercises.filter((e) => e.id !== id);
    setCustomExercises(filtered);
    saveLocalCustomExercises(filtered);
    if (user && !user.isAnonymous) {
      await deleteCustomExerciseFromCloud(id);
    }
  };

  // Import backup
  const handleImportBackup = (data: { workouts: Workout[]; exercises: Exercise[] }) => {
    if (data.workouts) {
      setWorkouts(data.workouts);
      saveLocalWorkouts(data.workouts);
    }
    if (data.exercises) {
      setCustomExercises(data.exercises);
      saveLocalCustomExercises(data.exercises);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col font-sans selection:bg-[#DFFF00] selection:text-black">
      {/* Top Navbar */}
      <Header
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
      />

      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col md:flex-row">
        {/* Navigation Tabs */}
        <Navigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          hasActiveWorkout={!!activeWorkout}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-5xl mx-auto w-full">
          {/* TAB 1: WORKOUT (Active workout or Start new Bento Dashboard) */}
          {activeTab === 'workout' && (
            <div>
              {activeWorkout ? (
                <ActiveWorkout
                  workout={activeWorkout}
                  onUpdateWorkout={handleUpdateActiveWorkout}
                  onFinishWorkout={handleFinishWorkout}
                  onCancelWorkout={handleCancelWorkout}
                  availableExercises={allExercises}
                  onOpenAddCustomExercise={() => setIsAddExerciseModalOpen(true)}
                  onOpenRestTimer={(sec) => setRestTimerConfig({ isOpen: true, duration: sec || 90 })}
                />
              ) : (
                /* Workout Launcher Bento Grid Screen */
                <div className="space-y-4">
                  {/* Row 1: Top Bento Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Bento Tile 1 (Span 8): AI Progress Analysis & Strength Curve */}
                    <div className="md:col-span-8 bg-[#111] border border-[#222] rounded-3xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                          <div>
                            <h2 className="text-base sm:text-lg font-black flex items-center gap-2 text-white">
                              <span className="text-[#DFFF00]">✦</span>
                              <span>{language === 'ar' ? 'تحليل تطور الأوزان بالذكاء الاصطناعي' : 'AI Progress Analysis'}</span>
                            </h2>
                            <p className="text-xs text-zinc-400 mt-0.5">
                              {language === 'ar'
                                ? 'تحليل مسار القوة والتدرج بالأوزان خلال آخر التمارين'
                                : 'Analysis of your strength curve and overload index'}
                            </p>
                          </div>
                          <div className="flex gap-1.5 self-start sm:self-auto">
                            <span className="px-2.5 py-1 bg-[#1A1A1A] border border-[#333] rounded-lg text-[11px] font-bold text-zinc-300">
                              {language === 'ar' ? 'بنش بريس' : 'Bench'}
                            </span>
                            <span className="px-2.5 py-1 bg-[#1A1A1A] border border-[#333] rounded-lg text-[11px] font-bold text-zinc-300">
                              {language === 'ar' ? 'ديدليفت' : 'Deadlift'}
                            </span>
                            <button
                              onClick={() => setActiveTab('ai_coach')}
                              className="px-2.5 py-1 bg-[#DFFF00]/10 border border-[#DFFF00]/30 text-[#DFFF00] hover:bg-[#DFFF00]/20 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              {language === 'ar' ? 'فحص كامل ↗' : 'Full AI ↗'}
                            </button>
                          </div>
                        </div>

                        {/* Interactive Strength Curve Visual Bars */}
                        <div className="h-28 sm:h-32 flex items-end gap-2 pt-4 pb-2 px-1">
                          {[
                            { label: 'W1', weight: '75kg', pct: '45%', highlight: false },
                            { label: 'W2', weight: '80kg', pct: '55%', highlight: false },
                            { label: 'W3', weight: '82.5kg', pct: '62%', highlight: false },
                            { label: 'W4', weight: '87.5kg', pct: '74%', highlight: false },
                            { label: 'W5', weight: '92.5kg', pct: '86%', highlight: false },
                            { label: language === 'ar' ? 'اليوم' : 'Today', weight: '95kg', pct: '100%', highlight: true }
                          ].map((bar, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
                              <div
                                className={`w-full rounded-t-xl transition-all duration-300 relative ${
                                  bar.highlight
                                    ? 'bg-[#DFFF00] border-t-2 border-white shadow-[0_0_15px_rgba(223,255,0,0.4)]'
                                    : 'bg-[#DFFF00]/20 border-t-2 border-[#DFFF00]/50 hover:bg-[#DFFF00]/35'
                                }`}
                                style={{ height: bar.pct }}
                              >
                                <div
                                  className={`absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-mono whitespace-nowrap ${
                                    bar.highlight ? 'text-[#DFFF00] font-black' : 'text-zinc-400'
                                  }`}
                                >
                                  {bar.weight}
                                </div>
                              </div>
                              <span className="text-[10px] font-bold text-zinc-500 mt-1">{bar.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* AI Quote Banner */}
                      <div className="mt-3 pt-3 border-t border-[#222] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <p className="text-xs text-zinc-300 italic">
                          {language === 'ar'
                            ? '"معدل الزيادة التدريجية لديك ممتاز (+12%). احرص على التركيز في مرحلة النزول البطيء (Eccentric)."'
                            : '"Your progressive overload increased by 12%. Focus on strict eccentric tempo."'}
                        </p>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full self-start shrink-0">
                          AI Insight
                        </span>
                      </div>
                    </div>

                    {/* Bento Tile 2 (Span 4): Big Neon Start Workout Action */}
                    <div
                      onClick={() => handleStartNewWorkout()}
                      className="md:col-span-4 bg-[#DFFF00] text-black rounded-3xl p-6 flex flex-col justify-between group cursor-pointer hover:bg-[#cbff00] transition-all shadow-[0_0_20px_rgba(223,255,0,0.25)] active:scale-[0.98]"
                    >
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center shadow-md">
                          <PlayCircle className="w-7 h-7 text-[#DFFF00] fill-current" />
                        </div>
                        <span className="font-black text-4xl opacity-15 tracking-tight font-mono">GO</span>
                      </div>
                      <div className="mt-6">
                        <h3 className="text-2xl font-black uppercase leading-tight tracking-tight">
                          {language === 'ar' ? (
                            <>
                              ابدأ تمرين اليوم
                              <br />
                              <span className="text-base font-bold opacity-80">وسجل أوزانك فوراً</span>
                            </>
                          ) : (
                            <>
                              Start Workout
                              <br />
                              <span className="text-base font-bold opacity-80">Log Your Weights</span>
                            </>
                          )}
                        </h3>
                        <p className="text-xs mt-2 font-semibold opacity-75">
                          {language === 'ar'
                            ? 'نظام التذكير الفوري بآخر أوزان لعبتها'
                            : 'Auto-retrieves your last recorded weights'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Middle Bento Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4">
                    {/* Bento Tile 3 (Span 4): Latest PR Mini Tile */}
                    <div className="md:col-span-4 bg-[#1A1A1A] border border-[#333] rounded-3xl p-5 flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-500/20 border border-amber-500/30 rounded-2xl flex items-center justify-center shrink-0">
                        <Trophy className="w-6 h-6 text-amber-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
                          {t.statsTotalPRs} / LATEST PR
                        </p>
                        <p className="text-base font-black text-white mt-0.5 font-mono">
                          {allExercises.find((e) => e.personalRecord)?.nameAr || 'بنش بريس 80kg'}
                        </p>
                        <span className="text-[11px] text-emerald-400 font-bold">
                          {allExercises.filter((e) => e.personalRecord).length} {language === 'ar' ? 'أرقام قياسية مسجلة' : 'PRs Recorded'}
                        </span>
                      </div>
                    </div>

                    {/* Bento Tile 4 (Span 4): Quick Add Exercise */}
                    <button
                      onClick={() => setIsAddExerciseModalOpen(true)}
                      className="md:col-span-4 bg-[#1A1A1A] border border-[#333] hover:border-[#DFFF00]/50 rounded-3xl p-5 flex items-center justify-between text-left rtl:text-right transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#DFFF00]/10 border border-[#DFFF00]/30 rounded-2xl flex items-center justify-center shrink-0">
                          <PlusCircle className="w-6 h-6 text-[#DFFF00]" />
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
                            {language === 'ar' ? 'شكل جديد' : 'NEW EXERCISE'}
                          </p>
                          <p className="text-sm font-extrabold text-white group-hover:text-[#DFFF00] transition-colors">
                            {t.addNewExercise}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {language === 'ar' ? 'أضف أي جهاز أو حركة مخصصة' : 'Custom machines & free weights'}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-[#DFFF00] transition-colors rtl:rotate-180" />
                    </button>

                    {/* Bento Tile 5 (Span 4): Weekly Gym Streak */}
                    <div className="md:col-span-4 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-3xl p-5 flex items-center justify-between shadow-lg shadow-blue-900/30">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <Flame className="w-4 h-4 text-[#DFFF00]" />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-100">
                            {language === 'ar' ? 'النشاط الأسبوعي' : 'Weekly Tonnage'}
                          </span>
                        </div>
                        <p className="text-2xl font-black font-mono">
                          {Math.round(workouts.reduce((s, w) => s + (w.totalVolume || 0), 0))} <span className="text-xs font-bold opacity-80">{t.kg}</span>
                        </p>
                        <p className="text-[11px] text-blue-100/80">
                          {workouts.length} {t.statsTotalWorkouts}
                        </p>
                      </div>
                      <div className="text-center bg-black/20 p-2.5 rounded-2xl">
                        <span className="text-xl font-black block font-mono text-[#DFFF00]">⚡ PRO</span>
                        <span className="text-[9px] font-bold uppercase tracking-wider opacity-80">Overload</span>
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Bottom Bento Grid (Quick Routines & Smart Goals) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Bento Tile 6 (Span 7): Quick Workout Routines */}
                    <div className="md:col-span-7 bg-[#111] border border-[#222] rounded-3xl p-5 sm:p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                          <Dumbbell className="w-4 h-4 text-[#DFFF00]" />
                          <span>{language === 'ar' ? 'قوالب تمارين سريعة جاهزة' : 'Quick Workout Routines'}</span>
                        </h3>
                        <span className="text-[10px] text-zinc-500 font-bold">1-Click Launch</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { titleAr: 'صدر وترايسبس (Chest & Triceps)', titleEn: 'Chest & Triceps', icon: '💥', tag: 'Push' },
                          { titleAr: 'ظهر وبايسبس (Back & Biceps)', titleEn: 'Back & Biceps', icon: '⚡', tag: 'Pull' },
                          { titleAr: 'أرجل وأكتاف (Legs & Shoulders)', titleEn: 'Legs & Shoulders', icon: '🔥', tag: 'Lower' },
                          { titleAr: 'تمرين شامل (Full Body Power)', titleEn: 'Full Body Power', icon: '🚀', tag: 'Heavy' }
                        ].map((tpl, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleStartNewWorkout(language === 'ar' ? tpl.titleAr : tpl.titleEn)}
                            className="p-3 rounded-2xl bg-[#1A1A1A] border border-[#262626] hover:border-[#DFFF00]/60 text-left rtl:text-right flex items-center justify-between group transition-all cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-lg">{tpl.icon}</span>
                              <div>
                                <div className="font-extrabold text-xs text-zinc-200 group-hover:text-[#DFFF00] transition-colors">
                                  {language === 'ar' ? tpl.titleAr : tpl.titleEn}
                                </div>
                                <span className="text-[9px] font-bold text-zinc-500 uppercase">{tpl.tag}</span>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#DFFF00] transition-colors rtl:rotate-180" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Bento Tile 7 (Span 5): Overload Goal & Cloud Status */}
                    <div className="md:col-span-5 bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] border border-[#222] rounded-3xl p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between">
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#DFFF00]">
                            {language === 'ar' ? 'هدف الزيادة بالأوزان' : 'Progression Goal'}
                          </h4>
                          <span className="text-[10px] font-bold text-zinc-400 font-mono">85% Achieved</span>
                        </div>
                        <p className="text-xl font-black italic uppercase leading-tight text-white mb-3">
                          {language === 'ar' ? 'الوصول لـ 100KG بنش' : 'Road to 100KG Bench'}
                        </p>

                        <div className="w-full bg-white/10 h-2 rounded-full mb-2">
                          <div
                            className="bg-[#DFFF00] h-full rounded-full shadow-[0_0_15px_rgba(223,255,0,0.5)]"
                            style={{ width: '85%' }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-bold text-zinc-500 font-mono">
                          <span>85KG CURRENT</span>
                          <span>100KG GOAL</span>
                        </div>
                      </div>

                      <div className="relative z-10 mt-4 p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-zinc-300">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          <span className="text-[11px]">{user ? user.email || 'Cloud Active' : (language === 'ar' ? 'وضع الحفظ المحلي' : 'Local Storage Mode')}</span>
                        </div>
                        <button
                          onClick={() => setIsProfileModalOpen(true)}
                          className="text-[10px] font-bold text-[#DFFF00] hover:underline"
                        >
                          {language === 'ar' ? 'إعدادات ⚙️' : 'Settings ⚙️'}
                        </button>
                      </div>

                      <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-[#DFFF00]/5 rounded-full blur-3xl pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EXERCISES & SHAPES LIBRARY */}
          {activeTab === 'exercises' && (
            <ExercisesList
              exercises={allExercises}
              workouts={workouts}
              onOpenAddModal={() => setIsAddExerciseModalOpen(true)}
              onSelectExerciseDetail={(ex) => setSelectedExerciseForDetail(ex)}
              onAddExerciseToActiveWorkout={(ex) => {
                if (activeWorkout) {
                  const updated = {
                    ...activeWorkout,
                    exercises: [
                      ...activeWorkout.exercises,
                      {
                        exerciseId: ex.id,
                        exerciseNameAr: ex.nameAr,
                        exerciseNameEn: ex.nameEn,
                        muscleGroup: ex.muscleGroup,
                        equipment: ex.equipment,
                        sets: [
                          {
                            id: 'set_' + Date.now() + '_1',
                            setNumber: 1,
                            weight: ex.lastUsedWeight || 0,
                            reps: ex.lastUsedReps || 8,
                            isCompleted: false,
                            previousWeight: ex.lastUsedWeight,
                            previousReps: ex.lastUsedReps
                          }
                        ]
                      }
                    ]
                  };
                  handleUpdateActiveWorkout(updated);
                  setActiveTab('workout');
                } else {
                  handleStartNewWorkout();
                }
              }}
              hasActiveWorkout={!!activeWorkout}
            />
          )}

          {/* TAB 3: AI PROGRESSION COACH */}
          {activeTab === 'ai_coach' && (
            <AiAnalysisView
              workouts={workouts}
              exercises={allExercises}
              latestAnalysis={latestAnalysis}
              onAnalysisGenerated={(analysis) => setLatestAnalysis(analysis)}
              onOpenWorkout={() => setActiveTab('workout')}
            />
          )}

          {/* TAB 4: WORKOUT HISTORY */}
          {activeTab === 'history' && (
            <WorkoutHistoryView
              workouts={workouts}
              onDeleteWorkout={handleDeleteWorkout}
              onStartNewWorkout={() => handleStartNewWorkout()}
            />
          )}

          {/* TAB 5: PROFILE & SETTINGS */}
          {activeTab === 'profile' && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl">
              <UserProfileModal
                isOpen={true}
                onClose={() => setActiveTab('workout')}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                workouts={workouts}
                exercises={allExercises}
                onImportData={handleImportBackup}
              />
            </div>
          )}
        </main>
      </div>

      {/* Floating Rest Timer Button (if not already opened) */}
      {!restTimerConfig.isOpen && (
        <button
          onClick={() => setRestTimerConfig({ isOpen: true, duration: 90 })}
          className="fixed bottom-20 right-4 rtl:right-auto rtl:left-4 z-30 p-3.5 rounded-full bg-[#111] border border-[#333] text-[#DFFF00] shadow-[0_0_15px_rgba(223,255,0,0.25)] hover:border-[#DFFF00] transition-all active:scale-95 cursor-pointer"
          title={t.restTimer}
        >
          <Timer className="w-5 h-5" />
        </button>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onOpenAuth={() => {
          setIsProfileModalOpen(false);
          setIsAuthModalOpen(true);
        }}
        workouts={workouts}
        exercises={allExercises}
        onImportData={handleImportBackup}
      />

      <AddExerciseModal
        isOpen={isAddExerciseModalOpen}
        onClose={() => setIsAddExerciseModalOpen(false)}
        onExerciseAdded={handleCustomExerciseAdded}
      />

      <ExerciseDetailModal
        exercise={selectedExerciseForDetail}
        workouts={workouts}
        isOpen={!!selectedExerciseForDetail}
        onClose={() => setSelectedExerciseForDetail(null)}
        onDeleteCustom={handleDeleteCustomExercise}
      />

      <RestTimerModal
        isOpen={restTimerConfig.isOpen}
        onClose={() => setRestTimerConfig({ ...restTimerConfig, isOpen: false })}
        initialSeconds={restTimerConfig.duration}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </LanguageProvider>
  );
}
