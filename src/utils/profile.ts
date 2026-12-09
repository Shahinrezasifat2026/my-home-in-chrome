import { loadAllData } from './storage';

export interface ChromeProfileInfo {
  email: string;
  displayName: string;
  initials: string;
  photoUrl?: string;
}

function formatNameFromEmail(email: string): string {
  const local = email.split('@')[0] || '';
  const cleaned = local.replace(/[0-9]+$/g, '');
  const parts = cleaned.split(/[._-]+/).filter(Boolean);
  if (parts.length === 0) return 'Super Mark';
  return parts
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }
  return (words[0]?.slice(0, 2) || 'SM').toUpperCase();
}

export async function getChromeProfileInfo(): Promise<ChromeProfileInfo> {
  const data = await loadAllData().catch(() => null);
  const customPhoto = data?.settings?.profilePhoto || '';
  const customName = data?.settings?.profileName?.trim() || '';

  return new Promise((resolve) => {
    try {
      if (typeof chrome !== 'undefined' && chrome.identity?.getProfileUserInfo) {
        chrome.identity.getProfileUserInfo({ accountStatus: 'ANY' }, (userInfo) => {
          const email = userInfo?.email?.trim() || '';
          const displayName = customName || (email ? formatNameFromEmail(email) : 'Super Mark');
          resolve({
            email,
            displayName,
            initials: getInitials(displayName),
            photoUrl: customPhoto || undefined,
          });
        });
        return;
      }
    } catch {}

    const displayName = customName || 'Super Mark';
    resolve({
      email: '',
      displayName,
      initials: getInitials(displayName),
      photoUrl: customPhoto || undefined,
    });
  });
}
