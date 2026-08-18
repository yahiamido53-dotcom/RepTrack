import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Dumbbell, Cloud, CloudOff, Globe, User as UserIcon, Sparkles } from 'lucide-react';

interface HeaderProps {
  onOpenAuth: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAuth, onOpenProfile }) => {
  const { user, isGuest } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#222] px-4 sm:px-6 py-3.5 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-[#DFFF00] text-black px-2.5 py-1 rounded-xl font-black italic text-lg tracking-wider shadow-[0_0_15px_rgba(223,255,0,0.35)] flex items-center justify-center">
            RT
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tighter text-white">
                RepTrack <span className="text-[#DFFF00]">/</span> {language === 'ar' ? 'ريب تراك' : 'AI Overload'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Cloud Sync Status Indicator */}
          <button
            onClick={isGuest ? onOpenAuth : onOpenProfile}
            title={isGuest ? t.loginToSync : t.cloudSynced}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              isGuest
                ? 'bg-[#1A1A1A] border-amber-500/30 text-amber-300 hover:bg-[#252525]'
                : 'bg-[#1A1A1A] border-[#333] text-zinc-200 hover:bg-[#252525]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isGuest ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse ring-2 ring-emerald-500/20'}`} />
            <span className="hidden sm:inline">
              {isGuest ? t.guestMode : (language === 'ar' ? 'متصل بالسحابة' : 'Cloud Synced')}
            </span>
          </button>

          {/* Language Switcher Pill */}
          <div className="flex items-center bg-[#1A1A1A] rounded-full p-1 border border-[#333]">
            <button
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full transition-colors ${
                language === 'en'
                  ? 'bg-[#333] text-[#DFFF00]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('ar')}
              className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full transition-colors ${
                language === 'ar'
                  ? 'bg-[#333] text-[#DFFF00]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              AR
            </button>
          </div>

          {/* User Account / Profile Button */}
          <button
            onClick={isGuest ? onOpenAuth : onOpenProfile}
            className="flex items-center gap-2.5 bg-[#1A1A1A] pl-1 pr-3 rtl:pr-1 rtl:pl-3 py-1 rounded-full border border-[#333] hover:border-[#444] hover:bg-[#222] transition-all cursor-pointer"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Avatar"
                className="w-7 h-7 rounded-full object-cover border border-[#DFFF00]/40"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#DFFF00] to-blue-500 flex items-center justify-center text-black font-bold text-xs">
                <UserIcon className="w-3.5 h-3.5 text-black stroke-[2.5]" />
              </div>
            )}
            <span className="text-xs font-bold text-zinc-100 max-w-[90px] sm:max-w-[120px] truncate">
              {user?.displayName || (isGuest ? (language === 'ar' ? 'حساب زائر' : 'Guest') : 'Athlete')}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
