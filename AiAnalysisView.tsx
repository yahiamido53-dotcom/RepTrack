import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Workout, Exercise, AIProgressionAnalysis } from '../types';
import { requestAIProgressionAnalysis } from '../services/aiCoach';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Trophy,
  Target,
  Dumbbell,
  RefreshCw,
  Zap,
  Activity,
  HeartPulse,
  Flame,
  CheckCircle2
} from 'lucide-react';

interface AiAnalysisViewProps {
  workouts: Workout[];
  exercises: Exercise[];
  latestAnalysis: AIProgressionAnalysis | null;
  onAnalysisGenerated: (analysis: AIProgressionAnalysis) => void;
  onOpenWorkout: () => void;
}

export const AiAnalysisView: React.FC<AiAnalysisViewProps> = ({
  workouts,
  exercises,
  latestAnalysis,
  onAnalysisGenerated,
  onOpenWorkout
}) => {
  const { t, language, isRTL } = useLanguage();
  const { user } = useAuth();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleRunAnalysis = async () => {
    if (workouts.length === 0) {
      setErrorMessage(t.noWorkoutsForAi);
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage('');

    try {
      const result = await requestAIProgressionAnalysis(
        workouts,
        exercises,
        user?.uid || 'guest',
        language
      );
      onAnalysisGenerated(result);
    } catch (err: any) {
      console.error('Error generating AI analysis:', err);
      setErrorMessage(err.message || t.error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStatusBadge = (status: AIProgressionAnalysis['overloadStatus']) => {
    switch (status) {
      case 'optimal':
        return {
          label: t.statusOptimal,
          color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
          icon: Zap
        };
      case 'moderate':
        return {
          label: t.statusModerate,
          color: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
          icon: Activity
        };
      case 'plateau':
        return {
          label: t.statusPlateau,
          color: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          icon: AlertTriangle
        };
      case 'fatigue_warning':
        return {
          label: t.statusFatigue,
          color: 'bg-red-500/15 text-red-300 border-red-500/30',
          icon: HeartPulse
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner & Analysis Trigger */}
      <div className="relative overflow-hidden bg-[#111] border border-[#222] rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#DFFF00]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DFFF00]/10 border border-[#DFFF00]/30 text-[#DFFF00] text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Progressive Overload Coach</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {t.aiCoachTitle}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed">
              {t.aiCoachSubtitle}
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing || workouts.length === 0}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] disabled:opacity-50 text-black font-black text-sm shadow-[0_0_20px_rgba(223,255,0,0.35)] active:scale-95 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-5 h-5 ${isAnalyzing ? 'animate-spin' : ''}`} />
              <span>{isAnalyzing ? t.analyzingWeights : t.analyzeNowBtn}</span>
            </button>

            {workouts.length === 0 && (
              <span className="text-[11px] text-amber-400 font-bold">
                ⚠️ {t.noWorkoutsForAi}
              </span>
            )}
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      {/* Analysis Content */}
      {latestAnalysis ? (
        <div className="space-y-4 sm:space-y-6">
          {/* Top Score Cards Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Overload Score */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[#111] border border-[#222] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t.overloadScoreLabel}</span>
                <span className="text-lg text-[#DFFF00]">✦</span>
              </div>
              <div className="my-3 flex items-baseline gap-2">
                <span className="text-4xl font-black font-mono text-[#DFFF00]">
                  {latestAnalysis.overloadScore}%
                </span>
                <span className="text-xs text-zinc-500 font-bold uppercase">Overload Index</span>
              </div>
              <div className="w-full h-2.5 bg-[#1A1A1A] rounded-full overflow-hidden border border-[#333]">
                <div
                  className="h-full bg-[#DFFF00] rounded-full shadow-[0_0_10px_rgba(223,255,0,0.6)]"
                  style={{ width: `${latestAnalysis.overloadScore}%` }}
                />
              </div>
            </div>

            {/* Overload Status */}
            {(() => {
              const status = getStatusBadge(latestAnalysis.overloadStatus);
              const StatusIcon = status.icon;
              return (
                <div className="p-5 sm:p-6 rounded-3xl bg-[#111] border border-[#222] flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      {language === 'ar' ? 'حالة التطور العضلي' : 'Progression Status'}
                    </span>
                    <StatusIcon className="w-4 h-4 text-[#DFFF00]" />
                  </div>
                  <div className="my-3">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-black text-xs ${status.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      <span>{status.label}</span>
                    </div>
                  </div>
                  <span className="text-[11px] text-zinc-500 font-bold">
                    {language === 'ar'
                      ? `تم تحليل ${latestAnalysis.totalWorkoutsAnalyzed} تمرين مسجل`
                      : `Analyzed ${latestAnalysis.totalWorkoutsAnalyzed} workout sessions`}
                  </span>
                </div>
              );
            })()}

            {/* Total Volume */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[#111] border border-[#222] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t.totalVolume}</span>
                <Flame className="w-4 h-4 text-amber-400" />
              </div>
              <div className="my-3 flex items-baseline gap-2">
                <span className="text-3xl font-black font-mono text-white">
                  {Math.round(latestAnalysis.totalVolumeMonth || 0)}
                </span>
                <span className="text-xs text-[#DFFF00] font-bold">{t.kg}</span>
              </div>
              <span className="text-[11px] text-zinc-500 font-bold">
                {language === 'ar' ? 'إجمالي الأوزان المرفوعة هذا الشهر' : 'Total tonnage lifted this month'}
              </span>
            </div>
          </div>

          {/* AI Coach Detailed Summary Bento Card */}
          <div className="p-6 rounded-3xl bg-[#111] border border-[#222] relative overflow-hidden">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center text-sm font-black text-[#DFFF00]">
                ⚡
              </div>
              <h3 className="font-black text-base text-white">{t.coachAdviceTitle}</h3>
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed font-sans bg-[#1A1A1A] p-4 sm:p-5 rounded-2xl border border-[#333]">
              {language === 'ar'
                ? latestAnalysis.coachSummaryAr || latestAnalysis.coachSummaryEn
                : latestAnalysis.coachSummaryEn || latestAnalysis.coachSummaryAr}
            </p>
          </div>

          {/* Plateau & Stagnation Warnings */}
          {latestAnalysis.plateauWarnings && latestAnalysis.plateauWarnings.length > 0 && (
            <div className="p-6 rounded-3xl bg-[#111] border border-amber-500/30">
              <div className="flex items-center gap-2 mb-3 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-black text-base text-white">{t.plateauWarningsTitle}</h3>
              </div>
              <div className="space-y-3">
                {latestAnalysis.plateauWarnings.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#1A1A1A] border border-amber-500/20 text-xs space-y-1.5"
                  >
                    <div className="font-black text-amber-300 text-sm">
                      {p.exerciseName}: {language === 'ar' ? p.ar : p.en}
                    </div>
                    <div className="text-zinc-400">
                      💡 <span className="font-bold text-zinc-200">{language === 'ar' ? 'نصيحة الكسر:' : 'How to break it:'}</span>{' '}
                      {language === 'ar' ? p.actionTipAr : p.actionTipEn}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next Targets Breakdown Bento Cards */}
          {latestAnalysis.progressiveTargets && latestAnalysis.progressiveTargets.length > 0 && (
            <div className="p-6 rounded-3xl bg-[#111] border border-[#222]">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-[#DFFF00]" />
                <h3 className="font-black text-base text-white">{t.exerciseBreakdown}</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {latestAnalysis.progressiveTargets.map((target, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#1A1A1A] border border-[#333] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-black text-sm text-white">
                          {target.exerciseName}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${
                            target.trend === 'increasing'
                              ? 'bg-[#DFFF00]/10 text-[#DFFF00] border border-[#DFFF00]/30'
                              : target.trend === 'stalled'
                              ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                              : 'bg-[#222] text-zinc-400'
                          }`}
                        >
                          {target.trend === 'increasing'
                            ? '🚀 تصاعدي'
                            : target.trend === 'stalled'
                            ? '⚠️ ثبات'
                            : 'جديد'}
                        </span>
                      </div>

                      <div className="my-2.5 p-2.5 rounded-xl bg-[#0A0A0A] border border-[#333] flex items-center justify-between">
                        <span className="text-xs text-zinc-400 font-bold uppercase">{t.targetWeight}:</span>
                        <span className="font-mono font-black text-sm text-[#DFFF00]">
                          {target.recommendedTargetWeight} {t.kg} × {target.recommendedReps} {t.reps}
                        </span>
                      </div>

                      <p className="text-[11px] text-zinc-400 italic">
                        {language === 'ar' ? target.coachAdviceAr : target.coachAdviceEn}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recovery and Sleep Guidance */}
          <div className="p-5 rounded-3xl bg-[#111] border border-[#222] flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-sm text-zinc-200 mb-1">{t.recoveryAdviceTitle}</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {language === 'ar'
                  ? latestAnalysis.recoveryAdviceAr || latestAnalysis.recoveryAdviceEn
                  : latestAnalysis.recoveryAdviceEn || latestAnalysis.recoveryAdviceAr}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="py-16 text-center bg-[#111] rounded-3xl border border-dashed border-[#333] p-6">
          <Sparkles className="w-12 h-12 text-[#DFFF00] mx-auto mb-3 opacity-70" />
          <h3 className="text-base font-black text-zinc-200 mb-1">
            {language === 'ar'
              ? 'اضغط زر "حلل أوزاني وتطوري الآن" لبدء فحص التدرج بالأوزان'
              : 'Click "Analyze My Overload & Gains" to generate your first AI report'}
          </h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto mb-4">
            {language === 'ar'
              ? 'سيقوم الذكاء الاصطناعي بمراجعة كل مجموعة ووزن وتكرار قمت بتسجيله وتحديد الأوزان المستهدفة لجلساتك القادمة.'
              : 'RepTrack AI will evaluate your progressive overload patterns, plateaued lifts, and recommended weight jumps.'}
          </p>
          <button
            onClick={handleRunAnalysis}
            disabled={workouts.length === 0}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#DFFF00] hover:bg-[#cbff00] text-black font-black text-xs shadow-[0_0_15px_rgba(223,255,0,0.3)] active:scale-95 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-black stroke-[2.5]" />
            <span>{t.analyzeNowBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
};
