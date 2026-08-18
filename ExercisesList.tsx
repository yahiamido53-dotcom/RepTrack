import React, { useState, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Exercise, MuscleGroup, Workout } from '../types';
import { PlusCircle, Search, Filter, Dumbbell, Trophy, ArrowUpRight, Flame, Sparkles } from 'lucide-react';

interface ExercisesListProps {
  exercises: Exercise[];
  workouts: Workout[];
  onOpenAddModal: () => void;
  onSelectExerciseDetail: (exercise: Exercise) => void;
  onAddExerciseToActiveWorkout?: (exercise: Exercise) => void;
  hasActiveWorkout?: boolean;
}

export const ExercisesList: React.FC<ExercisesListProps> = ({
  exercises,
  workouts,
  onOpenAddModal,
  onSelectExerciseDetail,
  onAddExerciseToActiveWorkout,
  hasActiveWorkout
}) => {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'all'>('all');
  const [filterCustomOnly, setFilterCustomOnly] = useState(false);

  const muscleFilters: { id: MuscleGroup | 'all'; label: string }[] = [
    { id: 'all', label: t.allMuscles },
    { id: 'chest', label: t.muscle_chest },
    { id: 'back', label: t.muscle_back },
    { id: 'legs', label: t.muscle_legs },
    { id: 'shoulders', label: t.muscle_shoulders },
    { id: 'biceps', label: t.muscle_biceps },
    { id: 'triceps', label: t.muscle_triceps },
    { id: 'core', label: t.muscle_core },
    { id: 'traps_cardio', label: t.muscle_traps_cardio }
  ];

  const filteredExercises = useMemo(() => {
    return exercises.filter((ex) => {
      const matchesMuscle = selectedMuscle === 'all' || ex.muscleGroup === selectedMuscle;
      const matchesCustom = !filterCustomOnly || ex.isCustom;
      const searchLower = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !searchLower ||
        ex.nameAr?.toLowerCase().includes(searchLower) ||
        ex.nameEn?.toLowerCase().includes(searchLower) ||
        ex.notes?.toLowerCase().includes(searchLower);

      return matchesMuscle && matchesCustom && matchesSearch;
    });
  }, [exercises, selectedMuscle, filterCustomOnly, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Top Header Card & Quick Add Button */}
      <div className="bg-[#111] border border-[#222] rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-8 h-8 rounded-xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center text-[#DFFF00]">
              <Dumbbell className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">{t.exercisesLibrary}</h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
            {language === 'ar'
              ? 'احفظ وتتبع كل تمرين وشكل مع آخر وزن ورقمك القياسي المسجل.'
              : 'Track every lift and machine setup with last-used weights & personal records.'}
          </p>
        </div>

        {/* Primary Add Exercise Button */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black font-black text-sm shadow-[0_0_15px_rgba(223,255,0,0.3)] active:scale-95 transition-all shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-5 h-5 stroke-[2.5]" />
          <span>{t.addNewExercise}</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute top-1/2 -translate-y-1/2 right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchExercise}
              className="w-full py-2.5 px-9 rounded-2xl bg-[#111] border border-[#222] text-white text-sm focus:border-[#DFFF00] focus:outline-none transition-colors"
            />
          </div>

          {/* Custom Exercises Toggle */}
          <button
            onClick={() => setFilterCustomOnly(!filterCustomOnly)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
              filterCustomOnly
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-[#111] text-zinc-400 border-[#222] hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{t.customExercises}</span>
          </button>
        </div>

        {/* Muscle Group Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {muscleFilters.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMuscle(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedMuscle === m.id
                  ? 'bg-[#DFFF00] text-black shadow-md shadow-[#DFFF00]/20 font-black'
                  : 'bg-[#111] text-zinc-400 border border-[#222] hover:text-white hover:bg-[#1A1A1A]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exercises Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredExercises.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-[#111] rounded-3xl border border-dashed border-[#333] p-6">
            <Dumbbell className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-zinc-300">
              {language === 'ar' ? 'لم يتم العثور على أشكال مطابقة للبحث' : 'No matching exercises found'}
            </p>
            <button
              onClick={onOpenAddModal}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DFFF00]/10 text-[#DFFF00] border border-[#DFFF00]/30 text-xs font-bold hover:bg-[#DFFF00]/20 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t.addNewExercise}</span>
            </button>
          </div>
        ) : (
          filteredExercises.map((ex) => {
            const displayName = language === 'ar' ? (ex.nameAr || ex.nameEn) : (ex.nameEn || ex.nameAr);
            const secondaryName = language === 'ar' ? ex.nameEn : ex.nameAr;
            const lastWeight = ex.lastUsedWeight || ex.personalRecord?.maxWeight;
            const lastReps = ex.lastUsedReps || ex.personalRecord?.repsAtMaxWeight;

            return (
              <div
                key={ex.id}
                className="bg-[#111] border border-[#222] hover:border-[#333] rounded-3xl p-5 transition-all duration-200 flex flex-col justify-between group shadow-md"
              >
                <div>
                  {/* Tags */}
                  <div className="flex items-center justify-between gap-1 mb-2.5">
                    <span className="px-2.5 py-0.5 text-[10px] font-black rounded-md bg-[#DFFF00]/10 text-[#DFFF00] border border-[#DFFF00]/30">
                      {t[`muscle_${ex.muscleGroup}` as keyof typeof t] || ex.muscleGroup}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-[#1A1A1A] border border-[#333] text-zinc-400">
                        {t[`eq_${ex.equipment}` as keyof typeof t] || ex.equipment}
                      </span>
                      {ex.isCustom && (
                        <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          {language === 'ar' ? 'مخصص' : 'Custom'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title */}
                  <h3
                    onClick={() => onSelectExerciseDetail(ex)}
                    className="font-black text-base text-white group-hover:text-[#DFFF00] transition-colors cursor-pointer line-clamp-1"
                  >
                    {displayName}
                  </h3>
                  {secondaryName && secondaryName !== displayName && (
                    <p className="text-[11px] text-zinc-500 font-mono line-clamp-1 mt-0.5">
                      {secondaryName}
                    </p>
                  )}

                  {/* Highlight: Last Used Weight Record */}
                  <div className="mt-3.5 p-3 rounded-2xl bg-[#0A0A0A] border border-[#222] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                        {t.lastLogged}:
                      </span>
                      <div className="font-mono font-black text-sm text-zinc-200">
                        {lastWeight ? (
                          <>
                            <span className="text-[#DFFF00]">{lastWeight}</span> {t.kg}{' '}
                            {lastReps ? <span className="text-zinc-400 text-xs font-normal">× {lastReps} {t.reps}</span> : null}
                          </>
                        ) : (
                          <span className="text-zinc-500 text-xs font-normal">{t.neverLogged}</span>
                        )}
                      </div>
                    </div>

                    {ex.personalRecord && (
                      <div className="text-right rtl:text-left">
                        <span className="text-[10px] font-black text-amber-400 flex items-center gap-0.5 justify-end rtl:justify-start">
                          <Trophy className="w-3 h-3" /> PR
                        </span>
                        <span className="font-mono font-black text-xs text-amber-300">
                          {ex.personalRecord.maxWeight} {t.kg}
                        </span>
                      </div>
                    )}
                  </div>

                  {ex.notes && (
                    <p className="mt-2.5 text-[11px] text-zinc-400 line-clamp-1 italic">
                      📌 {ex.notes}
                    </p>
                  )}
                </div>

                {/* Bottom Card Actions */}
                <div className="mt-3.5 pt-3 border-t border-[#222] flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectExerciseDetail(ex)}
                    className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>{t.viewDetails}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  {hasActiveWorkout && onAddExerciseToActiveWorkout && (
                    <button
                      onClick={() => onAddExerciseToActiveWorkout(ex)}
                      className="px-3 py-1 rounded-xl bg-[#DFFF00]/10 hover:bg-[#DFFF00]/20 text-[#DFFF00] text-xs font-black transition-colors flex items-center gap-1 border border-[#DFFF00]/30 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? '+ أضف للجلسة' : '+ Add to Workout'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
