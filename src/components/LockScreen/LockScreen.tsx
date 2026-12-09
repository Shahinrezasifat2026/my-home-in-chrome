import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { verifyPassword, isPasswordSet, setPassword, setSessionUnlocked } from '../../utils/storage';
import { Lock, KeyRound, Eye, EyeOff, ArrowRight } from 'lucide-react';

interface LockScreenProps {
  onUnlock: () => void;
}

export function LockScreen({ onUnlock }: LockScreenProps) {
  const { theme } = useTheme();
  const [isSetup, setIsSetup] = useState<boolean | null>(null);
  const [password, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    isPasswordSet().then((set) => setIsSetup(!set));
  }, []);

  const handleUnlock = async () => {
    if (!password.trim()) {
      setError('Please enter your password');
      triggerShake();
      return;
    }
    setLoading(true);
    setError('');
    try {
      const valid = await verifyPassword(password);
      if (valid) {
        await setSessionUnlocked();
        onUnlock();
      } else {
        setError('Incorrect password');
        triggerShake();
        setPasswordInput('');
      }
    } catch {
      setError('Something went wrong. Please try again.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async () => {
    if (!password.trim()) {
      setError('Please enter a password');
      triggerShake();
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters');
      triggerShake();
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      triggerShake();
      return;
    }
    setLoading(true);
    setError('');
    await setPassword(password);
    await setSessionUnlocked();
    onUnlock();
    setLoading(false);
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (isSetup) handleSetup();
      else handleUnlock();
    }
  };

  if (isSetup === null) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-white dark:bg-[#023047] overflow-hidden">
      {/* Solid palette tint layer */}
      <div className="pointer-events-none absolute inset-0 bg-[#8ECAE6]/15 dark:bg-transparent" />
      {/* Subtle atmospheric backdrop */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full blur-[140px] opacity-30 dark:opacity-25"
        style={{ background: 'radial-gradient(circle, rgba(33,158,188,0.55) 0%, rgba(142,202,230,0.35) 45%, transparent 75%)' }}
      />

      <div
        className={`relative w-full max-w-[380px] mx-4 p-7 sm:p-8 rounded-3xl bg-white/95 dark:bg-[#023047]/95 backdrop-blur-2xl border border-[#8ECAE6]/50 dark:border-[#219EBC]/40 shadow-[0_24px_64px_rgba(2,48,71,0.18)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.65)] animate-scale-in ${shake ? 'animate-shake' : ''}`}
      >
        <div className="flex justify-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 border border-[#8ECAE6]/50 dark:border-[#219EBC]/40 flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#219EBC] dark:text-[#8ECAE6]" strokeWidth={1.75} />
          </div>
        </div>

        <h1 className="text-center text-[20px] font-bold tracking-[-0.02em] text-[#023047] dark:text-[#8ECAE6] mb-1">
          {isSetup ? 'Set password' : 'Unlock Super Mark'}
        </h1>
        <p className="text-center text-[13px] text-[#219EBC] dark:text-[#8ECAE6]/75 mb-6">
          {isSetup
            ? 'Create a password to protect your bookmarks'
            : 'Enter your password to continue'}
        </p>

        <div className="space-y-3">
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#219EBC] pointer-events-none" strokeWidth={1.75} />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPasswordInput(e.target.value); setError(''); }}
              onKeyDown={handleKeyDown}
              placeholder="Password"
              autoFocus
              className="ios-input h-11 pl-10 pr-10 text-[13.5px]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#219EBC] hover:text-[#023047] dark:hover:text-[#FFB703] transition-colors"
              tabIndex={-1}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.75} /> : <Eye className="w-4 h-4" strokeWidth={1.75} />}
            </button>
          </div>

          {isSetup && (
            <div className="relative animate-fade-in">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#219EBC] pointer-events-none" strokeWidth={1.75} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                onKeyDown={handleKeyDown}
                placeholder="Confirm password"
                className="ios-input h-11 pl-10 pr-4 text-[13.5px]"
              />
            </div>
          )}

          {error && (
            <p className="text-[12px] text-[#FB8500] font-medium text-center animate-fade-in">
              {error}
            </p>
          )}

          <button
            onClick={isSetup ? handleSetup : handleUnlock}
            disabled={loading}
            className="w-full h-11 rounded-xl text-[13.5px] ios-btn-primary gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
            ) : (
              <>
                <span>{isSetup ? 'Set password & continue' : 'Unlock'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </>
            )}
          </button>
        </div>

        {isSetup && (
          <button
            onClick={onUnlock}
            className="w-full mt-3 py-2 text-[13px] font-medium text-[#219EBC] hover:text-[#023047] dark:hover:text-[#FFB703] transition-colors"
          >
            Skip for now
          </button>
        )}

        <p className="text-center text-[11.5px] text-[#219EBC]/80 dark:text-[#8ECAE6]/60 mt-6">
          Private local vault · only you know this password
        </p>
      </div>
    </div>
  );
}
