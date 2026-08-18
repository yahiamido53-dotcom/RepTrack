import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Workout } from '../types';
import { Calendar, Clock, Flame, Dumbbell, Trash2, ChevronDown, ChevronUp, Trophy, ArrowRight } from 'lucide-react';

interface WorkoutHistoryViewProps {
  workouts: Workout[];
  onDeleteWorkout: (id: string) => void;
  onStartNewWorkout: () => void;
}

export const WorkoutHistoryView: React.FC<WorkoutHistoryViewProps> = ({
  workouts,
  onDeleteWorkout,
  onStartNewWorkout
}) => {
  const { t, language } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const sortedWorkouts = [...workouts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-5">
      {/* Header Bento Card */}
      <div className="bg-[#111] border border-[#222] rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center text-[#DFFF00]">
              <Calendar className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">{t.historyTitle}</h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400">{t.historySubtitle}</p>
        </div>

        <button
          onClick={onStartNewWorkout}
          className="px-5 py-2.5 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black font-black text-xs shadow-[0_0_15px_rgba(223,255,0,0.3)] active:scale-95 transition-all self-start sm:self-auto cursor-pointer"
        >
          {t.startWorkout}
        </button>
      </div>

      {sortedWorkouts.length === 0 ? (
        <div className="py-16 text-center bg-[#111] rounded-3xl border border-dashed border-[#333] p-6">
          <Dumbbell className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-base font-black text-zinc-200 mb-1">{t.emptyHistory}</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto mb-4">
            {language === 'ar'
              ? 'سجل تمارينك اليومية لتبني سجلاً قوياً يساعد الذكاء الاصطناعي في تحليل تدرج أوزانك.'
              : 'Log daily workouts to build an archive for AI progressive overload analysis.'}
          </p>
          <button
            onClick={onStartNewWorkout}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black font-black text-xs shadow-[0_0_15px_rgba(223,255,0,0.3)] transition-all cursor-pointer"
          >
            <span>{t.startWorkout}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedWorkouts.map((w) => {
            const isExpanded = expandedId === w.id;
            const formattedDate = new Date(w.date).toLocaleDateString(
              language === 'ar' ? 'ar-EG' : 'en-US',
              {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              }
            );

            const durationMinutes = Math.round((w.durationSeconds || 0) / 60);

            return (
              <div
                key={w.id}
                className="bg-[#111] border border-[#222] rounded-3xl overflow-hidden transition-all shadow-md hover:border-[#333]"
              >
                {/* Summary Header Row */}
                <div
                  onClick={() => toggleExpand(w.id)}
                  className="p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-[#DFFF00]">
                        {formattedDate}
                      </span>
                      {w.prBrokenCount && w.prBrokenCount > 0 ? (
                        <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/25 flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-amber-400" />
                          <span>{w.prBrokenCount} PR</span>
                        </span>
                      ) : null}
                    </div>

                    <h3 className="font-black text-base text-white">{w.title}</h3>

                    {/* Muscle Badges */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {w.musclesTrained?.map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-md bg-[#1A1A1A] border border-[#333] text-zinc-300 text-[10px] font-bold"
                        >
                          {t[`muscle_${m}` as keyof typeof t] || m}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Metrics & Expand toggle */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#222]">
                    <div className="flex items-center gap-3 text-xs">
                      {durationMinutes > 0 && (
                        <div className="flex items-center gap-1 text-zinc-400">
                          <Clock className="w-3.5 h-3.5 text-zinc-500" />
                          <span>{durationMinutes} {t.durationMin}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-[#DFFF00] font-mono font-black">
                        <Flame className="w-3.5 h-3.5 text-[#DFFF00]" />
                        <span>{Math.round(w.totalVolume)} {t.kg}</span>
                      </div>
                      <span className="text-zinc-500 font-mono font-semibold">
                        {w.exercises?.length || 0} {language === 'ar' ? 'أشكال' : 'exercises'}
                      </span>
                    </div>

                    <div className="p-1.5 rounded-xl bg-[#1A1A1A] border border-[#333] text-zinc-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-[#DFFF00]" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details Breakdown */}
                {isExpanded && (
                  <div className="p-5 bg-[#0A0A0A] border-t border-[#222] space-y-3 text-xs">
                    <div className="space-y-2">
                      {w.exercises?.map((ex, exIdx) => {
                        const name = language === 'ar' ? ex.exerciseNameAr : ex.exerciseNameEn;
                        return (
                          <div
                            key={exIdx}
                            className="p-3 rounded-2xl bg-[#111] border border-[#222] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="font-black text-zinc-200">{name}</div>
                            <div className="flex flex-wrap gap-1.5">
                              {ex.sets?.map((s, sIdx) => (
                                <span
                                  key={sIdx}
                                  className={`px-2 py-1 rounded-lg font-mono text-[11px] font-bold ${
                                    s.isCompleted
                                      ? 'bg-[#DFFF00]/10 text-[#DFFF00] border border-[#DFFF00]/25'
                                      : 'bg-[#1A1A1A] text-zinc-400 border border-[#333]'
                                  }`}
                                >
                                  {s.weight}kg × {s.reps}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Delete Workout Record Action */}
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => {
                          if (confirm(t.deleteWorkoutConfirm)) {
                            onDeleteWorkout(w.id);
                          }
                        }}
                        className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-red-400 hover:bg-red-500/10 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'حذف هذا السجل' : 'Delete Workout'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
