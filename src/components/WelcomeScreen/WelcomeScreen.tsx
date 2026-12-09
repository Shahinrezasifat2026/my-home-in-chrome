import React, { useState, useEffect } from 'react';
import { ChromeProfileInfo, getChromeProfileInfo } from '../../utils/profile';
import { Mail, Sparkles } from 'lucide-react';

interface ProfileSplashProps {
  subtitle?: string;
  visible?: boolean;
}

export function ProfileSplash({ subtitle = 'Chrome Profile', visible = true }: ProfileSplashProps) {
  const [profile, setProfile] = useState<ChromeProfileInfo>({
    email: '',
    displayName: 'Super Mark',
    initials: 'SM',
  });

  useEffect(() => {
    getChromeProfileInfo().then(setProfile);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center bg-white dark:bg-[#023047] overflow-hidden transition-opacity duration-400 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Solid palette tint layer */}
      <div className="pointer-events-none absolute inset-0 bg-[#8ECAE6]/15 dark:bg-transparent" />
      {/* Atmospheric gradient backdrop */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full blur-[130px] opacity-30 dark:opacity-25"
        style={{ background: 'radial-gradient(circle, rgba(33,158,188,0.55) 0%, rgba(142,202,230,0.4) 50%, transparent 75%)' }}
      />

      {/* Modern animated glass card */}
      <div className="relative z-10 flex flex-col items-center text-center px-8 py-8 rounded-3xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/60 dark:border-[#219EBC]/45 shadow-[0_24px_64px_rgba(2,48,71,0.16)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.65)] max-w-[340px] w-[90%] animate-scale-in">
        {/* Animated Avatar */}
        <div className="relative mb-4">
          <div className="w-20 h-20 rounded-full p-[3px] bg-gradient-to-tr from-[#8ECAE6] via-[#219EBC] to-[#FFB703] shadow-[0_8px_24px_rgba(33,158,188,0.3)]">
            <div className="w-full h-full rounded-full bg-[#023047] text-white flex items-center justify-center text-[22px] font-bold tracking-tight overflow-hidden">
              {profile.photoUrl ? (
                <img src={profile.photoUrl} alt={profile.displayName} className="w-full h-full object-cover" />
              ) : (
                profile.initials
              )}
            </div>
          </div>
          <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-[#FFB703] border-2 border-white dark:border-[#023047]" />
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8ECAE6]/25 dark:bg-[#219EBC]/25 text-[#023047] dark:text-[#8ECAE6] text-[11px] font-semibold mb-2">
          <Sparkles className="w-3 h-3 text-[#FB8500]" strokeWidth={2} />
          <span>{subtitle}</span>
        </div>

        {/* Profile Name */}
        <h1 className="text-[22px] font-bold text-[#023047] dark:text-[#8ECAE6] tracking-[-0.02em] leading-tight">
          {profile.displayName}
        </h1>

        {/* Signed-in Chrome Email */}
        {profile.email ? (
          <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 border border-[#8ECAE6]/50 dark:border-[#219EBC]/35 text-[12px] font-medium text-[#023047] dark:text-[#8ECAE6] max-w-full">
            <Mail className="w-3.5 h-3.5 text-[#219EBC] dark:text-[#FFB703] shrink-0" strokeWidth={1.75} />
            <span className="truncate">{profile.email}</span>
          </div>
        ) : (
          <p className="mt-2 text-[12px] text-[#219EBC] dark:text-[#8ECAE6]/75">
            Super Mark Workspace
          </p>
        )}
      </div>

      {/* Bottom progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#8ECAE6]/25 dark:bg-[#219EBC]/20">
        <div className="h-full bg-gradient-to-r from-[#8ECAE6] via-[#219EBC] to-[#FB8500] animate-welcome-loading-fast" />
      </div>
    </div>
  );
}

interface WelcomeScreenProps {
  onComplete: () => void;
}

const WELCOME_KEY = 'home_welcome_shown';

async function markWelcomeShown(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [WELCOME_KEY]: true }, resolve);
  });
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setVisible(false);
      await markWelcomeShown();
      setTimeout(onComplete, 350);
    }, 1500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return <ProfileSplash subtitle="Welcome" visible={visible} />;
}
