import React, { useState, useEffect, useRef } from 'react';
import { ChromeProfileInfo, getChromeProfileInfo } from '../../utils/profile';
import { saveSettings, loadAllData, saveAllData } from '../../utils/storage';
import { importFromJson, importFromChrome } from '../../utils/importExport';
import { connectLocalDatabaseFile, openExistingLocalDatabaseFile } from '../../utils/localDatabase';
import { Mail, Sparkles, Camera, HardDrive, ArrowRight, ArrowLeft, Check, User, Bookmark } from 'lucide-react';

interface ProfileSplashProps {
  subtitle?: string;
  visible?: boolean;
}

export function ProfileSplash({ subtitle = 'Chrome Profile', visible = true }: ProfileSplashProps) {
  const [profile, setProfile] = useState<ChromeProfileInfo>({
    email: '',
    displayName: 'My Home in Chrome',
    initials: 'MH',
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
      <div className="pointer-events-none absolute inset-0 bg-[#8ECAE6]/15 dark:bg-transparent" />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full blur-[130px] opacity-30 dark:opacity-25"
        style={{ background: 'radial-gradient(circle, rgba(33,158,188,0.55) 0%, rgba(142,202,230,0.4) 50%, transparent 75%)' }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-8 py-8 rounded-3xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/60 dark:border-[#219EBC]/45 shadow-[0_24px_64px_rgba(2,48,71,0.16)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.65)] max-w-[340px] w-[90%] animate-scale-in">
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

        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8ECAE6]/25 dark:bg-[#219EBC]/25 text-[#023047] dark:text-[#8ECAE6] text-[11px] font-semibold mb-2">
          <Sparkles className="w-3 h-3 text-[#FB8500]" strokeWidth={2} />
          <span>{subtitle}</span>
        </div>

        <h1 className="text-[22px] font-bold text-[#023047] dark:text-[#8ECAE6] tracking-[-0.02em] leading-tight">
          {profile.displayName}
        </h1>

        {profile.email ? (
          <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 border border-[#8ECAE6]/50 dark:border-[#219EBC]/35 text-[12px] font-medium text-[#023047] dark:text-[#8ECAE6] max-w-full">
            <Mail className="w-3.5 h-3.5 text-[#219EBC] dark:text-[#FFB703] shrink-0" strokeWidth={1.75} />
            <span className="truncate">{profile.email}</span>
          </div>
        ) : (
          <p className="mt-2 text-[12px] text-[#219EBC] dark:text-[#8ECAE6]/75">
            My Home in Chrome
          </p>
        )}
      </div>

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
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [analyzing, setAnalyzing] = useState(true);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [photoInput, setPhotoInput] = useState('');
  const [initials, setInitials] = useState('MH');
  const [dbConnectedName, setDbConnectedName] = useState('');
  const [dbMessage, setDbMessage] = useState('');
  const [dbError, setDbError] = useState('');
  const [chromeImportedMsg, setChromeImportedMsg] = useState('');
  const [chromeImporting, setChromeImporting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const photoFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getChromeProfileInfo().then((info) => {
      setNameInput(info.displayName === 'Super Mark' ? '' : info.displayName);
      setEmailInput(info.email || '');
      if (info.photoUrl) setPhotoInput(info.photoUrl);
      setInitials(info.initials || 'MH');
      setAnalyzing(false);
    });
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoInput(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConnectExistingDb = async () => {
    setDbError('');
    setDbMessage('');
    const res = await openExistingLocalDatabaseFile();
    if (!res.ok) {
      if (res.error && res.error !== 'Cancelled') setDbError(res.error);
      return;
    }
    if (res.data) {
      await importFromJson(JSON.stringify(res.data));
    }
    setDbConnectedName(res.name || 'database.json');
    setDbMessage(`Loaded & connected: ${res.name}`);
  };

  const handleCreateNewDb = async () => {
    setDbError('');
    setDbMessage('');
    const current = await loadAllData();
    const res = await connectLocalDatabaseFile(current);
    if (!res.ok) {
      if (res.error && res.error !== 'Cancelled') setDbError(res.error);
      return;
    }
    setDbConnectedName(res.name || 'database.json');
    setDbMessage(`Live database created: ${res.name}`);
  };

  const handleImportChromeBookmarks = async () => {
    setDbError('');
    setChromeImporting(true);
    try {
      const res = await importFromChrome();
      setChromeImportedMsg(`Imported ${res.folders} folders & ${res.bookmarks} bookmarks`);
    } catch {
      setDbError('Could not read Chrome bookmarks');
    } finally {
      setChromeImporting(false);
    }
  };

  const handleSkipToFreshDb = async () => {
    setFinishing(true);
    const trimmedName = nameInput.trim();
    if (trimmedName || photoInput) {
      await saveSettings({
        ...(trimmedName ? { profileName: trimmedName } : {}),
        ...(photoInput ? { profilePhoto: photoInput } : {}),
      });
    }
    const freshData = await loadAllData();
    await saveAllData(freshData);
    await markWelcomeShown();
    onComplete();
  };

  const handleFinish = async () => {
    setFinishing(true);
    const trimmedName = nameInput.trim();
    if (trimmedName || photoInput) {
      await saveSettings({
        ...(trimmedName ? { profileName: trimmedName } : {}),
        ...(photoInput ? { profilePhoto: photoInput } : {}),
      });
    }
    await markWelcomeShown();
    if (dbConnectedName || chromeImportedMsg) {
      window.location.reload();
      return;
    }
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-white dark:bg-[#023047] p-4 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[#8ECAE6]/12 dark:bg-transparent" />
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[420px] rounded-full blur-[130px] opacity-25"
        style={{ background: 'radial-gradient(circle, #219EBC 0%, #8ECAE6 55%, transparent 80%)' }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/50 dark:border-[#219EBC]/45 shadow-[0_24px_64px_rgba(2,48,71,0.18)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.65)] p-7 animate-scale-in">
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-[11.5px] font-semibold text-[#219EBC] dark:text-[#8ECAE6]">
            Step {step} of 3
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step
                    ? 'w-6 bg-[#219EBC] dark:bg-[#FFB703]'
                    : s < step
                      ? 'w-2.5 bg-[#219EBC]/60 dark:bg-[#8ECAE6]/60'
                      : 'w-2.5 bg-[#8ECAE6]/30 dark:bg-[#219EBC]/25'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Analyze Chrome Email & Name */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[20px] font-semibold text-[#023047] dark:text-[#8ECAE6] tracking-tight">
                Welcome to My Home in Chrome
              </h2>
              <p className="text-[12.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 mt-1">
                {analyzing ? 'Analyzing your Chrome profile…' : 'We detected your Chrome account details. Confirm or edit below.'}
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-[11.5px] font-medium text-[#023047] dark:text-[#8ECAE6] mb-1">
                  Your Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#219EBC] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full h-10 pl-9 pr-3 rounded-xl text-[13px] bg-[#8ECAE6]/10 dark:bg-[#023047] border border-[#8ECAE6]/45 dark:border-[#219EBC]/45 text-[#023047] dark:text-[#8ECAE6] focus:outline-none focus:border-[#219EBC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#023047] dark:text-[#8ECAE6] mb-1">
                  Chrome Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#219EBC] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full h-10 pl-9 pr-3 rounded-xl text-[13px] bg-[#8ECAE6]/10 dark:bg-[#023047] border border-[#8ECAE6]/45 dark:border-[#219EBC]/45 text-[#023047] dark:text-[#8ECAE6] focus:outline-none focus:border-[#219EBC]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-[#219EBC] hover:bg-[#023047] dark:bg-[#FFB703] dark:hover:bg-[#FB8500] text-white dark:text-[#023047] text-[13px] font-semibold transition-colors"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Profile Photo */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-[20px] font-semibold text-[#023047] dark:text-[#8ECAE6] tracking-tight">
                Your Profile Photo
              </h2>
              <p className="text-[12.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 mt-1">
                Upload a photo or keep your Chrome profile picture.
              </p>
            </div>

            <div className="flex flex-col items-center py-2">
              <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-[#8ECAE6] via-[#219EBC] to-[#FFB703]">
                <div className="w-full h-full rounded-full bg-[#023047] text-white flex items-center justify-center text-[24px] font-bold overflow-hidden">
                  {photoInput ? (
                    <img src={photoInput} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
              </div>

              <input
                ref={photoFileRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => photoFileRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-[#8ECAE6]/20 hover:bg-[#8ECAE6]/35 dark:bg-[#219EBC]/25 dark:hover:bg-[#219EBC]/35 text-[#023047] dark:text-[#8ECAE6] text-[12.5px] font-semibold transition-colors"
              >
                <Camera className="w-4 h-4" strokeWidth={1.75} />
                <span>{photoInput ? 'Change Photo' : 'Upload Photo'}</span>
              </button>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-[#8ECAE6]/15 hover:bg-[#8ECAE6]/25 text-[#023047] dark:text-[#8ECAE6] text-[12.5px] font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-[#219EBC] hover:bg-[#023047] dark:bg-[#FFB703] dark:hover:bg-[#FB8500] text-white dark:text-[#023047] text-[13px] font-semibold transition-colors"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Chrome Bookmarks & Live Database */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[20px] font-semibold text-[#023047] dark:text-[#8ECAE6] tracking-tight">
                Bookmarks &amp; Database
              </h2>
              <p className="text-[12.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 mt-1">
                Import your Chrome bookmarks with folders in one click, or restore a saved live database.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleImportChromeBookmarks}
                disabled={chromeImporting || Boolean(chromeImportedMsg)}
                className="w-full flex items-center gap-3 p-3.5 rounded-2xl border border-[#FFB703]/55 dark:border-[#FFB703]/45 bg-[#FFB703]/10 dark:bg-[#FFB703]/15 hover:border-[#FB8500] text-left transition-colors disabled:opacity-75"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FFB703]/25 flex items-center justify-center shrink-0">
                  <Bookmark className="w-5 h-5 text-[#FB8500] dark:text-[#FFB703]" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                    {chromeImporting
                      ? 'Importing Chrome Bookmarks…'
                      : chromeImportedMsg
                        ? 'Chrome Bookmarks Imported'
                        : 'Import Chrome Bookmarks (with Folders)'}
                  </div>
                  <div className="text-[11.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 truncate">
                    {chromeImportedMsg || 'Keep your exact Chrome folder structure'}
                  </div>
                </div>
                {chromeImportedMsg && (
                  <Check className="w-4 h-4 text-[#219EBC] dark:text-[#FFB703] shrink-0" strokeWidth={2.2} />
                )}
              </button>

              <button
                type="button"
                onClick={handleConnectExistingDb}
                className="w-full flex items-center gap-3 p-3.5 rounded-2xl border border-[#8ECAE6]/45 dark:border-[#219EBC]/45 bg-[#8ECAE6]/10 dark:bg-[#219EBC]/15 hover:border-[#219EBC] text-left transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#219EBC]/20 flex items-center justify-center shrink-0">
                  <HardDrive className="w-5 h-5 text-[#219EBC] dark:text-[#8ECAE6]" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                    Select Existing Live Database (.json)
                  </div>
                  <div className="text-[11.5px] text-[#219EBC] dark:text-[#8ECAE6]/75">
                    Auto-restore bookmarks, folders &amp; settings
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleCreateNewDb}
                className="w-full flex items-center gap-3 p-3 rounded-2xl border border-[#8ECAE6]/30 dark:border-[#219EBC]/30 hover:border-[#219EBC]/60 text-left transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-[#8ECAE6]/20 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-[#219EBC] dark:text-[#8ECAE6]" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12.5px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                    Create New Live Database File
                  </div>
                  <div className="text-[11px] text-[#219EBC] dark:text-[#8ECAE6]/70">
                    Save a new auto-syncing file on this PC
                  </div>
                </div>
              </button>
            </div>

            {dbMessage && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#219EBC]/15 text-[#023047] dark:text-[#8ECAE6] text-[12px] font-medium">
                <Check className="w-4 h-4 text-[#219EBC] dark:text-[#FFB703] shrink-0" strokeWidth={2} />
                <span className="truncate">{dbMessage}</span>
              </div>
            )}
            {dbError && (
              <div className="text-[12px] text-[#FB8500] px-1">{dbError}</div>
            )}

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-[#8ECAE6]/15 hover:bg-[#8ECAE6]/25 text-[#023047] dark:text-[#8ECAE6] text-[12.5px] font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSkipToFreshDb}
                  disabled={finishing}
                  className="px-4 h-10 rounded-xl bg-[#8ECAE6]/15 hover:bg-[#8ECAE6]/30 text-[#023047] dark:text-[#8ECAE6] text-[12.5px] font-medium transition-colors"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={finishing}
                  className="inline-flex items-center gap-2 px-5 h-10 rounded-xl bg-[#219EBC] hover:bg-[#023047] dark:bg-[#FFB703] dark:hover:bg-[#FB8500] text-white dark:text-[#023047] text-[13px] font-semibold transition-colors"
                >
                  <span>{dbConnectedName ? 'Setup & Launch' : 'Finish'}</span>
                  <Check className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
