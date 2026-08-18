import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Exercise, Workout } from '../types';
import { X, Trophy, TrendingUp, Calendar, Hash, Dumbbell, Trash2 } from 'lucide-react';

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  workouts: Workout[];
  isOpen: boolean;
  onClose: () => void;
  onDeleteCustom?: (id: string) => void;
}

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  workouts,
  isOpen,
  onClose,
  onDeleteCustom
}) => {
  const { t, language } = useLanguage();

  if (!isOpen || !exercise) return null;

  // Find all historical sets for this exercise across all logged workouts
  const historyLogs: { date: string; sets: { setNumber: number; weight: number; reps: number }[]; maxWeight: number }[] = [];

  workouts.forEach((w) => {
    const we = w.exercises.find((e) => e.exerciseId === exercise.id);
    if (we) {
      const validSets = we.sets.filter((s) => s.isCompleted && s.weight > 0);
      if (validSets.length > 0) {
        const maxW = Math.max(...validSets.map((s) => s.weight));
        historyLogs.push({
          date: w.date,
          sets: validSets.map((s) => ({ setNumber: s.setNumber, weight: s.weight, reps: s.reps })),
          maxWeight: maxW
        });
      }
    }
  });

  // Sort newest first
  historyLogs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const displayName = language === 'ar' ? (exercise.nameAr || exercise.nameEn) : (exercise.nameEn || exercise.nameAr);
  const secondaryName = language === 'ar' ? exercise.nameEn : exercise.nameAr;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#111] border border-[#222] rounded-3xl w-full max-w-lg p-6 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#222]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 text-[10px] font-black rounded-md bg-[#DFFF00]/10 text-[#DFFF00] border border-[#DFFF00]/30">
                {t[`muscle_${exercise.muscleGroup}` as keyof typeof t] || exercise.muscleGroup}
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-[#1A1A1A] border border-[#333] text-zinc-300">
                {t[`eq_${exercise.equipment}` as keyof typeof t] || exercise.equipment}
              </span>
              {exercise.isCustom && (
                <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  {language === 'ar' ? 'مخصص' : 'Custom'}
                </span>
              )}
            </div>
            <h3 className="text-xl font-black text-white">{displayName}</h3>
            {secondaryName && secondaryName !== displayName && (
              <p className="text-xs text-zinc-400 font-mono mt-0.5">{secondaryName}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#1A1A1A] border border-[#333] text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PR & Stats Highlights Bento Tiles */}
        <div className="grid grid-cols-2 gap-3 my-4">
          {/* Best PR */}
          <div className="p-4 rounded-2xl bg-[#1A1A1A] border border-[#333]">
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-black mb-1">
              <Trophy className="w-4 h-4" />
              <span>{t.bestPR}</span>
            </div>
            <div className="text-2xl font-black font-mono text-white">
              {exercise.personalRecord?.maxWeight || exercise.lastUsedWeight || 0}{' '}
              <span className="text-xs font-normal text-[#DFFF00]">{t.kg}</span>
            </div>
            {exercise.personalRecord?.repsAtMaxWeight && (
              <span className="text-[11px] text-zinc-400 font-semibold">
                {exercise.personalRecord.repsAtMaxWeight} {t.reps}
              </span>
            )}
          </div>

          {/* Estimated 1RM */}
          <div className="p-4 rounded-2xl bg-[#1A1A1A] border border-[#333]">
            <div className="flex items-center gap-1.5 text-[#DFFF00] text-xs font-black mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>{t.estimated1RM}</span>
            </div>
            <div className="text-2xl font-black font-mono text-white">
              {exercise.personalRecord?.estimated1RM || exercise.lastUsedWeight || 0}{' '}
              <span className="text-xs font-normal text-[#DFFF00]">{t.kg}</span>
            </div>
            <span className="text-[11px] text-zinc-500 font-bold uppercase">1 Rep Max</span>
          </div>
        </div>

        {/* Notes / Machine Settings */}
        {exercise.notes && (
          <div className="mb-4 p-3.5 rounded-2xl bg-[#0A0A0A] border border-[#222] text-xs text-zinc-300">
            <span className="font-black text-[#DFFF00] block mb-1">📌 {t.exerciseNotes}:</span>
            {exercise.notes}
          </div>
        )}

        {/* Historical Progress Log */}
        <div>
          <h4 className="text-xs font-bold text-zinc-300 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5 text-[#DFFF00]" />
            <span>{t.progressHistory} ({historyLogs.length})</span>
          </h4>

          {historyLogs.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 bg-[#0A0A0A] rounded-2xl border border-dashed border-[#222]">
              {t.noHistoryYet}
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {historyLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-[#0A0A0A] border border-[#222] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-zinc-400">
                      {new Date(log.date).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {log.sets.map((s, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-2 py-0.5 rounded-md bg-[#1A1A1A] border border-[#333] text-zinc-200 font-mono text-[10px] font-bold"
                        >
                          {s.weight}kg × {s.reps}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="font-mono font-black text-[#DFFF00] shrink-0">
                    Max {log.maxWeight} kg
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 pt-3 border-t border-[#222] flex items-center justify-between">
          {exercise.isCustom && onDeleteCustom && (
            <button
              onClick={() => {
                if (confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا الشكل المخصص؟' : 'Delete this custom exercise?')) {
                  onDeleteCustom(exercise.id);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-red-400 hover:bg-red-500/10 text-xs font-bold transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.deleteExercise}</span>
            </button>
          )}
          <div className="ml-auto">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#1A1A1A] hover:bg-[#222] border border-[#333] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
