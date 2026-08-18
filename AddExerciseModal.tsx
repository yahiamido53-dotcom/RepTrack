import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Exercise, MuscleGroup, EquipmentType } from '../types';
import { PlusCircle, X, Dumbbell, Sparkles, Check } from 'lucide-react';
import { syncCustomExerciseToCloud, saveLocalCustomExercises, getLocalCustomExercises } from '../lib/firebase';

interface AddExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExerciseAdded: (newExercise: Exercise) => void;
}

export const AddExerciseModal: React.FC<AddExerciseModalProps> = ({
  isOpen,
  onClose,
  onExerciseAdded
}) => {
  const { t, isRTL, language } = useLanguage();
  const { user } = useAuth();

  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>('chest');
  const [equipment, setEquipment] = useState<EquipmentType>('dumbbell');
  const [initialWeight, setInitialWeight] = useState<string>('');
  const [initialReps, setInitialReps] = useState<string>('8');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() && !nameEn.trim()) {
      setError(language === 'ar' ? 'يرجى كتابة اسم التمرين أو الشكل' : 'Please enter the exercise name');
      return;
    }

    setIsSaving(true);
    setError('');

    const parsedWeight = parseFloat(initialWeight) || 0;
    const parsedReps = parseInt(initialReps, 10) || 8;

    const newExercise: Exercise = {
      id: 'custom_' + Date.now(),
      userId: user?.uid || 'guest',
      nameAr: nameAr.trim() || nameEn.trim(),
      nameEn: nameEn.trim() || nameAr.trim(),
      muscleGroup,
      equipment,
      notes: notes.trim(),
      isCustom: true,
      isFavorite: true,
      lastUsedWeight: parsedWeight > 0 ? parsedWeight : undefined,
      lastUsedReps: parsedWeight > 0 ? parsedReps : undefined,
      lastUsedDate: parsedWeight > 0 ? new Date().toISOString() : undefined,
      personalRecord: parsedWeight > 0 ? {
        maxWeight: parsedWeight,
        repsAtMaxWeight: parsedReps,
        estimated1RM: parsedReps > 1 ? Math.round(parsedWeight * (1 + parsedReps / 30) * 10) / 10 : parsedWeight,
        date: new Date().toISOString()
      } : undefined,
      createdAt: new Date().toISOString()
    };

    // Save locally
    const currentCustom = getLocalCustomExercises();
    saveLocalCustomExercises([newExercise, ...currentCustom]);

    // Sync to cloud if logged in
    if (user && !user.isAnonymous) {
      await syncCustomExerciseToCloud(newExercise, user.uid);
    }

    onExerciseAdded(newExercise);
    setIsSaving(false);
    onClose();

    // Reset fields
    setNameAr('');
    setNameEn('');
    setInitialWeight('');
    setInitialReps('8');
    setNotes('');
  };

  const muscleOptions: { id: MuscleGroup; label: string }[] = [
    { id: 'chest', label: t.muscle_chest },
    { id: 'back', label: t.muscle_back },
    { id: 'legs', label: t.muscle_legs },
    { id: 'shoulders', label: t.muscle_shoulders },
    { id: 'biceps', label: t.muscle_biceps },
    { id: 'triceps', label: t.muscle_triceps },
    { id: 'forearms', label: t.muscle_forearms },
    { id: 'core', label: t.muscle_core },
    { id: 'traps_cardio', label: t.muscle_traps_cardio }
  ];

  const equipmentOptions: { id: EquipmentType; label: string }[] = [
    { id: 'dumbbell', label: t.eq_dumbbell },
    { id: 'barbell', label: t.eq_barbell },
    { id: 'cable', label: t.eq_cable },
    { id: 'machine', label: t.eq_machine },
    { id: 'smith_machine', label: t.eq_smith_machine },
    { id: 'bodyweight', label: t.eq_bodyweight },
    { id: 'other', label: t.eq_other }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#111] border border-[#222] rounded-3xl w-full max-w-lg p-6 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#222]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center text-[#DFFF00]">
              <PlusCircle className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-lg text-white">{t.addNewExercise}</h3>
              <p className="text-xs text-zinc-400">{language === 'ar' ? 'سجل اسم وشكل الجهاز والوزن لعدم نسيانه' : 'Add custom exercise shape and current weight'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#1A1A1A] border border-[#333] text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Exercise Name (Arabic) */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">
              {t.exerciseNameAr} <span className="text-[#DFFF00]">*</span>
            </label>
            <input
              type="text"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder={t.exerciseNamePlaceholderAr}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#1A1A1A] border border-[#333] text-white text-sm focus:outline-none focus:border-[#DFFF00] transition-colors"
            />
          </div>

          {/* Exercise Name (English - optional) */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">
              {t.exerciseNameEn}
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder={t.exerciseNamePlaceholderEn}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#1A1A1A] border border-[#333] text-white text-sm focus:outline-none focus:border-[#DFFF00] transition-colors"
            />
          </div>

          {/* Target Muscle Group */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
              {t.targetMuscle}
            </label>
            <div className="grid grid-cols-3 gap-1.5 max-h-36 overflow-y-auto p-1.5 bg-[#0A0A0A] rounded-2xl border border-[#222]">
              {muscleOptions.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setMuscleGroup(m.id)}
                  className={`p-2 rounded-xl text-xs font-bold text-center transition-all truncate cursor-pointer ${
                    muscleGroup === m.id
                      ? 'bg-[#DFFF00] text-black shadow-md shadow-[#DFFF00]/20'
                      : 'text-zinc-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Equipment */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
              {t.equipment}
            </label>
            <div className="grid grid-cols-3 gap-1.5 max-h-28 overflow-y-auto p-1.5 bg-[#0A0A0A] rounded-2xl border border-[#222]">
              {equipmentOptions.map((eq) => (
                <button
                  type="button"
                  key={eq.id}
                  onClick={() => setEquipment(eq.id)}
                  className={`p-2 rounded-xl text-xs font-bold text-center transition-all truncate cursor-pointer ${
                    equipment === eq.id
                      ? 'bg-[#DFFF00] text-black shadow-md shadow-[#DFFF00]/20'
                      : 'text-zinc-400 hover:text-white hover:bg-[#1A1A1A]'
                  }`}
                >
                  {eq.label}
                </button>
              ))}
            </div>
          </div>

          {/* Starting Weight and Reps (Optional / Pre-fill) */}
          <div className="p-4 rounded-2xl bg-[#0A0A0A] border border-[#222]">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-black text-[#DFFF00]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'الوزن الحالي الذي تلعب به (لتذكره فوراً)' : 'Current weight you lift (never forget it!)'}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                  {t.weight} ({t.kg})
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={initialWeight}
                  onChange={(e) => setInitialWeight(e.target.value)}
                  placeholder="مثال: 50"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#333] text-white text-sm font-mono focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                  {t.reps}
                </label>
                <input
                  type="number"
                  value={initialReps}
                  onChange={(e) => setInitialReps(e.target.value)}
                  placeholder="مثال: 8"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-[#333] text-white text-sm font-mono focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Machine setup notes */}
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">
              {t.exerciseNotes}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: البين رقم 5 في الكيبل، الكرسي على 3..."
              className="w-full px-4 py-2.5 rounded-2xl bg-[#1A1A1A] border border-[#333] text-white text-sm focus:outline-none focus:border-[#DFFF00] transition-colors"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#1A1A1A] text-zinc-300 hover:bg-[#222] text-xs font-bold transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#DFFF00] hover:bg-[#cbff00] text-black text-xs font-black shadow-[0_0_15px_rgba(223,255,0,0.3)] active:scale-95 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{isSaving ? t.loading : t.saveExercise}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
