import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Exercise, Workout, WorkoutExercise, WorkoutSet, MuscleGroup } from '../types';
import { soundEffects } from '../services/soundEffects';
import confetti from 'canvas-confetti';
import {
  PlusCircle,
  Check,
  Trash2,
  Timer,
  Trophy,
  Dumbbell,
  Sparkles,
  Flame,
  ArrowRight,
  Search,
  X,
  Copy,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface ActiveWorkoutProps {
  workout: Workout | null;
  onUpdateWorkout: (workout: Workout) => void;
  onFinishWorkout: (workout: Workout) => void;
  onCancelWorkout: () => void;
  availableExercises: Exercise[];
  onOpenAddCustomExercise: () => void;
  onOpenRestTimer: (seconds?: number) => void;
}

export const ActiveWorkout: React.FC<ActiveWorkoutProps> = ({
  workout,
  onUpdateWorkout,
  onFinishWorkout,
  onCancelWorkout,
  availableExercises,
  onOpenAddCustomExercise,
  onOpenRestTimer
}) => {
  const { t, language, isRTL } = useLanguage();
  const { userProfile } = useAuth();

  const [elapsedSeconds, setElapsedSeconds] = useState(workout?.durationSeconds || 0);
  const [isExercisePickerOpen, setIsExercisePickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'all'>('all');
  const [prBanner, setPrBanner] = useState<{ exerciseName: string; weight: number } | null>(null);

  // Timer counter
  useEffect(() => {
    if (!workout) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        // Periodic sync to parent
        if (next % 5 === 0 && workout) {
          onUpdateWorkout({ ...workout, durationSeconds: next });
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [workout]);

  if (!workout) return null;

  const formatDuration = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Add exercise to active session
  const addExercise = (exercise: Exercise) => {
    // Check if exercise already exists in active workout
    const exists = workout.exercises.find((e) => e.exerciseId === exercise.id);
    if (exists) {
      setIsExercisePickerOpen(false);
      return;
    }

    const prevWeight = exercise.lastUsedWeight || exercise.personalRecord?.maxWeight || 0;
    const prevReps = exercise.lastUsedReps || exercise.personalRecord?.repsAtMaxWeight || 8;

    const newExercise: WorkoutExercise = {
      exerciseId: exercise.id,
      exerciseNameAr: exercise.nameAr || exercise.nameEn,
      exerciseNameEn: exercise.nameEn || exercise.nameAr,
      muscleGroup: exercise.muscleGroup,
      equipment: exercise.equipment,
      notes: exercise.notes || '',
      restTimeSeconds: userProfile.defaultRestTime || 90,
      sets: [
        {
          id: 'set_' + Date.now() + '_1',
          setNumber: 1,
          weight: prevWeight,
          reps: prevReps,
          isCompleted: false,
          previousWeight: prevWeight > 0 ? prevWeight : undefined,
          previousReps: prevReps > 0 ? prevReps : undefined
        },
        {
          id: 'set_' + Date.now() + '_2',
          setNumber: 2,
          weight: prevWeight,
          reps: prevReps,
          isCompleted: false,
          previousWeight: prevWeight > 0 ? prevWeight : undefined,
          previousReps: prevReps > 0 ? prevReps : undefined
        },
        {
          id: 'set_' + Date.now() + '_3',
          setNumber: 3,
          weight: prevWeight,
          reps: prevReps,
          isCompleted: false,
          previousWeight: prevWeight > 0 ? prevWeight : undefined,
          previousReps: prevReps > 0 ? prevReps : undefined
        }
      ]
    };

    const updatedMuscles = Array.from(new Set([...workout.musclesTrained, exercise.muscleGroup]));
    onUpdateWorkout({
      ...workout,
      exercises: [...workout.exercises, newExercise],
      musclesTrained: updatedMuscles
    });

    setIsExercisePickerOpen(false);
  };

  // Remove exercise from workout
  const removeExercise = (exerciseId: string) => {
    const updated = workout.exercises.filter((e) => e.exerciseId !== exerciseId);
    onUpdateWorkout({ ...workout, exercises: updated });
  };

  // Add set to exercise
  const addSet = (exerciseId: string) => {
    const updated = workout.exercises.map((ex) => {
      if (ex.exerciseId === exerciseId) {
        const lastSet = ex.sets[ex.sets.length - 1];
        const newSet: WorkoutSet = {
          id: 'set_' + Date.now() + '_' + (ex.sets.length + 1),
          setNumber: ex.sets.length + 1,
          weight: lastSet ? lastSet.weight : 0,
          reps: lastSet ? lastSet.reps : 8,
          isCompleted: false,
          previousWeight: lastSet?.previousWeight,
          previousReps: lastSet?.previousReps
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      }
      return ex;
    });
    onUpdateWorkout({ ...workout, exercises: updated });
  };

  // Remove set
  const removeSet = (exerciseId: string, setId: string) => {
    const updated = workout.exercises.map((ex) => {
      if (ex.exerciseId === exerciseId) {
        const filtered = ex.sets.filter((s) => s.id !== setId);
        // re-index set numbers
        const reindexed = filtered.map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...ex, sets: reindexed };
      }
      return ex;
    });
    onUpdateWorkout({ ...workout, exercises: updated });
  };

  // Update set values
  const updateSet = (
    exerciseId: string,
    setId: string,
    field: keyof WorkoutSet,
    value: unknown
  ) => {
    const updated = workout.exercises.map((ex) => {
      if (ex.exerciseId === exerciseId) {
        const targetExerciseMeta = availableExercises.find((e) => e.id === exerciseId);
        const prevBestPR = targetExerciseMeta?.personalRecord?.maxWeight || targetExerciseMeta?.lastUsedWeight || 0;

        const updatedSets = ex.sets.map((s) => {
          if (s.id === setId) {
            const newSet = { ...s, [field]: value };

            // Check if marking completed
            if (field === 'isCompleted' && value === true) {
              soundEffects.playSetDone();
              // Check if broken personal record!
              if (newSet.weight > prevBestPR && prevBestPR > 0) {
                soundEffects.playPRFanfare();
                confetti({
                  particleCount: 80,
                  spread: 70,
                  origin: { y: 0.7 }
                });
                setPrBanner({
                  exerciseName: language === 'ar' ? ex.exerciseNameAr : ex.exerciseNameEn,
                  weight: newSet.weight
                });
                setTimeout(() => setPrBanner(null), 5000);
              }
              // Trigger rest timer
              onOpenRestTimer(ex.restTimeSeconds || userProfile.defaultRestTime || 90);
            }

            return newSet;
          }
          return s;
        });
        return { ...ex, sets: updatedSets };
      }
      return ex;
    });

    onUpdateWorkout({ ...workout, exercises: updated });
  };

  // Fast weight adjusters (+2.5, +5, copy)
  const adjustSetWeight = (exerciseId: string, setId: string, delta: number) => {
    const updated = workout.exercises.map((ex) => {
      if (ex.exerciseId === exerciseId) {
        const updatedSets = ex.sets.map((s) => {
          if (s.id === setId) {
            const nextWeight = Math.max(0, (s.weight || 0) + delta);
            return { ...s, weight: nextWeight };
          }
          return s;
        });
        return { ...ex, sets: updatedSets };
      }
      return ex;
    });
    onUpdateWorkout({ ...workout, exercises: updated });
  };

  // Calculate live stats
  let totalCompletedSets = 0;
  let totalSetsCount = 0;
  let liveVolume = 0;

  workout.exercises.forEach((ex) => {
    ex.sets.forEach((s) => {
      totalSetsCount++;
      if (s.isCompleted) {
        totalCompletedSets++;
        liveVolume += (s.weight || 0) * (s.reps || 0);
      }
    });
  });

  return (
    <div className="space-y-4 pb-24">
      {/* PR Celebration Alert */}
      {prBanner && (
        <div className="p-4 rounded-3xl bg-[#DFFF00] text-black text-sm font-black flex items-center justify-between shadow-[0_0_25px_rgba(223,255,0,0.5)] animate-bounce">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-black fill-current" />
            <span>
              {t.newPRAlert} ({prBanner.exerciseName} - {prBanner.weight} {t.kg})
            </span>
          </div>
          <button onClick={() => setPrBanner(null)} className="p-1 text-black/70 hover:text-black">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Workout Session Bento Header Card */}
      <div className="bg-[#111] border border-[#222] rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DFFF00] animate-ping" />
              <span className="text-xs font-black uppercase tracking-wider text-[#DFFF00]">
                {t.activeWorkout} / LIVE SESSION
              </span>
            </div>
            <input
              type="text"
              value={workout.title}
              onChange={(e) => onUpdateWorkout({ ...workout, title: e.target.value })}
              placeholder={t.workoutTitlePlaceholder}
              className="font-black text-xl sm:text-2xl text-white bg-transparent border-b border-[#333] focus:border-[#DFFF00] focus:outline-none w-full max-w-md pb-1 transition-colors"
            />
          </div>

          {/* Stopwatch & Live Volume Bar */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-3 rounded-2xl bg-[#1A1A1A] border border-[#333] text-center min-w-[90px]">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase tracking-wider">{t.timeElapsed}</span>
              <span className="text-lg font-black font-mono text-[#DFFF00]">
                {formatDuration(elapsedSeconds)}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-[#1A1A1A] border border-[#333] text-center min-w-[110px]">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase tracking-wider">{t.totalVolume}</span>
              <span className="text-lg font-black font-mono text-white">
                {Math.round(liveVolume)}{' '}
                <span className="text-xs font-normal text-[#DFFF00]">{t.kg}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick Exercise Add Bar */}
        <div className="mt-4 pt-4 border-t border-[#222] flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setIsExercisePickerOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black font-black text-xs shadow-[0_0_15px_rgba(223,255,0,0.3)] active:scale-95 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-black stroke-[2.5]" />
            <span>{t.addExerciseToWorkout}</span>
          </button>

          <button
            onClick={() => onOpenRestTimer(userProfile.defaultRestTime || 90)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#1A1A1A] hover:bg-[#252525] border border-[#333] text-zinc-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <Timer className="w-4 h-4 text-[#DFFF00]" />
            <span>{t.restTimer}</span>
          </button>
        </div>
      </div>

      {/* Exercises in active workout */}
      {workout.exercises.length === 0 ? (
        <div className="py-16 text-center bg-[#111] rounded-3xl border border-dashed border-[#333] p-6">
          <Dumbbell className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-black text-zinc-200 mb-1">
            {language === 'ar' ? 'الجلسة فارغة، أضف أول تمرين لتبدأ!' : 'Session is empty, add your first exercise!'}
          </h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto mb-4">
            {language === 'ar'
              ? 'اختر من مكتبة التمارين أو أضف شكلاً مخصصاً بالجهاز والوزن.'
              : 'Pick from library or create custom exercises.'}
          </p>
          <button
            onClick={() => setIsExercisePickerOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black font-black text-xs shadow-[0_0_15px_rgba(223,255,0,0.3)] active:scale-95 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>{t.addExerciseToWorkout}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {workout.exercises.map((ex, exIdx) => {
            const exerciseMeta = availableExercises.find((e) => e.id === ex.exerciseId);
            const lastWeight = exerciseMeta?.lastUsedWeight || exerciseMeta?.personalRecord?.maxWeight;
            const lastReps = exerciseMeta?.lastUsedReps || exerciseMeta?.personalRecord?.repsAtMaxWeight;
            const displayName = language === 'ar' ? ex.exerciseNameAr : ex.exerciseNameEn;

            return (
              <div
                key={ex.exerciseId}
                className="bg-[#111] border border-[#222] rounded-3xl p-5 sm:p-6 shadow-xl relative"
              >
                {/* Exercise Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 text-[10px] font-black rounded-md bg-[#DFFF00]/10 text-[#DFFF00] border border-[#DFFF00]/25 uppercase tracking-wider">
                        {t[`muscle_${ex.muscleGroup}` as keyof typeof t] || ex.muscleGroup}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-[#1A1A1A] border border-[#333] text-zinc-300">
                        {t[`eq_${ex.equipment}` as keyof typeof t] || ex.equipment}
                      </span>
                    </div>
                    <h3 className="font-black text-lg text-white tracking-tight">{displayName}</h3>
                  </div>

                  <button
                    onClick={() => removeExercise(ex.exerciseId)}
                    className="p-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title={t.deleteExerciseFromWorkout}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* THE MEMORY REMINDER PILL: "Last Time You Lifted..." */}
                <div className="mb-4 p-3 rounded-2xl bg-[#1A1A1A] border border-[#333] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-zinc-300">
                    <span className="text-sm text-[#DFFF00]">⚡</span>
                    <span className="font-bold text-zinc-400 uppercase tracking-wider text-[11px]">{t.lastTimeYouDid}</span>
                    {lastWeight ? (
                      <span className="font-mono font-black text-sm text-[#DFFF00]">
                        {lastWeight} {t.kg} × {lastReps || 8} {t.reps}
                      </span>
                    ) : (
                      <span className="text-zinc-500 italic">{t.noPreviousRecord}</span>
                    )}
                  </div>

                  {/* Notes about seat / setup */}
                  {ex.notes && (
                    <span className="text-[11px] text-zinc-400 italic">📌 {ex.notes}</span>
                  )}
                </div>

                {/* Sets Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-zinc-500 text-[11px] font-bold uppercase tracking-wider border-b border-[#222] pb-2">
                        <th className="text-center w-8 pb-2">{t.setShort}</th>
                        <th className="text-center w-24 pb-2">{t.prev}</th>
                        <th className="text-center pb-2">{t.weight} ({t.kg})</th>
                        <th className="text-center pb-2">{t.reps}</th>
                        <th className="text-center w-12 pb-2">{t.check}</th>
                        <th className="w-6 pb-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F1F1F]">
                      {ex.sets.map((s) => (
                        <tr
                          key={s.id}
                          className={`transition-colors ${
                            s.isCompleted ? 'bg-[#DFFF00]/5' : 'hover:bg-[#181818]'
                          }`}
                        >
                          {/* Set Number */}
                          <td className="py-2.5 text-center font-bold text-zinc-400">
                            {s.setNumber}
                          </td>

                          {/* Previous weight/reps reminder */}
                          <td className="py-2.5 text-center font-mono text-[11px] text-zinc-400 font-semibold">
                            {s.previousWeight ? `${s.previousWeight}kg × ${s.previousReps || 8}` : '-'}
                          </td>

                          {/* Weight Input with quick stepper buttons */}
                          <td className="py-2.5 px-1">
                            <div className="flex items-center justify-center gap-1.5">
                              <input
                                type="number"
                                step="0.5"
                                value={s.weight || ''}
                                onChange={(e) =>
                                  updateSet(
                                    ex.exerciseId,
                                    s.id,
                                    'weight',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                placeholder="0"
                                className="w-16 sm:w-20 px-2 py-1.5 rounded-xl bg-[#0A0A0A] border border-[#333] text-center font-mono font-black text-sm text-white focus:border-[#DFFF00] focus:outline-none"
                              />
                              {/* Quick +2.5 button */}
                              <button
                                type="button"
                                onClick={() => adjustSetWeight(ex.exerciseId, s.id, 2.5)}
                                className="hidden sm:inline-block px-2 py-1 rounded-lg bg-[#1A1A1A] hover:bg-[#252525] border border-[#333] text-[10px] font-bold text-zinc-300 transition-colors cursor-pointer"
                                title="+2.5 kg"
                              >
                                +2.5
                              </button>
                            </div>
                          </td>

                          {/* Reps Input */}
                          <td className="py-2.5 px-1 text-center">
                            <input
                              type="number"
                              value={s.reps || ''}
                              onChange={(e) =>
                                updateSet(
                                  ex.exerciseId,
                                  s.id,
                                  'reps',
                                  parseInt(e.target.value, 10) || 0
                                )
                              }
                              placeholder="8"
                              className="w-14 sm:w-16 px-2 py-1.5 rounded-xl bg-[#0A0A0A] border border-[#333] text-center font-mono font-black text-sm text-white focus:border-[#DFFF00] focus:outline-none"
                            />
                          </td>

                          {/* Completion Checkbox */}
                          <td className="py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                updateSet(ex.exerciseId, s.id, 'isCompleted', !s.isCompleted)
                              }
                              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                                s.isCompleted
                                  ? 'bg-[#DFFF00] text-black font-black shadow-[0_0_12px_rgba(223,255,0,0.5)]'
                                  : 'bg-[#1A1A1A] border border-[#333] text-zinc-400 hover:text-white hover:bg-[#252525]'
                              }`}
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                            </button>
                          </td>

                          {/* Delete Set */}
                          <td className="py-2.5 text-right rtl:text-left">
                            <button
                              type="button"
                              onClick={() => removeSet(ex.exerciseId, s.id)}
                              className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Add Set Button */}
                <div className="mt-4 pt-3 border-t border-[#222] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => addSet(ex.exerciseId)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] border border-[#333] text-zinc-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-[#DFFF00]" />
                    <span>{t.addSet}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenRestTimer(ex.restTimeSeconds || 90)}
                    className="text-[11px] font-bold text-zinc-400 hover:text-[#DFFF00] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Timer className="w-3.5 h-3.5" />
                    <span>{t.restTimer}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-t border-[#222] p-3 sm:p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onCancelWorkout}
              className="px-3.5 sm:px-4 py-2.5 rounded-2xl text-xs font-bold bg-[#1A1A1A] text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-[#333] transition-colors cursor-pointer"
            >
              {t.cancelWorkout}
            </button>
            <span className="text-xs text-zinc-400 font-mono font-bold hidden sm:inline">
              {totalCompletedSets} / {totalSetsCount} {t.setsCount}
            </span>
          </div>

          <button
            onClick={() => onFinishWorkout(workout)}
            className="flex items-center gap-2 px-7 sm:px-8 py-3 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black font-black text-sm shadow-[0_0_20px_rgba(223,255,0,0.35)] active:scale-95 transition-all cursor-pointer"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>{t.finishWorkout}</span>
          </button>
        </div>
      </div>

      {/* Exercise Picker Modal */}
      {isExercisePickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111] border border-[#333] rounded-3xl w-full max-w-lg p-6 shadow-2xl relative max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#222]">
              <h3 className="font-black text-lg text-white">{t.addExerciseToWorkout}</h3>
              <button
                onClick={() => setIsExercisePickerOpen(false)}
                className="p-2 rounded-xl bg-[#1A1A1A] text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Create Custom Shape */}
            <div className="my-3 flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#1A1A1A] border border-[#333]">
              <div className="text-xs text-zinc-300 font-bold">
                {language === 'ar' ? 'هل تريد شكل أو جهاز جديد غير موجود؟' : 'Need a custom exercise/machine?'}
              </div>
              <button
                onClick={() => {
                  setIsExercisePickerOpen(false);
                  onOpenAddCustomExercise();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#DFFF00] text-black font-black text-xs shrink-0 cursor-pointer shadow-sm"
              >
                {t.addNewExercise}
              </button>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-zinc-400 absolute top-1/2 -translate-y-1/2 right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchExercise}
                className="w-full py-2.5 px-9 rounded-2xl bg-[#0A0A0A] border border-[#333] text-white text-xs focus:border-[#DFFF00] focus:outline-none font-bold"
              />
            </div>

            {/* Exercises List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {availableExercises
                .filter((ex) => {
                  const s = searchQuery.toLowerCase().trim();
                  return (
                    !s ||
                    ex.nameAr?.toLowerCase().includes(s) ||
                    ex.nameEn?.toLowerCase().includes(s)
                  );
                })
                .map((ex) => {
                  const displayName = language === 'ar' ? (ex.nameAr || ex.nameEn) : (ex.nameEn || ex.nameAr);
                  const lastWeight = ex.lastUsedWeight || ex.personalRecord?.maxWeight;

                  return (
                    <button
                      key={ex.id}
                      onClick={() => addExercise(ex)}
                      className="w-full p-3.5 rounded-2xl bg-[#1A1A1A] hover:bg-[#252525] border border-[#262626] hover:border-[#DFFF00]/50 text-left rtl:text-right flex items-center justify-between transition-colors group cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="px-2 py-0.5 text-[9px] font-black rounded bg-[#DFFF00]/10 text-[#DFFF00] uppercase tracking-wider">
                            {t[`muscle_${ex.muscleGroup}` as keyof typeof t] || ex.muscleGroup}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-semibold">
                            {t[`eq_${ex.equipment}` as keyof typeof t] || ex.equipment}
                          </span>
                        </div>
                        <div className="font-black text-sm text-zinc-200 group-hover:text-[#DFFF00] transition-colors">
                          {displayName}
                        </div>
                      </div>

                      {lastWeight ? (
                        <div className="text-right rtl:text-left font-mono text-xs text-[#DFFF00] font-black">
                          {lastWeight} {t.kg}
                        </div>
                      ) : null}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
