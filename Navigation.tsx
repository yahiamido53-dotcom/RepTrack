import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { PlayCircle, Dumbbell, Sparkles, History, User } from 'lucide-react';

export type TabType = 'workout' | 'exercises' | 'ai_coach' | 'history' | 'profile';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  hasActiveWorkout?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  hasActiveWorkout
}) => {
  const { t } = useLanguage();

  const tabs: { id: TabType; label: string; icon: React.FC<{ className?: string }>; badge?: boolean }[] = [
    {
      id: 'workout',
      label: t.navWorkout,
      icon: PlayCircle,
      badge: hasActiveWorkout
    },
    {
      id: 'exercises',
      label: t.navExercises,
      icon: Dumbbell
    },
    {
      id: 'ai_coach',
      label: t.navAiCoach,
      icon: Sparkles
    },
    {
      id: 'history',
      label: t.navHistory,
      icon: History
    },
    {
      id: 'profile',
      label: t.navProfile,
      icon: User
    }
  ];

  return (
    <nav className="w-full bg-[#0A0A0A] border-b md:border-b-0 md:border-r border-[#222] sticky top-0 md:top-auto z-30 py-2 px-3">
      <div className="max-w-6xl mx-auto flex items-center justify-around md:justify-start gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#1A1A1A] text-[#DFFF00] border border-[#333] shadow-[0_0_15px_rgba(223,255,0,0.15)]'
                  : 'text-zinc-400 hover:text-white hover:bg-[#151515] border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#DFFF00]' : 'text-zinc-400'}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="w-2 h-2 rounded-full bg-[#DFFF00] animate-pulse shadow-[0_0_8px_rgba(223,255,0,0.8)]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
