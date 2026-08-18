import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { soundEffects } from '../services/soundEffects';
import { Timer, X, Volume2, VolumeX, Plus, Play, Pause, RotateCcw } from 'lucide-react';

interface RestTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSeconds?: number;
}

export const RestTimerModal: React.FC<RestTimerModalProps> = ({
  isOpen,
  onClose,
  initialSeconds = 90
}) => {
  const { t, language } = useLanguage();
  const [timeLeft, setTimeLeft] = useState<number>(initialSeconds);
  const [totalTime, setTotalTime] = useState<number>(initialSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Update initial time when prop changes
  useEffect(() => {
    if (isOpen) {
      setTimeLeft(initialSeconds);
      setTotalTime(initialSeconds);
      setIsRunning(true);
    }
  }, [isOpen, initialSeconds]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            soundEffects.playTimerFinish();
            setIsRunning(false);
            return 0;
          }
          if (prev <= 4 && prev > 1) {
            soundEffects.playBeep(440, 'sine', 0.08);
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  if (!isOpen) return null;

  const progressPercent = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const setPreset = (sec: number) => {
    setTotalTime(sec);
    setTimeLeft(sec);
    setIsRunning(true);
  };

  const addTime = (sec: number) => {
    setTimeLeft((prev) => prev + sec);
    setTotalTime((prev) => Math.max(prev, timeLeft + sec));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#111] border border-[#222] rounded-3xl w-full max-w-sm p-6 shadow-2xl relative text-center">
        {/* Top Controls */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              soundEffects.enabled = next;
            }}
            className="p-2 rounded-xl bg-[#1A1A1A] border border-[#333] text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title={t.soundToggle}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5 text-[#DFFF00]" /> : <VolumeX className="w-5 h-5 text-zinc-500" />}
          </button>
          
          <span className="text-xs font-black uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <Timer className="w-4 h-4 text-[#DFFF00]" />
            {t.restTimerTitle}
          </span>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#1A1A1A] border border-[#333] text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Circular Countdown Progress */}
        <div className="relative my-6 flex flex-col items-center justify-center">
          <div className="w-48 h-48 rounded-full border-4 border-[#222] flex flex-col items-center justify-center relative overflow-hidden bg-[#0A0A0A] shadow-inner">
            <div
              className="absolute inset-0 bg-[#DFFF00]/10 transition-all duration-1000"
              style={{
                clipPath: `inset(${100 - progressPercent}% 0 0 0)`
              }}
            />
            <span className="text-5xl font-black font-mono tracking-tight text-white relative z-10">
              {formattedTime}
            </span>
            <span className="text-xs font-bold text-zinc-400 mt-1 relative z-10">
              {timeLeft === 0 ? t.timerFinished : isRunning ? t.timerRunning : (language === 'ar' ? 'متوقف مؤقتاً' : 'Paused')}
            </span>
          </div>
        </div>

        {/* Preset Buttons */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {[45, 60, 90, 120].map((sec) => (
            <button
              key={sec}
              onClick={() => setPreset(sec)}
              className={`py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                totalTime === sec && isRunning
                  ? 'bg-[#DFFF00] text-black font-black shadow-md shadow-[#DFFF00]/25'
                  : 'bg-[#1A1A1A] text-zinc-300 hover:bg-[#252525] border border-[#333]'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => addTime(30)}
            className="flex items-center gap-1 px-4 py-2.5 rounded-2xl bg-[#1A1A1A] hover:bg-[#252525] border border-[#333] text-zinc-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#DFFF00]" />
            <span>+30s</span>
          </button>

          <button
            onClick={() => setIsRunning(!isRunning)}
            className="p-3.5 rounded-2xl bg-[#DFFF00] text-black font-black hover:bg-[#cbff00] transition-transform active:scale-95 shadow-[0_0_15px_rgba(223,255,0,0.3)] cursor-pointer"
          >
            {isRunning ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
          </button>

          <button
            onClick={() => {
              setTimeLeft(totalTime);
              setIsRunning(false);
            }}
            className="p-3.5 rounded-2xl bg-[#1A1A1A] hover:bg-[#252525] border border-[#333] text-zinc-300 transition-colors cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
