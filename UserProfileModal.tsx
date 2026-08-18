import React, { useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Workout, Exercise } from '../types';
import {
  User,
  LogOut,
  Globe,
  Scale,
  Timer,
  Download,
  Upload,
  Cloud,
  Trophy,
  Flame,
  CheckCircle2,
  X
} from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
  workouts: Workout[];
  exercises: Exercise[];
  onImportData: (data: { workouts: Workout[]; exercises: Exercise[] }) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenAuth,
  workouts,
  exercises,
  onImportData
}) => {
  const { t, language, setLanguage } = useLanguage();
  const { user, isGuest, userProfile, logout, updateUnit, updateRestTime } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Compute lifetime stats
  const totalWorkouts = workouts.length;
  const totalTonnage = workouts.reduce((sum, w) => sum + (w.totalVolume || 0), 0);
  const totalPRs = exercises.reduce((sum, ex) => (ex.personalRecord ? sum + 1 : sum), 0);

  // Backup Export
  const handleExportBackup = () => {
    const backupData = {
      app: 'RepTrack',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      workouts,
      exercises
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reptrack_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Backup Import
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.workouts && parsed.exercises) {
          onImportData({ workouts: parsed.workouts, exercises: parsed.exercises });
          alert(language === 'ar' ? 'تم استيراد البيانات بنجاح!' : 'Data imported successfully!');
        } else {
          alert('Invalid backup file format');
        }
      } catch (err) {
        alert('Failed to parse backup file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#111] border border-[#222] rounded-3xl w-full max-w-lg p-6 sm:p-7 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#222]">
          <div className="flex items-center gap-3">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Avatar"
                className="w-12 h-12 rounded-2xl object-cover border border-[#DFFF00]/30 shadow-[0_0_10px_rgba(223,255,0,0.2)]"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center text-[#DFFF00] font-bold shadow-[0_0_10px_rgba(223,255,0,0.15)]">
                <User className="w-6 h-6" />
              </div>
            )}
            <div>
              <h3 className="font-black text-lg text-white">
                {user?.displayName || (isGuest ? (language === 'ar' ? 'حساب زائر' : 'Guest Athlete') : 'Athlete')}
              </h3>
              <p className="text-xs text-zinc-400">
                {user?.email || (isGuest ? (language === 'ar' ? 'غير مسجل بالسحابة' : 'Local Storage Only') : 'Synced to Cloud')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#1A1A1A] border border-[#333] text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Guest Warning */}
        {isGuest && (
          <div className="mt-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-amber-300">
              {t.guestWarning}
            </span>
            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs shrink-0 cursor-pointer"
            >
              {language === 'ar' ? 'سجل الآن' : 'Sign In'}
            </button>
          </div>
        )}

        {/* Lifetime Gym Stats Bento Row */}
        <div className="grid grid-cols-3 gap-2.5 my-4">
          <div className="p-3.5 rounded-2xl bg-[#1A1A1A] border border-[#333] text-center">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">{t.statsTotalWorkouts}</span>
            <span className="font-mono font-black text-xl text-white">{totalWorkouts}</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#1A1A1A] border border-[#333] text-center">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">{t.statsTotalPRs}</span>
            <span className="font-mono font-black text-xl text-amber-300">{totalPRs}</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#1A1A1A] border border-[#333] text-center">
            <span className="text-[10px] font-bold text-[#DFFF00] uppercase tracking-wider block">{t.kgVolume}</span>
            <span className="font-mono font-black text-xl text-[#DFFF00]">
              {Math.round(totalTonnage)}
            </span>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="space-y-3 pt-2">
          {/* Language Selection */}
          <div className="p-3.5 rounded-2xl bg-[#0A0A0A] border border-[#222] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#DFFF00]" />
              <span className="text-xs font-bold text-zinc-200">{t.language}</span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setLanguage('ar')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  language === 'ar'
                    ? 'bg-[#DFFF00] text-black font-black'
                    : 'bg-[#1A1A1A] text-zinc-400 hover:text-white border border-[#333]'
                }`}
              >
                العربية
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#DFFF00] text-black font-black'
                    : 'bg-[#1A1A1A] text-zinc-400 hover:text-white border border-[#333]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Unit Selection */}
          <div className="p-3.5 rounded-2xl bg-[#0A0A0A] border border-[#222] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#DFFF00]" />
              <span className="text-xs font-bold text-zinc-200">{t.weightUnit}</span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => updateUnit('kg')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  userProfile.preferredUnit === 'kg'
                    ? 'bg-[#DFFF00] text-black font-black'
                    : 'bg-[#1A1A1A] text-zinc-400 hover:text-white border border-[#333]'
                }`}
              >
                kg (كجم)
              </button>
              <button
                onClick={() => updateUnit('lbs')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  userProfile.preferredUnit === 'lbs'
                    ? 'bg-[#DFFF00] text-black font-black'
                    : 'bg-[#1A1A1A] text-zinc-400 hover:text-white border border-[#333]'
                }`}
              >
                lbs (باوند)
              </button>
            </div>
          </div>

          {/* Default Rest Timer Duration */}
          <div className="p-3.5 rounded-2xl bg-[#0A0A0A] border border-[#222] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-[#DFFF00]" />
              <span className="text-xs font-bold text-zinc-200">{t.defaultRestDuration}</span>
            </div>
            <div className="flex gap-1">
              {[60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  onClick={() => updateRestTime(sec)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    userProfile.defaultRestTime === sec
                      ? 'bg-[#DFFF00] text-black font-black'
                      : 'bg-[#1A1A1A] text-zinc-400 hover:text-white border border-[#333]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cloud & Data Backup */}
        <div className="my-4 pt-3 border-t border-[#222] space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleExportBackup}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-[#1A1A1A] hover:bg-[#222] border border-[#333] text-zinc-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#DFFF00]" />
              <span>{t.backupExport}</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-[#1A1A1A] hover:bg-[#222] border border-[#333] text-zinc-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#DFFF00]" />
              <span>{t.backupImport}</span>
            </button>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
        </div>

        {/* Logout or Cloud Sign In */}
        <div className="pt-2">
          {user ? (
            <button
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/20 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.logout}</span>
            </button>
          ) : (
            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black text-xs font-black shadow-[0_0_15px_rgba(223,255,0,0.3)] transition-all cursor-pointer"
            >
              <Cloud className="w-4 h-4" />
              <span>{t.loginToSync}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
