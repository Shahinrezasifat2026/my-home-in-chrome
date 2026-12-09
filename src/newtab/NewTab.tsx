import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useBookmarks } from '../context/BookmarkContext';
import { Bookmark as BookmarkType, SocialShortcut } from '../types';
import { BookmarkCard } from '../components/BookmarkCard/BookmarkCard';
import { BookmarkForm } from '../components/BookmarkForm/BookmarkForm';
import { TagFilter } from '../components/TagFilter/TagFilter';
import { SearchBar } from '../components/SearchBar/SearchBar';
import { Layout } from '../components/Layout/Layout';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { Icon3D } from '../components/Icon3D/Icon3D';
import { SearchEngineIcon } from '../components/SearchEngineIcon/SearchEngineIcon';
import { SearchEnginePicker } from '../components/SearchEnginePicker/SearchEnginePicker';
import { MouseFollower } from '../components/MouseFollower/MouseFollower';
import { LockScreen } from '../components/LockScreen/LockScreen';
import { WelcomeScreen, ProfileSplash } from '../components/WelcomeScreen/WelcomeScreen';
import { useTheme } from '../context/ThemeContext';
import { importFromChrome, exportToJson, importFromJson } from '../utils/importExport';
import { isPasswordSet, setPassword as storageSetPassword, verifyPassword, removePassword, getNonRemoveEnabled, setNonRemoveEnabled, loadAllData, saveSettings, isSessionUnlocked, setSessionUnlocked, clearSessionUnlocked } from '../utils/storage';
import { ChromeProfileInfo, getChromeProfileInfo } from '../utils/profile';
import { connectLocalDatabaseFile, openExistingLocalDatabaseFile, getLocalDatabaseStatus, writeToLocalDatabase } from '../utils/localDatabase';
import { FAVOURITE_GOOGLE_APPS, MORE_GOOGLE_APPS, GoogleAppIcon } from './googleAppIcons';
import {
  WeatherAtmosphere,
  WeatherHeroEmblem,
  WeatherScene,
  getWeatherScene,
} from '../components/WeatherAtmosphere/WeatherAtmosphere';
import {
  GITHUB_USERNAME,
  GITHUB_REPO,
  GitHubRepoInfo,
  ExtensionUpdateInfo,
  getCachedRepos,
  fetchGitHubRepos,
  checkForExtensionUpdate,
  setInstalledCommitSha,
  downloadUpdateSilently,
} from '../utils/githubUpdater';
import {
  WeatherData,
  fetchWeather,
  getCachedWeather,
  getWeatherLabel,
  getSavedTempUnit,
  saveTempUnit,
  formatTemp,
  searchCityCoordinates,
  saveCustomCity,
} from '../utils/weather';
import {
  Search as SearchIcon,
  Bookmark as BookmarkIcon,
  Settings as SettingsIcon,
  Globe,
  Image as ImageIcon,
  Video,
  Newspaper,
  MapPin,
  MessageCircle,
  Send,
  Sun,
  Moon,
  Link2,
  HardDrive,
  Shield,
  Eye,
  Keyboard,
  Plus,
  X,
  ChevronDown,
  ChevronRight,
  Clock,
  Upload,
  Download,
  Trash2,
  Key,
  Check,
  Pencil,
  ExternalLink,
  Cloud,
  CloudSun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
  Droplets,
  RefreshCw,
  LayoutGrid,
  List,
} from 'lucide-react';

const WeatherConditionIcon: React.FC<{ code: number; isDay?: boolean; className?: string }> = ({
  code,
  isDay = true,
  className = 'w-4 h-4',
}) => {
  if (code === 0 || code === 1) {
    return isDay
      ? <Sun className={`${className} text-[#FFB703]`} strokeWidth={1.75} />
      : <Moon className={`${className} text-[#8ECAE6]`} strokeWidth={1.75} />;
  }
  if (code === 2) return <CloudSun className={`${className} text-[#FFB703]`} strokeWidth={1.75} />;
  if (code === 3) return <Cloud className={`${className} text-[#8ECAE6]`} strokeWidth={1.75} />;
  if (code === 45 || code === 48) return <CloudFog className={`${className} text-[#8ECAE6]`} strokeWidth={1.75} />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className={`${className} text-[#219EBC]`} strokeWidth={1.75} />;
  }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return <CloudSnow className={`${className} text-[#8ECAE6]`} strokeWidth={1.75} />;
  }
  if (code >= 95) return <CloudLightning className={`${className} text-[#FB8500]`} strokeWidth={1.75} />;
  return <Sun className={`${className} text-[#FFB703]`} strokeWidth={1.75} />;
};

const CATEGORIES = [
  { id: 'web', label: 'Web', icon: <Globe className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'images', label: 'Images', icon: <ImageIcon className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'videos', label: 'Videos', icon: <Video className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'news', label: 'News', icon: <Newspaper className="w-4 h-4" strokeWidth={1.5} /> },
  { id: 'maps', label: 'Maps', icon: <MapPin className="w-4 h-4" strokeWidth={1.5} /> },
];

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function formatTime(d: Date): { hh: string; mm: string; ss: string; period: 'AM' | 'PM' } {
  const rawHours = d.getHours();
  const period: 'AM' | 'PM' = rawHours >= 12 ? 'PM' : 'AM';
  const h12 = rawHours % 12 || 12;
  return {
    hh: String(h12).padStart(2, '0'),
    mm: String(d.getMinutes()).padStart(2, '0'),
    ss: String(d.getSeconds()).padStart(2, '0'),
    period,
  };
}

function formatDate(d: Date): string {
  return d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

function getGreeting(d: Date): string {
  const hrs = d.getHours();
  if (hrs < 12) return 'Good morning';
  if (hrs < 17) return 'Good afternoon';
  if (hrs < 22) return 'Good evening';
  return 'Good night';
}

function getSocialIcon(urlStr: string, name: string) {
  let hostname = '';
  try {
    const url = new URL(urlStr);
    hostname = url.hostname.toLowerCase();
  } catch {
    hostname = urlStr.toLowerCase();
  }

  if (hostname.includes('facebook.com')) {
    return (
      <svg className="w-[17px] h-[17px] text-[#219EBC]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  if (hostname.includes('whatsapp.com')) {
    return <MessageCircle className="w-[17px] h-[17px] text-[#219EBC] dark:text-[#8ECAE6]" strokeWidth={1.75} />;
  }
  if (hostname.includes('pinterest.com')) {
    return (
      <svg className="w-[17px] h-[17px] text-[#FB8500]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 20l4-9" />
        <path d="M10.7 14c.437 1.263 1.43 2 2.55 2c2.071 0 3.75-1.554 3.75-4a5 5 0 1 0-9.7 1.7" />
      </svg>
    );
  }
  if (hostname.includes('t.me') || hostname.includes('telegram.org') || hostname.includes('telegram.dog')) {
    return <Send className="w-[17px] h-[17px] text-[#8ECAE6] dark:text-[#8ECAE6]" strokeWidth={1.75} />;
  }
  if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
    return (
      <svg className="w-[16px] h-[16px] text-[#023047] dark:text-[#8ECAE6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4l11.733 16h4.267l-11.733-16z" />
        <path d="M4 20l6.768-6.768m2.46-2.46L20 4" />
      </svg>
    );
  }
  if (hostname.includes('instagram.com')) {
    return (
      <svg className="w-[17px] h-[17px] text-[#FB8500]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }
  if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
    return (
      <svg className="w-[17px] h-[17px] text-[#FB8500]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3v6Z" />
      </svg>
    );
  }
  if (hostname.includes('github.com')) {
    return (
      <svg className="w-[17px] h-[17px] text-[#023047] dark:text-[#8ECAE6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    );
  }
  if (hostname.includes('linkedin.com')) {
    return (
      <svg className="w-[17px] h-[17px] text-[#219EBC]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }
  if (hostname.includes('reddit.com')) {
    return (
      <svg className="w-[17px] h-[17px] text-[#FB8500]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 8c2.648 0 5.028.826 6.675 2.14a2.5 2.5 0 0 1 2.326 4.36c0 3.59-4.03 6.5-9 6.5c-4.875 0-8.845-2.8-9-6.294l-1-.206a2.5 2.5 0 0 1 2.326-4.36c1.646-1.313 4.026-2.14 6.674-2.14z" />
        <path d="M12 8l1-5l6 1" />
        <circle cx="19" cy="4" r="1" />
        <circle cx="9" cy="13" r=".5" fill="currentColor" />
        <circle cx="15" cy="13" r=".5" fill="currentColor" />
        <path d="M10 17c.667.333 1.333.5 2 .5s1.333-.167 2-.5" />
      </svg>
    );
  }

  const cleanHost = hostname.replace(/^www\./, '');
  const faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${cleanHost}`;
  return (
    <img 
      src={faviconUrl} 
      alt={name} 
      className="w-[18px] h-[18px] rounded-sm object-contain"
      onError={(e) => {
        (e.target as HTMLElement).style.display = 'none';
        const parent = (e.target as HTMLElement).parentElement;
        if (parent && !parent.querySelector('.letter-fallback')) {
          const letterSpan = document.createElement('span');
          letterSpan.className = "letter-fallback text-[11px] font-bold uppercase tracking-wider text-current";
          letterSpan.innerText = name.charAt(0);
          parent.appendChild(letterSpan);
        }
      }}
    />
  );
}

export function getEngineThemeColor(_name: string): string {
  return '#219EBC';
}

export function NewTab() {
  const {
    filteredBookmarks, folders, viewState, setViewState, refresh, reorderBookmarks,
    searchEngines, activeSearchEngine, addSearchEngine, updateSearchEngine,
    deleteSearchEngine, reorderSearchEngines, setActiveSearchEngine,
    socialShortcuts, addSocialShortcut, updateSocialShortcut, deleteSocialShortcut,
    clearAllBookmarks,
    adultMode, setAdultMode,
    keyboardShortcuts, saveKeyboardShortcuts,
  } = useBookmarks();
  const { theme } = useTheme();
  const now = useClock();
  const [showSettings, setShowSettings] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string>('');
  const [profileName, setProfileName] = useState<string>('');
  const [chromeProfile, setChromeProfile] = useState<ChromeProfileInfo>({ email: '', displayName: 'My Home in Chrome', initials: 'MH' });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showGoogleApps, setShowGoogleApps] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(() => getCachedWeather());
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherUnit, setWeatherUnit] = useState<'C' | 'F'>(() => getSavedTempUnit());
  const [showWeatherMenu, setShowWeatherMenu] = useState(false);
  const [weatherCityInput, setWeatherCityInput] = useState('');
  const [weatherCityError, setWeatherCityError] = useState('');
  const [weatherPreviewScene, setWeatherPreviewScene] = useState<WeatherScene | null>(null);
  const [ghRepos, setGhRepos] = useState<GitHubRepoInfo[]>(() => getCachedRepos());
  const [ghReposLoading, setGhReposLoading] = useState(false);
  const [ghReposError, setGhReposError] = useState('');
  const [updateInfo, setUpdateInfo] = useState<ExtensionUpdateInfo | null>(null);
  const [showUpdatePopup, setShowUpdatePopup] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatusMsg, setUpdateStatusMsg] = useState('');
  const [updateDownloadState, setUpdateDownloadState] = useState<'idle' | 'downloading' | 'ready' | 'error'>('idle');

  const loadGitHubRepos = useCallback(async () => {
    setGhReposLoading(true);
    setGhReposError('');
    try {
      const list = await fetchGitHubRepos(GITHUB_USERNAME);
      setGhRepos(list);
    } catch (err) {
      setGhReposError((err as Error)?.message || 'Could not load repositories');
    } finally {
      setGhReposLoading(false);
    }
  }, []);

  const runUpdateCheck = useCallback(async (force = false) => {
    setCheckingUpdate(true);
    if (force) setUpdateStatusMsg('');
    try {
      const info = await checkForExtensionUpdate(force);
      if (info) {
        setUpdateInfo(info);
        if (info.hasUpdate) {
          setShowUpdatePopup(true);
        } else if (force) {
          setUpdateStatusMsg(`Up to date (${info.shortSha})`);
        }
      }
    } catch {
      if (force) setUpdateStatusMsg('Update check failed');
    } finally {
      setCheckingUpdate(false);
    }
  }, []);

  useEffect(() => {
    runUpdateCheck(false);
  }, [runUpdateCheck]);

  const profilePhotoRef = useRef<HTMLInputElement>(null);

  const loadWeather = useCallback(async (force = false) => {
    setWeatherLoading(true);
    try {
      const data = await fetchWeather(force);
      setWeather(data);
      setWeatherCityError('');
    } catch {
      // keep cached weather if offline or rate-limited
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(false);
  }, [loadWeather]);

  useEffect(() => {
    getChromeProfileInfo().then(setChromeProfile);
  }, [showSettings, profilePhoto, profileName]);
  const [localDbStatus, setLocalDbStatus] = useState<{ connected: boolean; name?: string; needsPermission?: boolean }>({ connected: false });
  const [localDbMsg, setLocalDbMsg] = useState<string>('');
  const [importing, setImporting] = useState(false);
  const [searchCategory, setSearchCategory] = useState('web');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkSearch, setBookmarkSearch] = useState('');
  const [bookmarkViewMode, setBookmarkViewMode] = useState<'grid' | 'list'>('grid');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragEngineId, setDragEngineId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [showAddEngine, setShowAddEngine] = useState(false);
  const [newEngine, setNewEngine] = useState({ name: '', url: '', icon: '' });
  const [showEnginePicker, setShowEnginePicker] = useState(false);
  const [engineFilter, setEngineFilter] = useState('');
  const [viewTab, setViewTabState] = useState<'search' | 'bookmarks'>('search');
  const [viewTabLoaded, setViewTabLoaded] = useState(false);

  // Load saved viewTab from storage
  useEffect(() => {
    chrome.storage.local.get('home_view_tab', (result) => {
      const saved = result['home_view_tab'];
      if (saved === 'search' || saved === 'bookmarks') setViewTabState(saved);
      setViewTabLoaded(true);
    });
  }, []);

  // Save viewTab to storage on change
  const setViewTab = useCallback((tab: 'search' | 'bookmarks') => {
    setViewTabState(tab);
    chrome.storage.local.set({ 'home_view_tab': tab });
  }, []);
  const [showForm, setShowForm] = useState(false);
  const [editBm, setEditBm] = useState<BookmarkType | null>(null);
  const [dragBookmarkId, setDragBookmarkId] = useState<string | null>(null);
  const [dropBookmarkTarget, setDropBookmarkTarget] = useState<string | null>(null);
  const [showAddShortcut, setShowAddShortcut] = useState(false);
  const [newShortcut, setNewShortcut] = useState({ name: '', url: '' });
  const [editingShortcutId, setEditingShortcutId] = useState<string | null>(null);
  const [tempEditShortcut, setTempEditShortcut] = useState({ name: '', url: '' });
  const [settingsTab, setSettingsTab] = useState<'appearance' | 'engines' | 'shortcuts' | 'data' | 'security' | 'adult' | 'keyboard' | 'developer'>('appearance');

  useEffect(() => {
    if (showSettings && settingsTab === 'developer') {
      loadGitHubRepos();
    }
    if (showSettings && settingsTab === 'data') {
      getLocalDatabaseStatus().then(setLocalDbStatus);
    }
    if (showSettings && settingsTab === 'appearance') {
      loadAllData().then((d) => {
        setProfilePhoto(d.settings.profilePhoto || '');
        setProfileName(d.settings.profileName || '');
      });
    }
  }, [showSettings, settingsTab]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Load search history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('supermark_search_history');
      if (stored) setSearchHistory(JSON.parse(stored));
    } catch {}
  }, []);

  // Save search query to history
  const saveToHistory = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...searchHistory.filter((h) => h.toLowerCase() !== trimmed.toLowerCase())].slice(0, 20);
    setSearchHistory(updated);
    localStorage.setItem('supermark_search_history', JSON.stringify(updated));
  };

  // Get filtered suggestions
  const filteredSuggestions = searchQuery.trim().length >= 3
    ? searchHistory.filter((h) => h.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    : [];

  // Clear search history
  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('supermark_search_history');
    setShowSuggestions(false);
  };
  const [showWelcome, setShowWelcome] = useState(false);
  const [showPostUnlockWelcome, setShowPostUnlockWelcome] = useState(false);
  const [recordingShortcut, setRecordingShortcut] = useState<string | null>(null);
  const [showShortcutHelp, setShowShortcutHelp] = useState(false);

  // Lock screen state
  const [isLocked, setIsLocked] = useState(true);
  const [passwordEnabled, setPasswordEnabled] = useState(false);
  const [nonRemove, setNonRemove] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showTurnOffPassword, setShowTurnOffPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Listen for messages from background script (keyboard shortcuts)
  useEffect(() => {
    const listener = (message: { action?: string }) => {
      if (!message.action) return;
      switch (message.action) {
        case 'focus_search':
          setViewTab('search');
          setTimeout(() => searchInputRef.current?.focus(), 200);
          break;
        case 'new_bookmark':
          setViewTab('bookmarks');
          setTimeout(() => setShowForm(true), 200);
          break;
        case 'switch_search':
          setViewTab('search');
          break;
        case 'switch_bookmarks':
          setViewTab('bookmarks');
          break;
        case 'toggle_view':
          setViewTab(viewTab === 'search' ? 'bookmarks' : 'search');
          break;
        case 'lock_now':
          // Immediately clear session and show lock screen
          clearSessionUnlocked();
          setIsLocked(true);
          break;
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, [viewTab]);

  // Handle URL action parameter (from background command)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    if (action) {
      switch (action) {
        case 'focus_search':
          setTimeout(() => { setViewTab('search'); searchInputRef.current?.focus(); }, 300);
          break;
        case 'new_bookmark':
          setTimeout(() => { setViewTab('bookmarks'); setShowForm(true); }, 300);
          break;
        case 'switch_search':
          setTimeout(() => setViewTab('search'), 200);
          break;
        case 'switch_bookmarks':
          setTimeout(() => setViewTab('bookmarks'), 200);
          break;
        case 'toggle_view':
          setTimeout(() => setViewTabState((prev) => (prev === 'search' ? 'bookmarks' : 'search')), 200);
          break;
      }
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const checkLock = useCallback(async () => {
    try {
      const passwordIsSet = await isPasswordSet();
      setPasswordEnabled(passwordIsSet);
      
      // If no password is set, don't lock
      if (!passwordIsSet) {
        setIsLocked(false);
        return;
      }

      // Check if session is unlocked
      const sessionUnlocked = await isSessionUnlocked();
      
      // If session is unlocked, stay unlocked (no race condition check needed)
      // chrome.storage.session is reliable within the same Chrome session
      if (sessionUnlocked) {
        setIsLocked(false);
        return;
      }

      // Session is not unlocked - show lock screen
      setIsLocked(true);
    } catch (error) {
      // On error, default to unlocked state to prevent being locked out
      console.error('Lock check error:', error);
      setIsLocked(false);
    }
  }, []);

  useEffect(() => {
    checkLock();
    getNonRemoveEnabled().then(setNonRemove);

    // Re-check lock when tab becomes visible
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    const handleFocus = () => checkLock();
    window.addEventListener('focus', handleFocus);

    // Check if welcome has been shown
    try {
      chrome.storage.local.get('home_welcome_shown', (result) => {
        if (chrome.runtime.lastError) {
          setShowWelcome(false);
        } else {
          setShowWelcome(!result['home_welcome_shown']);
        }
      });
    } catch {
      setShowWelcome(false);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [checkLock]);

  const handleWelcomeComplete = () => {
    setShowWelcome(false);
  };

  const handlePasswordChange = async () => {
    setPasswordError('');
    setPasswordSuccess('');
    if (!newPassword) {
      setPasswordError('Please enter a new password');
      return;
    }
    if (newPassword.length < 4) {
      setPasswordError('New password must be at least 4 characters');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    // Only verify current password if one is already set
    if (passwordEnabled) {
      if (!currentPassword) {
        setPasswordError('Please enter your current password');
        return;
      }
      const valid = await verifyPassword(currentPassword);
      if (!valid) {
        setPasswordError('Current password is incorrect');
        return;
      }
    }
    await storageSetPassword(newPassword);
    setPasswordEnabled(true);
    setPasswordSuccess(passwordEnabled ? 'Password changed successfully' : 'Password set successfully');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowChangePassword(false);
    setTimeout(() => setPasswordSuccess(''), 3000);
  };

  const handleRemovePassword = async () => {
    if (!currentPassword) {
      setPasswordError('Enter your current password to remove');
      return;
    }
    const valid = await verifyPassword(currentPassword);
    if (!valid) {
      setPasswordError('Incorrect password');
      return;
    }
    await removePassword();
    setPasswordEnabled(false);
    setIsLocked(false);
    setPasswordSuccess('Password turned off');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowChangePassword(false);
    setShowTurnOffPassword(false);
    setTimeout(() => setPasswordSuccess(''), 3000);
  };

  const [showNonRemoveAuth, setShowNonRemoveAuth] = useState(false);
  const [nonRemoveAuthPassword, setNonRemoveAuthPassword] = useState('');
  const [nonRemoveAuthError, setNonRemoveAuthError] = useState('');
  const [nonRemoveAuthLoading, setNonRemoveAuthLoading] = useState(false);

  const handleToggleNonRemove = async (val: boolean) => {
    if (val) {
      // Enabling — just enable it
      await setNonRemoveEnabled(true);
      setNonRemove(true);
    } else {
      // Disabling — require password
      setShowNonRemoveAuth(true);
      setNonRemoveAuthPassword('');
      setNonRemoveAuthError('');
    }
  };

  const confirmDisableNonRemove = async () => {
    if (!nonRemoveAuthPassword) {
      setNonRemoveAuthError('Enter your password');
      return;
    }
    setNonRemoveAuthLoading(true);
    setNonRemoveAuthError('');
    const valid = await verifyPassword(nonRemoveAuthPassword);
    if (!valid) {
      setNonRemoveAuthError('Incorrect password');
      setNonRemoveAuthLoading(false);
      return;
    }
    await setNonRemoveEnabled(false);
    setNonRemove(false);
    setShowNonRemoveAuth(false);
    setNonRemoveAuthPassword('');
    setNonRemoveAuthLoading(false);
  };

  const handleEditBm = (bm: BookmarkType) => {
    setEditBm(bm);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditBm(null);
  };

  const handleBookmarkDragStart = (e: React.DragEvent, id: string) => {
    setDragBookmarkId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleBookmarkDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (id !== dragBookmarkId) setDropBookmarkTarget(id);
  };

  const handleBookmarkDrop = async (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!dragBookmarkId || dragBookmarkId === targetId) return;
    const ids = filteredBookmarks.map((b) => b.id);
    const fromIdx = ids.indexOf(dragBookmarkId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const newIds = [...ids];
    newIds.splice(fromIdx, 1);
    newIds.splice(toIdx, 0, dragBookmarkId);
    await reorderBookmarks(newIds);
    setDragBookmarkId(null);
    setDropBookmarkTarget(null);
  };

  const handleBookmarkDragEnd = () => {
    setDragBookmarkId(null);
    setDropBookmarkTarget(null);
  };

  const handleAddShortcut = async () => {
    if (!newShortcut.name || !newShortcut.url) return;
    let url = newShortcut.url;
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    await addSocialShortcut({ name: newShortcut.name, url, enabled: true });
    setNewShortcut({ name: '', url: '' });
    setShowAddShortcut(false);
  };

  const handleStartEditShortcut = (s: SocialShortcut) => {
    setEditingShortcutId(s.id);
    setTempEditShortcut({ name: s.name, url: s.url });
  };

  const handleSaveEditShortcut = async (id: string) => {
    if (!tempEditShortcut.name || !tempEditShortcut.url) return;
    let url = tempEditShortcut.url;
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    await updateSocialShortcut(id, { name: tempEditShortcut.name, url });
    setEditingShortcutId(null);
  };

  const currentFolder = viewState.selectedFolderId
    ? folders.find((f) => f.id === viewState.selectedFolderId)
    : null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q || !activeSearchEngine) return;
    saveToHistory(q);
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
    const encoded = encodeURIComponent(q);
    const isGoogle = activeSearchEngine.name.toLowerCase().includes('google');
    if (isGoogle && searchCategory === 'maps') {
      window.open(`https://www.google.com/maps/search/${encoded}`, '_blank');
      return;
    }
    const googleTbm: Record<string, string> = {
      images: '&tbm=isch',
      videos: '&tbm=vid',
      news: '&tbm=nws',
    };
    const categoryParam = isGoogle ? (googleTbm[searchCategory] || '') : '';
    window.open(`${activeSearchEngine.url}${encoded}${categoryParam}`, '_blank');
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDragEngineId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropTargetId(id);
  };

  const handleDragLeave = () => {
    setDropTargetId(null);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData('text/plain');
    if (sourceId === targetId) {
      setDragEngineId(null);
      setDropTargetId(null);
      return;
    }
    const ids = searchEngines.map((eng) => eng.id);
    const sourceIdx = ids.indexOf(sourceId);
    const targetIdx = ids.indexOf(targetId);
    if (sourceIdx === -1 || targetIdx === -1) {
      setDragEngineId(null);
      setDropTargetId(null);
      return;
    }
    ids.splice(sourceIdx, 1);
    ids.splice(targetIdx, 0, sourceId);
    reorderSearchEngines(ids);
    setDragEngineId(null);
    setDropTargetId(null);
  };

  const handleDragEnd = () => {
    setDragEngineId(null);
    setDropTargetId(null);
  };

  const handleAddEngine = async () => {
    if (!newEngine.name || !newEngine.url) return;
    const icon = newEngine.icon || newEngine.name.charAt(0).toUpperCase();
    const engine = await addSearchEngine({ name: newEngine.name, url: newEngine.url, icon });
    setNewEngine({ name: '', url: '', icon: '' });
    setShowAddEngine(false);
    setActiveSearchEngine(engine.id);
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      const result = await importFromChrome();
      await refresh();
      alert(`Imported ${result.folders} folders and ${result.bookmarks} bookmarks`);
    } catch {
      alert('Import failed. Make sure "bookmarks" permission is granted.');
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    try {
      const json = await exportToJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bookmarks-backup-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Export failed.');
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = await importFromJson(text);
      await refresh();
      alert(`Imported ${result.folders} folders and ${result.bookmarks} bookmarks`);
    } catch {
      alert('Invalid JSON file.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Handle shortcut recording mode
      if (recordingShortcut) {
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'Escape') {
          setRecordingShortcut(null);
          return;
        }
        const keys = [];
        if (e.ctrlKey || e.metaKey) keys.push('ctrl');
        if (e.shiftKey) keys.push('shift');
        if (e.altKey) keys.push('alt');
        if (e.key && !['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) {
          keys.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
        }
        const combo = keys.join('+');
        if (combo && combo !== 'ctrl' && combo !== 'shift' && combo !== 'alt') {
          const updated = keyboardShortcuts.map((s) =>
            s.id === recordingShortcut ? { ...s, keys: combo } : s
          );
          saveKeyboardShortcuts(updated);
          setRecordingShortcut(null);
        }
        return;
      }

      // Always allow Escape even in inputs
      if (e.key === 'Escape') {
        if (showShortcutHelp) { setShowShortcutHelp(false); return; }
        if (showSuggestions) { setShowSuggestions(false); setSelectedSuggestionIndex(-1); return; }
        if (showEnginePicker) { setShowEnginePicker(false); setEngineFilter(''); return; }
        if (showSettings) { setShowSettings(false); return; }
        if (showForm) { setShowForm(false); setEditBm(null); return; }
        if (showAddShortcut) { setShowAddShortcut(false); return; }
        return;
      }

      const target = e.target as HTMLElement;
      const isInputField = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable;

      // Show keyboard shortcut help with Ctrl+/ (or ? outside inputs)
      if ((e.key === '?' && !isInputField) || (e.ctrlKey && e.key === '/')) {
        e.preventDefault();
        setShowShortcutHelp(!showShortcutHelp);
        return;
      }

      // Allow modifier-based lock shortcut even when search input is focused
      const pressedKeys = [];
      if (e.ctrlKey || e.metaKey) pressedKeys.push('ctrl');
      if (e.shiftKey) pressedKeys.push('shift');
      if (e.altKey) pressedKeys.push('alt');
      if (e.key && !['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) {
        pressedKeys.push(e.key.toLowerCase());
      }
      const combo = pressedKeys.join('+');

      const lockShortcut = keyboardShortcuts.find((s) => s.id === 'lock_extension');
      if (lockShortcut && lockShortcut.keys.toLowerCase() === combo && (e.ctrlKey || e.metaKey || e.altKey || !isInputField)) {
        e.preventDefault();
        clearSessionUnlocked();
        setIsLocked(true);
        return;
      }

      // Don't trigger other shortcuts when typing in inputs
      if (isInputField) {
        return;
      }

      // Check shortcuts from storage
      for (const shortcut of keyboardShortcuts) {
        if (shortcut.keys.toLowerCase() === combo) {
          e.preventDefault();
          switch (shortcut.id) {
            case 'focus_search':
              setViewTab('search');
              setTimeout(() => searchInputRef.current?.focus(), 100);
              break;
            case 'new_bookmark':
              if (viewTab === 'bookmarks') setShowForm(true);
              else {
                // If not on bookmarks tab, switch to it first then show form
                setViewTab('bookmarks');
                setTimeout(() => setShowForm(true), 150);
              }
              break;
            case 'switch_search':
              setViewTab('search');
              setTimeout(() => searchInputRef.current?.focus(), 100);
              break;
            case 'switch_bookmarks':
              setViewTab('bookmarks');
              break;
            case 'toggle_view':
              setViewTab(viewTab === 'search' ? 'bookmarks' : 'search');
              if (viewTab === 'search') {
                // Switching from search to bookmarks, no focus needed
              } else {
                // Switching from bookmarks to search, focus input
                setTimeout(() => searchInputRef.current?.focus(), 100);
              }
              break;
            case 'focus_search_slash':
              setViewTab('search');
              setTimeout(() => searchInputRef.current?.focus(), 100);
              break;
            case 'open_popup':
              // This is handled by Chrome's native popup opening
              break;
            case 'close_modal':
              // Already handled by Escape above
              break;
            case 'lock_extension':
              // Lock the extension immediately
              clearSessionUnlocked();
              setIsLocked(true);
              break;
          }
          return;
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showEnginePicker, showSettings, showForm, showAddShortcut, viewTab, keyboardShortcuts, recordingShortcut, showSuggestions, showShortcutHelp]);

  return (
    <>
    <Layout sidebar={viewTab === 'bookmarks' ? <Sidebar /> : undefined}>
      {showWelcome && <WelcomeScreen onComplete={handleWelcomeComplete} />}
      {isLocked && <LockScreen onUnlock={() => {
        setIsLocked(false);
        setShowPostUnlockWelcome(true);
        setTimeout(() => setShowPostUnlockWelcome(false), 1500);
      }} />}
      {showPostUnlockWelcome && (
        <ProfileSplash subtitle="Unlocked" />
      )}
      <MouseFollower />
      {!isLocked && (
        <div className="relative h-full flex flex-col">
        {/* Search Page */}
        {viewTab === 'search' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 pt-6 pb-24 animate-fade-in relative overflow-hidden">
            {/* Top-left Weather Pill */}
            <div className="fixed top-4 left-5 z-30 select-none">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowWeatherMenu((v) => !v);
                    setShowGoogleApps(false);
                    setShowProfileMenu(false);
                  }}
                  className="glass inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] font-medium text-[#023047] dark:text-[#8ECAE6] hover:border-[#219EBC]/60 transition-colors cursor-pointer"
                  title="Weather details"
                >
                  {weather ? (
                    <>
                      <WeatherConditionIcon code={weather.code} isDay={weather.isDay} className="w-4 h-4 shrink-0" />
                      <span className="font-semibold tabular-nums">{formatTemp(weather.tempC, weatherUnit)}</span>
                      <span className="text-[#219EBC] dark:text-[#8ECAE6]/75 text-[12px] max-w-[130px] truncate">
                        {weather.city} · {getWeatherLabel(weather.code)}
                      </span>
                    </>
                  ) : (
                    <>
                      <CloudSun className="w-4 h-4 text-[#FFB703]" strokeWidth={1.75} />
                      <span className="text-[12px] text-[#219EBC] dark:text-[#8ECAE6]/80">
                        {weatherLoading ? 'Loading weather…' : 'Set weather city'}
                      </span>
                    </>
                  )}
                </button>

                {showWeatherMenu && (
                  <div className="absolute left-0 top-full mt-2 w-72 p-4 rounded-2xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/50 dark:border-[#219EBC]/40 shadow-[0_16px_48px_rgba(2,48,71,0.2)] z-50 animate-scale-in">
                    {weather ? (
                      <>
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                              <MapPin className="w-3.5 h-3.5 text-[#219EBC]" strokeWidth={1.75} />
                              <span>{weather.city}</span>
                            </div>
                            <div className="text-[11px] text-[#219EBC] dark:text-[#8ECAE6]/70 mt-0.5">
                              {getWeatherLabel(weather.code)} · Feels like {formatTemp(weather.feelsLikeC, weatherUnit)}
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                const next = weatherUnit === 'C' ? 'F' : 'C';
                                setWeatherUnit(next);
                                saveTempUnit(next);
                              }}
                              className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-[#8ECAE6]/20 dark:bg-[#219EBC]/25 text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/35 transition-colors"
                              title="Toggle °C / °F"
                            >
                              °{weatherUnit}
                            </button>
                            <button
                              type="button"
                              onClick={() => loadWeather(true)}
                              className="w-6 h-6 rounded-lg flex items-center justify-center text-[#219EBC] hover:bg-[#8ECAE6]/20 transition-colors"
                              title="Refresh weather"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-xl bg-[#8ECAE6]/10 dark:bg-[#219EBC]/15 border border-[#8ECAE6]/25 dark:border-[#219EBC]/25 mb-3">
                          <div className="flex items-center gap-2.5">
                            <WeatherConditionIcon code={weather.code} isDay={weather.isDay} className="w-8 h-8" />
                            <span className="text-[28px] font-light leading-none tabular-nums text-[#023047] dark:text-[#8ECAE6]">
                              {formatTemp(weather.tempC, weatherUnit)}
                            </span>
                          </div>
                          <div className="flex flex-col gap-1 text-[11px] text-[#023047]/80 dark:text-[#8ECAE6]/80">
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Droplets className="w-3 h-3 text-[#219EBC]" strokeWidth={1.75} />
                              {weather.humidity}%
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Wind className="w-3 h-3 text-[#219EBC]" strokeWidth={1.75} />
                              {Math.round(weather.windKmh)} km/h
                            </span>
                          </div>
                        </div>

                        {weather.daily.length > 1 && (
                          <div className="grid grid-cols-3 gap-1.5 mb-3">
                            {weather.daily.slice(1, 4).map((day) => {
                              const label = new Date(`${day.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
                              return (
                                <div
                                  key={day.date}
                                  className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#8ECAE6]/10 dark:bg-[#219EBC]/10"
                                >
                                  <span className="text-[11px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/80">{label}</span>
                                  <WeatherConditionIcon code={day.code} isDay className="w-4 h-4" />
                                  <span className="text-[11px] font-medium tabular-nums text-[#023047] dark:text-[#8ECAE6]">
                                    {formatTemp(day.maxC, weatherUnit)}
                                    <span className="text-[#219EBC]/70 dark:text-[#8ECAE6]/50 ml-1">{formatTemp(day.minC, weatherUnit)}</span>
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-[12px] text-[#219EBC] dark:text-[#8ECAE6]/80 mb-3">
                        Enter a city below to load local weather.
                      </div>
                    )}

                    {/* Change / Auto city */}
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const q = weatherCityInput.trim();
                        if (!q) return;
                        setWeatherCityError('');
                        setWeatherLoading(true);
                        try {
                          const found = await searchCityCoordinates(q);
                          if (!found) {
                            setWeatherCityError('City not found');
                            setWeatherLoading(false);
                            return;
                          }
                          saveCustomCity(found);
                          setWeatherCityInput('');
                          await loadWeather(true);
                        } catch {
                          setWeatherCityError('Lookup failed');
                          setWeatherLoading(false);
                        }
                      }}
                      className="flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        value={weatherCityInput}
                        onChange={(e) => setWeatherCityInput(e.target.value)}
                        placeholder="Change city..."
                        className="flex-1 min-w-0 h-8 px-2.5 rounded-lg text-[12px] bg-[#8ECAE6]/10 dark:bg-[#023047] border border-[#8ECAE6]/40 dark:border-[#219EBC]/40 text-[#023047] dark:text-[#8ECAE6] placeholder-[#219EBC]/60 focus:outline-none focus:border-[#219EBC]"
                      />
                      <button
                        type="submit"
                        className="h-8 px-2.5 rounded-lg text-[11px] font-semibold bg-[#219EBC] text-white hover:bg-[#023047] transition-colors"
                      >
                        Set
                      </button>
                      {weather?.isCustomCity && (
                        <button
                          type="button"
                          onClick={() => {
                            saveCustomCity(null);
                            loadWeather(true);
                          }}
                          className="h-8 px-2 rounded-lg text-[11px] font-medium text-[#219EBC] hover:bg-[#8ECAE6]/20 transition-colors"
                          title="Use automatic location"
                        >
                          Auto
                        </button>
                      )}
                    </form>
                    {weatherCityError && (
                      <div className="mt-1.5 text-[11px] text-[#FB8500]">{weatherCityError}</div>
                    )}

                    {/* Atmosphere Preview */}
                    <div className="mt-3 pt-2.5 border-t border-[#8ECAE6]/25 dark:border-[#219EBC]/25">
                      <div className="text-[10.5px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/75 mb-1.5">
                        Atmosphere {weatherPreviewScene ? '(Preview)' : '(Auto)'}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {[
                          { id: null as WeatherScene | null, label: 'Auto' },
                          { id: 'clear-day' as WeatherScene, label: 'Sunny' },
                          { id: 'clear-night' as WeatherScene, label: 'Night' },
                          { id: 'cloudy' as WeatherScene, label: 'Cloudy' },
                          { id: 'rain' as WeatherScene, label: 'Rain' },
                          { id: 'storm' as WeatherScene, label: 'Storm' },
                          { id: 'snow' as WeatherScene, label: 'Snow' },
                          { id: 'fog' as WeatherScene, label: 'Fog' },
                        ].map((opt) => {
                          const active = weatherPreviewScene === opt.id;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setWeatherPreviewScene(opt.id)}
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium transition-colors ${
                                active
                                  ? 'bg-[#219EBC] text-white'
                                  : 'bg-[#8ECAE6]/15 dark:bg-[#219EBC]/15 text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/30'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Google-style Top-Right Header (Gmail, Images, Apps, Profile) */}
            <div className="fixed top-4 right-5 z-30 flex items-center gap-3 select-none">
              <a
                href="https://mail.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-medium text-[#023047] dark:text-[#8ECAE6] hover:text-[#219EBC] dark:hover:text-[#FFB703] transition-colors"
              >
                Gmail
              </a>
              <a
                href="https://www.google.com/imghp"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-medium text-[#023047] dark:text-[#8ECAE6] hover:text-[#219EBC] dark:hover:text-[#FFB703] transition-colors"
              >
                Images
              </a>

              {/* 9-dot Google Apps launcher */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowGoogleApps((v) => !v); setShowProfileMenu(false); setShowWeatherMenu(false); }}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/25 dark:hover:bg-[#219EBC]/25 transition-colors"
                  title="Google apps"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="5" r="1.7" /><circle cx="12" cy="5" r="1.7" /><circle cx="19" cy="5" r="1.7" />
                    <circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" />
                    <circle cx="5" cy="19" r="1.7" /><circle cx="12" cy="19" r="1.7" /><circle cx="19" cy="19" r="1.7" />
                  </svg>
                </button>
                {showGoogleApps && (
                  <div className="absolute right-0 top-full mt-2 w-[312px] max-h-[400px] overflow-y-auto p-3 rounded-2xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/50 dark:border-[#219EBC]/40 shadow-[0_16px_48px_rgba(2,48,71,0.18)] z-50 animate-scale-in">
                    {/* Your favourites */}
                    <div className="p-2.5 mb-2.5 rounded-xl bg-[#8ECAE6]/10 dark:bg-[#219EBC]/15 border border-[#8ECAE6]/25 dark:border-[#219EBC]/25">
                      <div className="px-1.5 pb-2 text-[12px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                        Your favourites
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {FAVOURITE_GOOGLE_APPS.map((app) => (
                          <a
                            key={app.id}
                            href={app.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-[#8ECAE6]/25 dark:hover:bg-[#219EBC]/25 transition-colors"
                          >
                            {app.id === 'account' && chromeProfile.photoUrl ? (
                              <img
                                src={chromeProfile.photoUrl}
                                alt={app.label}
                                className="w-7 h-7 rounded-full object-cover border border-[#8ECAE6]/60 dark:border-[#219EBC]/60"
                              />
                            ) : (
                              <GoogleAppIcon id={app.id} />
                            )}
                            <span className="text-[11px] font-medium text-[#023047] dark:text-[#8ECAE6] truncate w-full text-center">{app.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* All Google Products */}
                    <div className="grid grid-cols-3 gap-1 px-1">
                      {MORE_GOOGLE_APPS.map((app) => (
                        <a
                          key={app.id}
                          href={app.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-[#8ECAE6]/20 dark:hover:bg-[#219EBC]/20 transition-colors"
                        >
                          <GoogleAppIcon id={app.id} />
                          <span className="text-[11px] font-medium text-[#023047] dark:text-[#8ECAE6] truncate w-full text-center">{app.label}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Avatar Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowProfileMenu((v) => !v); setShowGoogleApps(false); setShowWeatherMenu(false); }}
                  className="w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-[#8ECAE6] via-[#219EBC] to-[#FFB703] hover:scale-105 transition-transform"
                  title={chromeProfile.email || chromeProfile.displayName}
                >
                  <div className="w-full h-full rounded-full bg-[#023047] text-white flex items-center justify-center text-[12px] font-bold overflow-hidden">
                    {chromeProfile.photoUrl ? (
                      <img src={chromeProfile.photoUrl} alt={chromeProfile.displayName} className="w-full h-full object-cover" />
                    ) : (
                      chromeProfile.initials
                    )}
                  </div>
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 top-full mt-2 w-72 p-4 rounded-2xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/50 dark:border-[#219EBC]/40 shadow-[0_16px_48px_rgba(2,48,71,0.2)] z-50 animate-scale-in">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/80 truncate">
                        {chromeProfile.email || 'Local profile'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowProfileMenu(false)}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#219EBC] hover:bg-[#8ECAE6]/20"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#8ECAE6]/15 dark:bg-[#219EBC]/15 border border-[#8ECAE6]/35 dark:border-[#219EBC]/25">
                      <div className="relative shrink-0">
                        <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#8ECAE6] via-[#219EBC] to-[#FFB703]">
                          <div className="w-full h-full rounded-full bg-[#023047] text-white flex items-center justify-center text-[16px] font-bold overflow-hidden">
                            {chromeProfile.photoUrl ? (
                              <img src={chromeProfile.photoUrl} alt={chromeProfile.displayName} className="w-full h-full object-cover" />
                            ) : (
                              chromeProfile.initials
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setShowProfileMenu(false); setSettingsTab('appearance'); setShowSettings(true); }}
                          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white dark:bg-[#023047] border border-[#8ECAE6] text-[#219EBC] flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                          title="Change photo"
                        >
                          <Pencil className="w-2.5 h-2.5" strokeWidth={2} />
                        </button>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-bold text-[#023047] dark:text-[#8ECAE6] truncate">
                          {chromeProfile.displayName}
                        </div>
                        {chromeProfile.email && (
                          <div className="text-[11.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 truncate">
                            {chromeProfile.email}
                          </div>
                        )}
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#FFB703]/25 text-[#023047] dark:text-[#FFB703] text-[10px] font-bold">
                          Pro
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-col gap-1">
                      <a
                        href="https://myaccount.google.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-3 h-9 rounded-xl text-[12.5px] font-medium text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/20 dark:hover:bg-[#219EBC]/20 transition-colors"
                      >
                        <span>Manage Google Account</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#219EBC]" strokeWidth={1.75} />
                      </a>
                      <button
                        type="button"
                        onClick={() => { setShowProfileMenu(false); setSettingsTab('appearance'); setShowSettings(true); }}
                        className="flex items-center justify-between px-3 h-9 rounded-xl text-[12.5px] font-medium text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/20 dark:hover:bg-[#219EBC]/20 transition-colors text-left"
                      >
                        <span>Edit photo &amp; name</span>
                        <Pencil className="w-3.5 h-3.5 text-[#219EBC]" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {/* Dynamic Weather Atmosphere */}
            {(() => {
              const activeScene: WeatherScene =
                weatherPreviewScene ||
                (weather
                  ? getWeatherScene(weather.code, weather.isDay)
                  : now.getHours() >= 6 && now.getHours() < 18
                    ? 'clear-day'
                    : 'clear-night');
              const t = formatTime(now);
              return (
                <>
                  <WeatherAtmosphere scene={activeScene} />
                  <div className="relative z-10 flex flex-col items-center gap-2 mb-8 select-none">
                    {/* Weather Emblem right above Time & Date */}
                    <WeatherHeroEmblem scene={activeScene} />

                    {/* Date pill */}
                    <div className="glass inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[12px] font-medium text-[#023047] dark:text-[#8ECAE6]">
                      <span className="w-2 h-2 rounded-full bg-[#FFB703]" />
                      <span>{formatDate(now)}</span>
                    </div>

                    {/* Clock — Curved-Horizon Glass Widget */}
                    <div className="relative w-[276px] sm:w-[308px] rounded-[28px] bg-white/85 dark:bg-[#023047]/85 backdrop-blur-2xl border border-[#8ECAE6]/55 dark:border-[#219EBC]/40 shadow-[0_20px_50px_rgba(2,48,71,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden pt-4 pb-4 mt-1">
                      {/* Soft internal atmospheric glow */}
                      <div
                        className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 w-[240px] h-[110px] rounded-full blur-2xl opacity-35 dark:opacity-40"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(251,133,0,0.45) 0%, rgba(33,158,188,0.5) 50%, rgba(142,202,230,0.4) 100%)',
                        }}
                      />

                      {/* Top Label */}
                      <div className="relative z-10 text-center text-[12px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/85 tracking-wide">
                        Local Time · {t.period}
                      </div>

                      {/* Hours : Minutes */}
                      <div className="relative z-10 flex items-start justify-center gap-4 mt-2 px-5">
                        <div className="flex flex-col items-center">
                          <span className="text-[44px] sm:text-[50px] font-semibold text-[#023047] dark:text-white leading-none tracking-[-0.03em] tabular-nums">
                            {t.hh}
                          </span>
                          <span className="text-[11px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/70 mt-1.5">
                            Hours
                          </span>
                        </div>

                        <span className="text-[36px] sm:text-[42px] font-light text-[#219EBC] dark:text-[#8ECAE6]/80 leading-none mt-0.5">
                          :
                        </span>

                        <div className="flex flex-col items-center">
                          <span className="text-[44px] sm:text-[50px] font-semibold text-[#023047] dark:text-white leading-none tracking-[-0.03em] tabular-nums">
                            {t.mm}
                          </span>
                          <span className="text-[11px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/70 mt-1.5">
                            Minutes
                          </span>
                        </div>
                      </div>

                      {/* Curved Segmented Horizon Bar */}
                      <div className="relative z-10 w-full -mt-1">
                        <svg viewBox="0 0 300 32" className="w-full h-7 overflow-visible" fill="none">
                          {/* Track base */}
                          <path
                            d="M 4 6 Q 14 26 42 26 L 258 26 Q 286 26 296 6"
                            stroke="currentColor"
                            className="text-[#8ECAE6]/25 dark:text-[#8ECAE6]/20"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                          {/* Segmented palette arcs */}
                          <path
                            d="M 4 6 Q 14 26 42 26 L 52 26"
                            stroke="#FB8500"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 58 26 L 128 26"
                            stroke="#219EBC"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 134 26 L 194 26"
                            stroke="#8ECAE6"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 200 26 L 246 26"
                            stroke="#FFB703"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                          {/* Live seconds indicator dot riding along the bar */}
                          <circle
                            cx={58 + (now.getSeconds() / 59) * 188}
                            cy={26}
                            r="3.2"
                            fill="#FFFFFF"
                            stroke="#023047"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>

                      {/* Compact 2-Column Info Footer */}
                      <div className="relative z-10 grid grid-cols-2 gap-x-4 gap-y-1.5 px-6 pt-1 text-[11.5px] font-medium text-[#023047] dark:text-[#8ECAE6]">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#FB8500] shrink-0" />
                          <span className="tabular-nums">{t.ss}s Seconds</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#FFB703] shrink-0" />
                          <span>{theme === 'light' ? 'Daytime' : 'Nighttime'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#219EBC] shrink-0" />
                          <span className="truncate">{weather ? weather.city : 'Local'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#8ECAE6] shrink-0" />
                          <span className="tabular-nums truncate">
                            {weather ? `${formatTemp(weather.tempC, weatherUnit)} · ${getWeatherLabel(weather.code)}` : t.period}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}

            {/* Command Search Bar */}
            <form onSubmit={handleSearch} className="max-w-xl w-full mx-auto relative z-20">
              <div
                className={`flex items-center bg-white dark:bg-[#181a1e] rounded-xl border transition-colors duration-150 ${
                  isSearchFocused
                    ? 'border-[#093C5D] dark:border-[#f4f4f5]/40 ring-2 ring-[#093C5D]/15 dark:ring-white/10'
                    : 'border-zinc-900/[0.1] dark:border-zinc-100/[0.1]'
                } shadow-[0_2px_8px_rgba(24,24,27,0.04)] dark:shadow-none`}
              >
                {activeSearchEngine && (
                  <button
                    type="button"
                    onClick={() => setShowEnginePicker(true)}
                    className="flex items-center pl-3 pr-2.5 gap-2 h-11 hover:bg-[#f0f0ed] dark:hover:bg-[#1f2228] transition-colors cursor-pointer rounded-l-xl border-r border-zinc-900/[0.08] dark:border-zinc-100/[0.08] shrink-0"
                    title="Switch search engine"
                  >
                    <SearchEngineIcon name={activeSearchEngine.name} url={activeSearchEngine.url} size={20} />
                    <span className="hidden sm:inline text-[13px] font-medium text-[#52525b] dark:text-[#a1a1aa] max-w-[96px] truncate">
                      {activeSearchEngine.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#71717a]" strokeWidth={1.5} />
                  </button>
                )}
                <div className="flex-1 min-w-0 relative flex items-center">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSelectedSuggestionIndex(-1);
                      setShowSuggestions(e.target.value.trim().length >= 3);
                    }}
                    onFocus={() => { setIsSearchFocused(true); if (searchQuery.trim().length >= 3) setShowSuggestions(true); }}
                    onBlur={() => { setIsSearchFocused(false); setTimeout(() => setShowSuggestions(false), 150); }}
                    onKeyDown={(e) => {
                      if (!showSuggestions || filteredSuggestions.length === 0) return;
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setSelectedSuggestionIndex((prev) => (prev < filteredSuggestions.length - 1 ? prev + 1 : 0));
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : filteredSuggestions.length - 1));
                      } else if (e.key === 'Enter' && selectedSuggestionIndex >= 0) {
                        e.preventDefault();
                        setSearchQuery(filteredSuggestions[selectedSuggestionIndex]);
                        setShowSuggestions(false);
                        setSelectedSuggestionIndex(-1);
                      }
                    }}
                    placeholder={`Search ${activeSearchEngine?.name || 'web'}`}
                    className="w-full pl-3 pr-12 h-11 text-[14px] bg-transparent text-[#18181b] dark:text-[#f4f4f5] placeholder-[#71717a] border-0 focus:outline-none"
                    autoFocus
                  />
                  {!searchQuery && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:flex">
                      <kbd className="ui-kbd">/</kbd>
                    </div>
                  )}
                  {searchQuery && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:flex">
                      <kbd className="ui-kbd">↵</kbd>
                    </div>
                  )}

                  {/* Search Suggestions Dropdown */}
                  {showSuggestions && filteredSuggestions.length > 0 && (
                    <div
                      ref={suggestionsRef}
                      className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#181a1e] rounded-xl shadow-[0_8px_24px_rgba(24,24,27,0.1)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] overflow-hidden z-50 animate-fade-in"
                    >
                      <div className="px-3 py-2 flex items-center justify-between border-b border-zinc-900/[0.06] dark:border-zinc-100/[0.06]">
                        <span className="text-[12px] font-medium text-[#71717a]">Recent</span>
                        <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); clearSearchHistory(); }}
                          className="text-[12px] font-medium text-[#52525b] hover:text-[#18181b] dark:text-[#a1a1aa] dark:hover:text-[#f4f4f5] transition-colors"
                        >
                          Clear
                        </button>
                      </div>
                      {filteredSuggestions.map((suggestion, index) => (
                        <button
                          key={suggestion}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setSearchQuery(suggestion);
                            setShowSuggestions(false);
                            setSelectedSuggestionIndex(-1);
                          }}
                          className={`w-full flex items-center gap-2 px-3 h-9 text-left transition-colors ${
                            index === selectedSuggestionIndex
                              ? 'bg-[#f0f0ed] dark:bg-[#1f2228]'
                              : 'hover:bg-[#f0f0ed]/60 dark:hover:bg-[#1f2228]/60'
                          }`}
                        >
                          <Clock className="w-4 h-4 text-[#71717a] shrink-0" strokeWidth={1.5} />
                          <span className="text-[13px] text-[#18181b] dark:text-[#f4f4f5] truncate">{suggestion}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  className="mr-1.5 w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm hover:opacity-90 active:scale-95 transition-all shrink-0"
                  style={{ backgroundColor: getEngineThemeColor(activeSearchEngine?.name || '') }}
                  title="Search"
                >
                  <SearchIcon className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </form>

            {/* Categories Bar */}
            <div className="glass relative z-10 flex items-center justify-center flex-wrap gap-1 rounded-full p-1 mt-5">
              {CATEGORIES.map((cat) => {
                const isActive = searchCategory === cat.id;
                const tc = getEngineThemeColor(activeSearchEngine?.name || '');
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSearchCategory(cat.id)}
                    title={cat.label}
                    className={`flex items-center gap-2 px-3.5 h-8 rounded-full text-[12px] font-semibold transition-all duration-150 select-none ${
                      isActive
                        ? 'bg-white dark:bg-[#1f273b] shadow-sm'
                        : 'text-[#64748b] hover:text-[#0f172a] dark:hover:text-[#f8fafc]'
                    }`}
                    style={isActive ? { color: tc } : {}}
                  >
                    {cat.icon}
                    <span className="hidden sm:inline">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 10-Hour Today's Weather Lineup with left/right edge fade */}
            {weather && weather.hourly && weather.hourly.length > 0 && (
              <div
                className="relative z-10 w-full max-w-5xl mx-auto mt-8 px-4 select-none"
                style={{
                  maskImage: 'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)',
                }}
              >
                <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar py-2">
                  {weather.hourly.slice(0, 10).map((hour, idx) => {
                    const d = new Date(hour.time);
                    const hourLabel = idx === 0
                      ? 'Now'
                      : d.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
                    const dateStr = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
                    return (
                      <button
                        key={hour.time}
                        type="button"
                        onClick={() => setShowWeatherMenu(true)}
                        className={`flex-1 min-w-[74px] flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-2xl transition-colors cursor-pointer ${
                          idx === 0
                            ? 'bg-[#8ECAE6]/20 dark:bg-[#219EBC]/25 border border-[#8ECAE6]/40 dark:border-[#219EBC]/45'
                            : 'hover:bg-[#8ECAE6]/15 dark:hover:bg-[#219EBC]/15'
                        }`}
                        title={`${hourLabel} (${dateStr}) · ${getWeatherLabel(hour.code)}`}
                      >
                        <div className="flex flex-col items-center leading-tight">
                          <span className={`text-[11.5px] font-semibold tabular-nums ${idx === 0 ? 'text-[#023047] dark:text-[#FFB703]' : 'text-[#023047] dark:text-[#8ECAE6]'}`}>
                            {hourLabel}
                          </span>
                          <span className="text-[10px] text-[#219EBC] dark:text-[#8ECAE6]/70 tabular-nums mt-0.5">
                            {dateStr}
                          </span>
                        </div>
                        <WeatherConditionIcon code={hour.code} isDay={hour.isDay} className="w-5 h-5 my-0.5" />
                        <span className="text-[12px] font-semibold tabular-nums text-[#023047] dark:text-[#8ECAE6]">
                          {formatTemp(hour.tempC, weatherUnit)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bookmarks Page */}
        {viewTab === 'bookmarks' && (() => {
          const visibleBookmarks = bookmarkSearch.trim()
            ? filteredBookmarks.filter((b) => {
                const q = bookmarkSearch.toLowerCase();
                return (
                  b.title.toLowerCase().includes(q) ||
                  b.url.toLowerCase().includes(q) ||
                  (b.tags || []).some((t) => t.toLowerCase().includes(q))
                );
              })
            : filteredBookmarks;

          return (
            <div className="flex-1 flex flex-col p-6 sm:p-8 animate-fade-in overflow-y-auto">
              {/* Header & Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-[#8ECAE6]/30 dark:border-[#219EBC]/25">
                <div className="flex items-center gap-3 pl-10 lg:pl-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 border border-[#8ECAE6]/40 dark:border-[#219EBC]/35 flex items-center justify-center shrink-0">
                    <BookmarkIcon className="w-5 h-5 text-[#219EBC] dark:text-[#FFB703]" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-[20px] font-semibold text-[#023047] dark:text-[#8ECAE6] tracking-[-0.015em] leading-tight">
                        {currentFolder ? currentFolder.name : 'All bookmarks'}
                      </h2>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums bg-[#8ECAE6]/25 dark:bg-[#219EBC]/25 text-[#023047] dark:text-[#8ECAE6]">
                        {visibleBookmarks.length}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#219EBC] dark:text-[#8ECAE6]/70 mt-0.5">
                      {currentFolder ? 'Folder collection' : 'Organized bookmarks & quick links'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 sm:w-56">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#219EBC] pointer-events-none" strokeWidth={1.75} />
                    <input
                      type="text"
                      value={bookmarkSearch}
                      onChange={(e) => setBookmarkSearch(e.target.value)}
                      placeholder="Filter bookmarks"
                      className="w-full h-9 pl-9 pr-8 rounded-xl text-[13px] bg-white/85 dark:bg-[#023047]/80 border border-[#8ECAE6]/45 dark:border-[#219EBC]/40 text-[#023047] dark:text-[#8ECAE6] placeholder-[#219EBC]/60 focus:outline-none focus:border-[#219EBC]"
                    />
                    {bookmarkSearch && (
                      <button
                        type="button"
                        onClick={() => setBookmarkSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#219EBC] hover:text-[#023047] dark:hover:text-[#FFB703]"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    )}
                  </div>

                  {/* Grid / List View Switcher */}
                  <div className="flex items-center p-0.5 rounded-xl bg-[#8ECAE6]/15 dark:bg-[#219EBC]/15 border border-[#8ECAE6]/35 dark:border-[#219EBC]/30">
                    <button
                      type="button"
                      onClick={() => setBookmarkViewMode('grid')}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                        bookmarkViewMode === 'grid'
                          ? 'bg-white dark:bg-[#023047] text-[#023047] dark:text-[#FFB703] shadow-sm'
                          : 'text-[#219EBC] dark:text-[#8ECAE6]/70 hover:text-[#023047]'
                      }`}
                      title="Grid view"
                    >
                      <LayoutGrid className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookmarkViewMode('list')}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                        bookmarkViewMode === 'list'
                          ? 'bg-white dark:bg-[#023047] text-[#023047] dark:text-[#FFB703] shadow-sm'
                          : 'text-[#219EBC] dark:text-[#8ECAE6]/70 hover:text-[#023047]'
                      }`}
                      title="List view"
                    >
                      <List className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleImport}
                    disabled={importing}
                    className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl bg-[#8ECAE6]/20 hover:bg-[#8ECAE6]/35 dark:bg-[#219EBC]/20 dark:hover:bg-[#219EBC]/35 text-[#023047] dark:text-[#8ECAE6] text-[12.5px] font-medium transition-colors disabled:opacity-50 shrink-0"
                    title="Import Chrome bookmarks with folders"
                  >
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span className="hidden sm:inline">{importing ? 'Importing…' : 'Import Chrome'}</span>
                  </button>

                  <button
                    onClick={() => setShowForm(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#219EBC] hover:bg-[#023047] dark:bg-[#FFB703] dark:hover:bg-[#FB8500] text-white dark:text-[#023047] text-[12.5px] font-semibold transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2} />
                    <span>Add bookmark</span>
                  </button>
                </div>
              </div>

              {/* Tags */}
              <TagFilter />

              {/* Content */}
              <div className="flex-1 overflow-y-auto min-h-0 pr-1 pb-24 flex flex-col">
                {visibleBookmarks.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center py-12">
                    <div className="rounded-3xl bg-white/85 dark:bg-[#023047]/80 border border-[#8ECAE6]/45 dark:border-[#219EBC]/35 shadow-[0_16px_40px_rgba(2,48,71,0.10)] max-w-sm w-full p-7 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 flex items-center justify-center mx-auto mb-3.5">
                        <BookmarkIcon className="w-6 h-6 text-[#219EBC] dark:text-[#FFB703]" strokeWidth={1.75} />
                      </div>
                      <p className="text-[16px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                        {bookmarkSearch ? 'No matching bookmarks' : 'No bookmarks yet'}
                      </p>
                      <p className="text-[12.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 mt-1">
                        {bookmarkSearch
                          ? 'Try a different keyword or clear the filter'
                          : 'Add a bookmark or import your Chrome bookmarks with folders'}
                      </p>
                      <div className="flex items-center justify-center gap-2 mt-5">
                        {bookmarkSearch ? (
                          <button
                            type="button"
                            onClick={() => setBookmarkSearch('')}
                            className="px-4 h-9 rounded-xl bg-[#8ECAE6]/20 text-[#023047] dark:text-[#8ECAE6] text-[12.5px] font-medium hover:bg-[#8ECAE6]/35 transition-colors"
                          >
                            Clear filter
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setShowForm(true)}
                              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-[#219EBC] hover:bg-[#023047] dark:bg-[#FFB703] dark:hover:bg-[#FB8500] text-white dark:text-[#023047] text-[12.5px] font-semibold transition-colors"
                            >
                              <Plus className="w-4 h-4" strokeWidth={2} />
                              Add bookmark
                            </button>
                            <button
                              type="button"
                              onClick={handleImport}
                              disabled={importing}
                              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#8ECAE6]/20 hover:bg-[#8ECAE6]/35 dark:bg-[#219EBC]/25 text-[#023047] dark:text-[#8ECAE6] text-[12.5px] font-medium transition-colors disabled:opacity-50"
                            >
                              <Upload className="w-3.5 h-3.5" strokeWidth={1.75} />
                              {importing ? 'Importing…' : 'Import Chrome'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ) : bookmarkViewMode === 'grid' ? (
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 xl:grid-cols-10 gap-5 sm:gap-6 justify-items-center pt-3">
                    {visibleBookmarks.map((bookmark) => (
                      <BookmarkCard
                        key={bookmark.id}
                        bookmark={bookmark}
                        onEdit={handleEditBm}
                        onDragStart={handleBookmarkDragStart}
                        onDragOver={handleBookmarkDragOver}
                        onDrop={handleBookmarkDrop}
                        onDragEnd={handleBookmarkDragEnd}
                        isDragging={dragBookmarkId === bookmark.id}
                        isDropTarget={dropBookmarkTarget === bookmark.id}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2 pt-2 max-w-4xl">
                    {visibleBookmarks.map((bookmark) => {
                      let domain = bookmark.url;
                      try {
                        domain = new URL(bookmark.url).hostname.replace('www.', '');
                      } catch {}
                      const faviconSrc =
                        (bookmark.favicon && !bookmark.favicon.includes('favicon-dark') ? bookmark.favicon : '') ||
                        `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
                      return (
                        <div
                          key={bookmark.id}
                          className="group flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/80 dark:bg-[#023047]/75 border border-[#8ECAE6]/40 dark:border-[#219EBC]/30 hover:border-[#219EBC] transition-colors"
                        >
                          <img
                            src={faviconSrc}
                            alt=""
                            className="w-6 h-6 rounded-lg object-contain shrink-0"
                          />
                          <a
                            href={bookmark.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 min-w-0"
                          >
                            <div className="text-[13.5px] font-semibold text-[#023047] dark:text-[#8ECAE6] group-hover:text-[#219EBC] dark:group-hover:text-[#FFB703] truncate">
                              {bookmark.title}
                            </div>
                            <div className="text-[11.5px] text-[#219EBC] dark:text-[#8ECAE6]/70 truncate">
                              {domain}
                            </div>
                          </a>
                          {bookmark.tags && bookmark.tags.length > 0 && (
                            <div className="hidden sm:flex items-center gap-1">
                              {bookmark.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 text-[#023047] dark:text-[#8ECAE6]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => handleEditBm(bookmark)}
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#219EBC] hover:bg-[#8ECAE6]/20 transition-colors"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Bookmarks Page */}
      </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md flex items-center justify-center z-50 animate-fade-in p-4" onClick={() => setShowSettings(false)}>
          <div className="modern-modal overflow-hidden w-full max-w-3xl h-[85vh] md:h-[560px] flex flex-col md:flex-row animate-scale-in" onClick={(e) => e.stopPropagation()}>
            
            {/* Left Sidebar Tabs */}
            <div className="w-full md:w-[200px] bg-[#f7f7f5] dark:bg-[#14161a] border-b md:border-b-0 md:border-r border-zinc-900/[0.08] dark:border-zinc-100/[0.08] p-4 flex flex-col md:justify-between shrink-0 select-none">
              <div className="space-y-4 flex flex-col w-full">
                {/* Header */}
                <div className="hidden md:flex items-center gap-2 px-2 py-1">
                  <SettingsIcon className="w-4 h-4 text-[#71717a]" strokeWidth={1.5} />
                  <h3 className="text-[14px] font-semibold text-[#18181b] dark:text-[#f4f4f5]">Settings</h3>
                </div>
 
                {/* Tab Items */}
                <div className="flex flex-row md:flex-col gap-1 w-full overflow-x-auto md:overflow-x-visible pb-1 md:pb-0 scrollbar-none">
                  {[
                    { id: 'appearance', label: 'Appearance', icon: <Sun className="w-4 h-4 shrink-0" strokeWidth={1.5} /> },
                    { id: 'engines', label: 'Search engines', icon: <SearchIcon className="w-4 h-4 shrink-0" strokeWidth={1.5} /> },
                    { id: 'shortcuts', label: 'Social shortcuts', icon: <Link2 className="w-4 h-4 shrink-0" strokeWidth={1.5} /> },
                    { id: 'data', label: 'Data and backup', icon: <HardDrive className="w-4 h-4 shrink-0" strokeWidth={1.5} /> },
                    { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4 shrink-0" strokeWidth={1.5} /> },
                    { id: 'adult', label: 'Adult mode', icon: <Eye className="w-4 h-4 shrink-0" strokeWidth={1.5} /> },
                    { id: 'keyboard', label: 'Shortcuts', icon: <Keyboard className="w-4 h-4 shrink-0" strokeWidth={1.5} /> },
                    {
                      id: 'developer',
                      label: 'Developer',
                      icon: (
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                        </svg>
                      ),
                    },
                  ].map((tabItem) => {
                    const isActive = settingsTab === tabItem.id;
                    return (
                      <button
                        key={tabItem.id}
                        onClick={() => setSettingsTab(tabItem.id as any)}
                        className={`flex items-center gap-2 px-3 h-8 rounded-lg text-[13px] font-medium transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-white dark:bg-[#1f2228] text-[#18181b] dark:text-[#f4f4f5] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08]'
                            : 'text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5] hover:bg-zinc-900/[0.03] dark:hover:bg-zinc-100/[0.03]'
                        }`}
                      >
                        {tabItem.icon}
                        <span>{tabItem.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
 
              {/* Close / Done Button */}
              <button
                onClick={() => setShowSettings(false)}
                className="hidden md:block w-full h-8 bg-white dark:bg-[#1f2228] hover:bg-[#f0f0ed] dark:hover:bg-[#262a31] text-[#18181b] dark:text-[#f4f4f5] text-[13px] font-medium rounded-lg border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] transition-colors text-center mt-4 md:mt-0"
              >
                Done
              </button>
            </div>
 
            {/* Right Content Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-transparent">
              {/* Content Header */}
              <div className="flex items-center justify-between px-6 h-12 border-b border-zinc-900/[0.08] dark:border-zinc-100/[0.08] shrink-0">
                <h4 className="text-[14px] font-semibold text-[#18181b] dark:text-[#f4f4f5]">
                  {settingsTab === 'appearance' && 'Appearance'}
                  {settingsTab === 'engines' && 'Search engines'}
                  {settingsTab === 'shortcuts' && 'Social shortcuts'}
                  {settingsTab === 'data' && 'Data and backup'}
                  {settingsTab === 'security' && 'Security'}
                  {settingsTab === 'adult' && 'Adult mode'}
                  {settingsTab === 'keyboard' && 'Keyboard shortcuts'}
                  {settingsTab === 'developer' && 'Developer'}
                </h4>
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5] hover:bg-[#f0f0ed] dark:hover:bg-[#1f2228] transition-colors"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Scrollable Content Body */}
              <div key={settingsTab} className="flex-1 overflow-y-auto p-4 md:p-5 min-h-0 animate-fade-in">
                {/* 1. Appearance Tab */}
                {settingsTab === 'appearance' && (
                  <div className="space-y-5">
                    <div>
                      <span className="text-[12px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/75 px-1">Theme</span>
                      <div className="mt-2 rounded-xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/40 dark:border-[#219EBC]/30 p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 flex items-center justify-center shrink-0">
                            {theme === 'light' ? (
                              <Sun className="w-4.5 h-4.5 text-[#FFB703]" strokeWidth={1.75} />
                            ) : (
                              <Moon className="w-4.5 h-4.5 text-[#8ECAE6]" strokeWidth={1.75} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                              Automatic ({theme === 'light' ? 'Light · Daytime' : 'Dark · Nighttime'})
                            </div>
                            <div className="text-[11.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 mt-0.5">
                              Switches automatically between Light and Dark based on your local sunrise, sunset, and outdoor weather.
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#219EBC]/15 text-[#219EBC] dark:text-[#8ECAE6] shrink-0">
                            Auto
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Profile Photo & Name */}
                    <div>
                      <span className="text-[12px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/75 px-1">Profile display</span>
                      <div className="mt-2 rounded-xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/40 dark:border-[#219EBC]/30 p-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-[#219EBC] text-white flex items-center justify-center text-[15px] font-bold overflow-hidden shrink-0">
                            {profilePhoto ? (
                              <img src={profilePhoto} alt="" className="w-full h-full object-cover" />
                            ) : (
                              (profileName.trim().slice(0, 2) || 'SM').toUpperCase()
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => profilePhotoRef.current?.click()}
                              className="ios-btn-primary px-3 h-8 text-[12px]"
                            >
                              Upload photo
                            </button>
                            {profilePhoto && (
                              <button
                                type="button"
                                onClick={async () => {
                                  setProfilePhoto('');
                                  await saveSettings({ profilePhoto: '' });
                                }}
                                className="ios-btn px-3 h-8 text-[12px] bg-[#FB8500]/15 text-[#FB8500]"
                              >
                                Remove
                              </button>
                            )}
                            <input
                              ref={profilePhotoRef}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = async (ev) => {
                                  const dataUrl = ev.target?.result as string;
                                  setProfilePhoto(dataUrl);
                                  await saveSettings({ profilePhoto: dataUrl });
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            placeholder="Custom name (optional — defaults to Chrome email)"
                            className="ios-input flex-1 h-9 text-[12.5px]"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              await saveSettings({ profileName: profileName.trim() });
                            }}
                            className="ios-btn-primary px-3 h-9 text-[12px] shrink-0"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Search Engines Tab */}
                {settingsTab === 'engines' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-bold text-[#8e8e93] uppercase tracking-wider">Search Engines</span>
                      <button
                        onClick={() => setShowAddEngine(!showAddEngine)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-[7px] text-[11px] font-bold text-primary-500 hover:bg-primary-500/10 transition-all active:scale-95"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                        </svg>
                        Add
                      </button>
                    </div>

                    {showAddEngine && (
                      <div className="bg-[#f2f2f7]/60 dark:bg-[#3a3a3c]/30 rounded-[14px] p-4 border border-[#c6c6c8]/15 dark:border-[#38383a]/15 animate-fade-in space-y-3">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <div className="flex items-center gap-3 flex-1">
                            <SearchEngineIcon name={newEngine.name || '?'} url={newEngine.url} size={28} />
                            <input
                              value={newEngine.name}
                              onChange={(e) => setNewEngine((p) => ({ ...p, name: e.target.value, icon: e.target.value ? e.target.value.charAt(0).toUpperCase() : '' }))}
                              placeholder="Engine name (e.g. Google)"
                              className="flex-1 ios-input text-[13px] py-2 px-3 bg-white dark:bg-[#2c2c2e]"
                            />
                          </div>
                          <input
                            value={newEngine.icon}
                            onChange={(e) => setNewEngine((p) => ({ ...p, icon: e.target.value }))}
                            placeholder="Icon"
                            maxLength={3}
                            className="w-full sm:w-16 ios-input text-[13px] text-center py-2 bg-white dark:bg-[#2c2c2e]"
                          />
                        </div>
                        <input
                          value={newEngine.url}
                          onChange={(e) => setNewEngine((p) => ({ ...p, url: e.target.value }))}
                          placeholder="Search query URL (e.g. https://google.com/search?q=)"
                          className="w-full ios-input text-[13px] py-2 px-3 bg-white dark:bg-[#2c2c2e]"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => { setShowAddEngine(false); setNewEngine({ name: '', url: '', icon: '' }); }}
                            className="px-4 py-2 text-[12px] font-bold text-[#8e8e93] bg-[#f2f2f7] dark:bg-[#3a3a3c] rounded-[10px] hover:bg-[#e5e5ea] dark:hover:bg-[#48484a] transition-all active:scale-95"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleAddEngine}
                            disabled={!newEngine.name || !newEngine.url}
                            className="px-4 py-2 text-[12px] font-bold ios-btn-primary disabled:opacity-40 disabled:scale-100"
                          >
                            Save Engine
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="rounded-[12px] bg-[#f2f2f7]/40 dark:bg-white/5 border border-[#c6c6c8]/10 dark:border-white/5 overflow-hidden divide-y divide-[#c6c6c8]/8 dark:divide-white/5">
                      {searchEngines.map((engine, index) => (
                        <div
                          key={engine.id}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] group transition-colors"
                        >
                          <span className="text-[10px] text-[#8e8e93] w-3 text-right flex-shrink-0 font-bold">{index + 1}</span>
                          <div className="w-7 h-7 flex items-center justify-center bg-white dark:bg-[#2c2c2e] shadow-sm border border-[#c6c6c8]/10 dark:border-white/5 rounded-[7px] shrink-0">
                            <SearchEngineIcon name={engine.name} url={engine.url} size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12.5px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7] truncate">{engine.name}</div>
                          </div>
                          <button
                            onClick={() => {
                              if (searchEngines.length <= 1) return;
                              deleteSearchEngine(engine.id);
                            }}
                            className="w-6 h-6 rounded-[6px] flex items-center justify-center text-[#ff3b30] opacity-0 group-hover:opacity-100 transition-all hover:bg-[#ff3b30]/10"
                            disabled={searchEngines.length <= 1}
                            title="Delete"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Social Shortcuts Tab */}
                {settingsTab === 'shortcuts' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-bold text-[#8e8e93] uppercase tracking-wider">Social Shortcuts</span>
                      <button
                        onClick={() => setShowAddShortcut(!showAddShortcut)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-[7px] text-[11px] font-bold text-primary-500 hover:bg-primary-500/10 transition-all active:scale-95"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                        </svg>
                        Add
                      </button>
                    </div>

                    {showAddShortcut && (
                      <div className="bg-[#f2f2f7]/60 dark:bg-[#3a3a3c]/30 rounded-[14px] p-4 border border-[#c6c6c8]/15 dark:border-[#38383a]/15 animate-fade-in space-y-3">
                        <input
                          value={newShortcut.name}
                          onChange={(e) => setNewShortcut((p) => ({ ...p, name: e.target.value }))}
                          placeholder="Shortcut name (e.g. Facebook)"
                          className="w-full ios-input text-[13px] py-2 px-3 bg-white dark:bg-[#2c2c2e]"
                        />
                        <input
                          value={newShortcut.url}
                          onChange={(e) => setNewShortcut((p) => ({ ...p, url: e.target.value }))}
                          placeholder="Link URL (e.g. https://facebook.com)"
                          className="w-full ios-input text-[13px] py-2 px-3 bg-white dark:bg-[#2c2c2e]"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => { setShowAddShortcut(false); setNewShortcut({ name: '', url: '' }); }}
                            className="px-4 py-2 text-[12px] font-bold text-[#8e8e93] bg-[#f2f2f7] dark:bg-[#3a3a3c] rounded-[10px] hover:bg-[#e5e5ea] dark:hover:bg-[#48484a] transition-all active:scale-95"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleAddShortcut}
                            disabled={!newShortcut.name || !newShortcut.url}
                            className="px-4 py-2 text-[12px] font-bold ios-btn-primary disabled:opacity-40 disabled:scale-100"
                          >
                            Save Shortcut
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="rounded-[12px] bg-[#f2f2f7]/40 dark:bg-white/5 border border-[#c6c6c8]/10 dark:border-white/5 overflow-hidden divide-y divide-[#c6c6c8]/8 dark:divide-white/5">
                      {socialShortcuts.map((shortcut) => (
                        <div
                          key={shortcut.id}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] group transition-colors"
                        >
                          <button
                            onClick={() => updateSocialShortcut(shortcut.id, { enabled: !shortcut.enabled })}
                            className="ios-switch shrink-0"
                            aria-checked={shortcut.enabled}
                            style={{ '--switch-active-color': getEngineThemeColor(activeSearchEngine?.name || '') } as React.CSSProperties}
                          >
                            <span className="ios-switch-handle" />
                          </button>

                          <div className="w-7 h-7 flex items-center justify-center shrink-0 bg-white dark:bg-[#2c2c2e] shadow-sm border border-[#c6c6c8]/10 dark:border-white/5 rounded-[7px]">
                            {getSocialIcon(shortcut.url, shortcut.name)}
                          </div>

                          <div className="flex-1 min-w-0">
                            {editingShortcutId === shortcut.id ? (
                              <div className="space-y-1.5 py-0.5 animate-fade-in">
                                <input
                                  value={tempEditShortcut.name}
                                  onChange={(e) => setTempEditShortcut((p) => ({ ...p, name: e.target.value }))}
                                  className="w-full text-[12px] py-1 px-2 bg-white dark:bg-[#2c2c2e] border border-[#c6c6c8]/30 dark:border-[#38383a]/30 rounded-[6px] focus:outline-none"
                                />
                                <input
                                  value={tempEditShortcut.url}
                                  onChange={(e) => setTempEditShortcut((p) => ({ ...p, url: e.target.value }))}
                                  className="w-full text-[11px] py-1 px-2 bg-white dark:bg-[#2c2c2e] border border-[#c6c6c8]/30 dark:border-[#38383a]/30 rounded-[6px] focus:outline-none"
                                />
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => handleSaveEditShortcut(shortcut.id)}
                                    className="px-2.5 py-1 text-[10px] text-white rounded-[5px] font-bold shadow-sm transition-transform active:scale-95"
                                    style={{ backgroundColor: getEngineThemeColor(activeSearchEngine?.name || '') }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingShortcutId(null)}
                                    className="px-2.5 py-1 text-[10px] bg-[#f2f2f7] dark:bg-[#3a3a3c] text-[#8e8e93] rounded-[5px] font-bold transition-transform active:scale-95"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="truncate cursor-pointer" onClick={() => handleStartEditShortcut(shortcut)} title="Click to edit">
                                <div className="text-[12.5px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7] truncate">{shortcut.name}</div>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => deleteSocialShortcut(shortcut.id)}
                            className="w-6 h-6 rounded-[6px] flex items-center justify-center text-[#ff3b30] opacity-0 group-hover:opacity-100 transition-all hover:bg-[#ff3b30]/10"
                            title="Delete"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. Data & Backup Tab */}
                {settingsTab === 'data' && (
                  <div className="space-y-5">
                    {/* Portable Folder Database Section */}
                    <div>
                      <span className="text-[12px] font-medium text-[#71717a] px-1">Folder database</span>
                      <div className="mt-2 rounded-xl bg-white/90 dark:bg-[#023047] border border-[#8ECAE6]/40 dark:border-[#219EBC]/30 p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <HardDrive className="w-4 h-4 text-[#219EBC] shrink-0 mt-0.5" strokeWidth={1.75} />
                            <div>
                              <div className="text-[13px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                                Portable database.json
                              </div>
                              <p className="text-[12px] text-[#219EBC] dark:text-[#8ECAE6]/75 mt-0.5 leading-relaxed">
                                Connect <code className="px-1 py-0.5 rounded bg-[#8ECAE6]/20 font-mono text-[11px]">dist/database.json</code> once so every save writes directly into your extension folder for any PC.
                              </p>
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                            localDbStatus.connected
                              ? 'bg-[#219EBC]/20 text-[#023047] dark:text-[#8ECAE6]'
                              : localDbStatus.needsPermission
                                ? 'bg-[#FFB703]/25 text-[#023047] dark:text-[#FFB703]'
                                : 'bg-[#8ECAE6]/20 text-[#023047] dark:text-[#8ECAE6]'
                          }`}>
                            {localDbStatus.connected ? 'Synced' : localDbStatus.needsPermission ? 'Resume' : 'Not linked'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {localDbStatus.needsPermission && (
                            <button
                              type="button"
                              onClick={async () => {
                                const data = await loadAllData();
                                const ok = await writeToLocalDatabase(data, true);
                                const status = await getLocalDatabaseStatus();
                                setLocalDbStatus(status);
                                setLocalDbMsg(ok ? 'Synced to database.json' : 'Permission cancelled');
                              }}
                              className="ios-btn-primary px-3 h-8 text-[12px]"
                            >
                              Resume auto-sync
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              const data = await loadAllData();
                              const res = await connectLocalDatabaseFile(data);
                              const status = await getLocalDatabaseStatus();
                              setLocalDbStatus(status);
                              if (res.ok) {
                                setLocalDbMsg(`Connected and saved to ${res.name}`);
                              } else if (res.error !== 'Cancelled') {
                                setLocalDbMsg(res.error || 'Could not connect');
                              }
                            }}
                            className={localDbStatus.connected
                              ? 'ios-btn px-3 h-8 text-[12px] bg-[#f0f0ed] dark:bg-[#1f2228] text-[#0f172a] dark:text-[#f8fafc] border border-black/[0.08] dark:border-white/[0.1]'
                              : 'ios-btn-primary px-3 h-8 text-[12px]'
                            }
                          >
                            {localDbStatus.connected ? 'Change file' : 'Connect database.json'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await openExistingLocalDatabaseFile();
                              if (!res.ok) {
                                if (res.error && res.error !== 'Cancelled') setLocalDbMsg(res.error);
                                return;
                              }
                              if (res.data) {
                                await importFromJson(JSON.stringify(res.data));
                              }
                              const status = await getLocalDatabaseStatus();
                              setLocalDbStatus(status);
                              setLocalDbMsg(`Loaded & connected: ${res.name}`);
                              window.location.reload();
                            }}
                            className="ios-btn px-3 h-8 text-[12px] bg-[#8ECAE6]/20 dark:bg-[#219EBC]/20 text-[#023047] dark:text-[#8ECAE6] border border-[#8ECAE6]/40 dark:border-[#219EBC]/40"
                          >
                            Load existing DB
                          </button>
                          {localDbStatus.connected && (
                            <button
                              type="button"
                              onClick={async () => {
                                const data = await loadAllData();
                                const ok = await writeToLocalDatabase(data, true);
                                setLocalDbMsg(ok ? 'Saved to database.json' : 'Write failed');
                              }}
                              className="ios-btn-primary px-3 h-8 text-[12px]"
                            >
                              Sync now
                            </button>
                          )}
                        </div>
                        {localDbMsg && (
                          <p className="text-[11.5px] font-medium text-blue-600 dark:text-blue-400">{localDbMsg}</p>
                        )}
                      </div>
                    </div>

                    {/* Import Section */}
                    <div>
                      <span className="text-[12px] font-medium text-[#71717a] px-1">Import</span>
                      <div className="mt-2 rounded-xl bg-[#f7f7f5] dark:bg-[#14161a] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] overflow-hidden">
                        <button
                          onClick={handleImport}
                          disabled={importing}
                          className="w-full flex items-center gap-3 px-4 h-12 hover:bg-zinc-900/[0.02] dark:hover:bg-zinc-100/[0.02] transition-colors"
                        >
                          <Upload className="w-4 h-4 text-[#71717a] shrink-0" strokeWidth={1.5} />
                          <div className="flex-1 text-left min-w-0">
                            <div className="text-[13px] font-medium text-[#18181b] dark:text-[#f4f4f5]">Import from browser</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {importing && <div className="w-4 h-4 border-2 border-[#093C5D] dark:border-[#f4f4f5] border-t-transparent rounded-full animate-spin" />}
                            <ChevronRight className="w-4 h-4 text-[#71717a]" strokeWidth={1.5} />
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Backup Section */}
                    <div>
                      <span className="text-[12px] font-medium text-[#71717a] px-1">Backup</span>
                      <div className="mt-2 rounded-xl bg-[#f7f7f5] dark:bg-[#14161a] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] overflow-hidden divide-y divide-zinc-900/[0.06] dark:divide-zinc-100/[0.06]">
                        {/* Export */}
                        <button
                          onClick={handleExport}
                          className="w-full flex items-center gap-3 px-4 h-12 hover:bg-zinc-900/[0.02] dark:hover:bg-zinc-100/[0.02] transition-colors"
                        >
                          <Download className="w-4 h-4 text-[#71717a] shrink-0" strokeWidth={1.5} />
                          <div className="flex-1 text-left min-w-0">
                            <div className="text-[13px] font-medium text-[#18181b] dark:text-[#f4f4f5]">Export JSON</div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" strokeWidth={1.5} />
                        </button>

                        {/* Restore */}
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full flex items-center gap-3 px-4 h-12 hover:bg-zinc-900/[0.02] dark:hover:bg-zinc-100/[0.02] transition-colors"
                        >
                          <Upload className="w-4 h-4 text-[#71717a] shrink-0" strokeWidth={1.5} />
                          <div className="flex-1 text-left min-w-0">
                            <div className="text-[13px] font-medium text-[#18181b] dark:text-[#f4f4f5]">Restore JSON</div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" strokeWidth={1.5} />
                        </button>
                        <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
                      </div>
                    </div>

                    {/* Clear Data */}
                    <div>
                      <span className="text-[12px] font-medium text-[#71717a] px-1">Reset</span>
                      <div className="mt-2 rounded-xl bg-[#f7f7f5] dark:bg-[#14161a] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] overflow-hidden">
                        <button
                          onClick={() => {
                            if (nonRemove) {
                              alert('Disable Data Delete Lock in Security settings first.');
                              return;
                            }
                            if (window.confirm('Delete all bookmarks and folders? This cannot be undone.')) {
                              clearAllBookmarks();
                            }
                          }}
                          className="w-full flex items-center gap-3 px-4 h-12 hover:bg-red-500/[0.04] transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-[#dc2626] dark:text-[#f87171] shrink-0" strokeWidth={1.5} />
                          <div className="flex-1 text-left min-w-0">
                            <div className="text-[13px] font-medium text-[#dc2626] dark:text-[#f87171]">Clear all data</div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Security Tab */}
                {settingsTab === 'security' && (
                  <div className="space-y-5">
                    {/* Password Protection */}
                    <div>
                      <span className="text-[11px] font-bold text-[#8e8e93] uppercase tracking-wider px-1">Password Protection</span>
                      <div className="mt-1.5 rounded-[12px] bg-[#f2f2f7]/40 dark:bg-white/5 border border-[#c6c6c8]/10 dark:border-white/5 overflow-hidden divide-y divide-[#c6c6c8]/8 dark:divide-white/5">
                        {/* Password Status + Interactive Toggle */}
                        <div className="flex items-center gap-3 px-4 py-3">
                          <div className="w-8 h-8 rounded-[8px] bg-[#219EBC]/15 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-[#219EBC] dark:text-[#8ECAE6]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">Password Lock</div>
                            <div className="text-[11px] text-[#8e8e93] font-medium mt-0.5">
                              {passwordEnabled ? 'Password is ON — click switch to turn off' : 'No password set — extension is unlocked'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPasswordError('');
                              setPasswordSuccess('');
                              if (passwordEnabled) {
                                setShowTurnOffPassword((v) => !v);
                                setShowChangePassword(false);
                              } else {
                                setShowChangePassword(true);
                                setShowTurnOffPassword(false);
                              }
                            }}
                            className="ios-switch shrink-0"
                            aria-checked={passwordEnabled}
                            style={{ '--switch-active-color': passwordEnabled ? '#219EBC' : undefined } as React.CSSProperties}
                            title={passwordEnabled ? 'Turn off password lock' : 'Turn on password lock'}
                          >
                            <span className="ios-switch-handle" />
                          </button>
                        </div>

                        {/* Inline Turn Off Password Confirmation */}
                        {passwordEnabled && showTurnOffPassword && (
                          <div className="px-4 pb-4 space-y-2.5 animate-fade-in">
                            <input
                              type="password"
                              value={currentPassword}
                              onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(''); }}
                              onKeyDown={(e) => { if (e.key === 'Enter') handleRemovePassword(); }}
                              placeholder="Enter current password to turn off"
                              className="w-full text-[13px] bg-white dark:bg-[#023047] text-[#023047] dark:text-[#8ECAE6] rounded-lg px-3 py-2.5 border border-[#8ECAE6]/40 dark:border-[#219EBC]/40 focus:outline-none focus:ring-2 focus:ring-[#219EBC]/30 placeholder-[#8e8e93]"
                              autoFocus
                            />
                            {passwordError && (
                              <p className="text-[11px] text-[#FB8500] font-medium text-center">{passwordError}</p>
                            )}
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={handleRemovePassword}
                                className="flex-1 py-2 text-[12px] font-semibold text-white bg-[#FB8500] hover:bg-[#FFB703] hover:text-[#023047] rounded-lg transition-colors"
                              >
                                Turn Off Password
                              </button>
                              <button
                                type="button"
                                onClick={() => { setShowTurnOffPassword(false); setCurrentPassword(''); setPasswordError(''); }}
                                className="px-4 py-2 text-[12px] font-medium text-[#023047] dark:text-[#8ECAE6] bg-[#8ECAE6]/20 hover:bg-[#8ECAE6]/30 rounded-lg transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {passwordSuccess && !showChangePassword && !showTurnOffPassword && (
                          <p className="px-4 pb-3 text-[11px] text-[#219EBC] dark:text-[#8ECAE6] font-medium">{passwordSuccess}</p>
                        )}

                        {/* Change / Set Password */}
                        <button
                          type="button"
                          onClick={() => { setShowChangePassword(!showChangePassword); setShowTurnOffPassword(false); setPasswordError(''); setPasswordSuccess(''); }}
                          className="w-full flex items-center gap-3 px-4 py-3 active:bg-black/[0.03] dark:active:bg-white/[0.03] transition-colors"
                        >
                          <div className="w-8 h-8 rounded-[8px] bg-emerald-500/10 dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                            </svg>
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <div className="text-[13px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">
                              {passwordEnabled ? 'Change Password' : 'Set Password'}
                            </div>
                          </div>
                          <svg className={`w-4 h-4 text-[#c7c7cc] dark:text-[#636366] shrink-0 transition-transform ${showChangePassword ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>

                        {/* Change Password Form */}
                        {showChangePassword && (
                          <div className="px-4 pb-4 space-y-2.5 animate-fade-in">
                            {passwordEnabled && (
                              <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(''); }}
                                placeholder="Current password"
                                className="w-full text-[13px] bg-white dark:bg-[#3a3a3c] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-lg px-3 py-2.5 border-0 focus:outline-none focus:ring-2 focus:ring-[#093C5D]/20 placeholder-[#8e8e93]"
                              />
                            )}
                            <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => { setNewPassword(e.target.value); setPasswordError(''); }}
                              placeholder={passwordEnabled ? 'New password (min 4 characters)' : 'Create password (min 4 characters)'}
                              className="w-full text-[13px] bg-white dark:bg-[#3a3a3c] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-lg px-3 py-2.5 border-0 focus:outline-none focus:ring-2 focus:ring-[#093C5D]/20 placeholder-[#8e8e93]"
                            />
                            <input
                              type="password"
                              value={confirmNewPassword}
                              onChange={(e) => { setConfirmNewPassword(e.target.value); setPasswordError(''); }}
                              placeholder="Confirm password"
                              className="w-full text-[13px] bg-white dark:bg-[#3a3a3c] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-lg px-3 py-2.5 border-0 focus:outline-none focus:ring-2 focus:ring-[#093C5D]/20 placeholder-[#8e8e93]"
                            />
                            {passwordError && (
                              <p className="text-[11px] text-[#ff3b30] font-medium text-center">{passwordError}</p>
                            )}
                            {passwordSuccess && (
                              <p className="text-[11px] text-emerald-500 font-medium text-center">{passwordSuccess}</p>
                            )}
                            <div className="flex gap-2 pt-1">
                              <button
                                onClick={handlePasswordChange}
                                className="flex-1 py-2.5 text-[12px] font-semibold text-white bg-[#093C5D] hover:bg-[#072d47] rounded-lg transition-all active:scale-95"
                              >
                                {passwordEnabled ? 'Update Password' : 'Set Password'}
                              </button>
                              {passwordEnabled && (
                                <button
                                  onClick={handleRemovePassword}
                                  className="px-4 py-2.5 text-[12px] font-semibold text-[#ff3b30] bg-[#ff3b30]/10 hover:bg-[#ff3b30]/15 rounded-lg transition-all active:scale-95"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        </div>
                      </div>

                    {/* Non-Remove Protection */}
                    <div>
                      <span className="text-[11px] font-bold text-[#8e8e93] uppercase tracking-wider px-1">Extension Protection</span>
                      <div className="mt-1.5 rounded-[12px] bg-[#f2f2f7]/40 dark:bg-white/5 border border-[#c6c6c8]/10 dark:border-white/5 overflow-hidden">
                        <div className="flex items-center gap-3 px-4 py-3">
                          <div className="w-8 h-8 rounded-[8px] bg-amber-500/10 dark:bg-amber-500/15 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">Data Delete Lock</div>
                            <div className="text-[11px] text-[#8e8e93] font-medium mt-0.5">
                              {nonRemove ? 'Data reset is locked with password' : 'Data reset is unlocked'}
                            </div>
                          </div>
                          <button
                            onClick={() => handleToggleNonRemove(!nonRemove)}
                            className="ios-switch shrink-0"
                            aria-checked={nonRemove}
                            style={{ '--switch-active-color': nonRemove ? '#093C5D' : undefined } as React.CSSProperties}
                          >
                            <span className="ios-switch-handle" />
                          </button>
                        </div>
                        {nonRemove && (
                          <div className="px-4 pb-3 -mt-1 animate-fade-in">
                            <p className="text-[11px] text-amber-600 dark:text-amber-400 bg-amber-500/5 dark:bg-amber-500/10 rounded-lg px-3 py-2 font-medium">
                              In-app data reset is locked and requires your password to disable. Note: Chrome does not allow extensions to hide its own &quot;Remove from Chrome&quot; menu item.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Non-Remove Disable Confirmation Modal */}
                {showNonRemoveAuth && (
                  <div
                    className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 z-[200] animate-fade-in"
                    onClick={() => { setShowNonRemoveAuth(false); setNonRemoveAuthPassword(''); setNonRemoveAuthError(''); }}
                  >
                    <div
                      className="bg-white dark:bg-[#2c2c2e] rounded-2xl shadow-2xl w-full max-w-[340px] overflow-hidden animate-scale-in"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="p-5 text-center">
                        <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <h3 className="text-[16px] font-bold text-[#1c1c1e] dark:text-[#f2f2f7] mb-1.5">
                          Disable Non-Remove Lock
                        </h3>
                        <p className="text-[13px] text-[#8e8e93] leading-relaxed mb-4">
                          Enter your password to disable protection
                        </p>
                        <input
                          type="password"
                          value={nonRemoveAuthPassword}
                          onChange={(e) => { setNonRemoveAuthPassword(e.target.value); setNonRemoveAuthError(''); }}
                          onKeyDown={(e) => { if (e.key === 'Enter') confirmDisableNonRemove(); }}
                          placeholder="Password"
                          autoFocus
                          className="w-full text-[14px] bg-[#f2f2f7] dark:bg-[#3a3a3c] text-[#1c1c1e] dark:text-[#f2f2f7] placeholder-[#c7c7cc] rounded-xl px-4 py-3 border-0 focus:outline-none focus:ring-2 focus:ring-amber-500/30 mb-2"
                        />
                        {nonRemoveAuthError && (
                          <p className="text-[11px] text-[#ff3b30] font-medium mb-2">{nonRemoveAuthError}</p>
                        )}
                      </div>
                      <div className="flex border-t border-[#f2f2f7] dark:border-[#3a3a3c]">
                        <button
                          onClick={() => { setShowNonRemoveAuth(false); setNonRemoveAuthPassword(''); setNonRemoveAuthError(''); }}
                          className="flex-1 px-4 py-3.5 text-[15px] font-semibold text-[#8e8e93] hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c] transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={confirmDisableNonRemove}
                          disabled={nonRemoveAuthLoading}
                          className="flex-1 px-4 py-3.5 text-[15px] font-semibold text-amber-600 dark:text-amber-400 border-l border-[#f2f2f7] dark:border-[#3a3a3c] hover:bg-amber-500/5 transition-colors disabled:opacity-50"
                        >
                          {nonRemoveAuthLoading ? (
                            <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
                          ) : (
                            'Confirm'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. Adult Mode Tab */}
                {settingsTab === 'adult' && (
                  <div className="space-y-5">
                    <div>
                      <span className="text-[11px] font-bold text-[#8e8e93] uppercase tracking-wider px-1">Adult Content</span>
                      <div className="mt-1.5 rounded-[12px] bg-[#f2f2f7]/40 dark:bg-white/5 border border-[#c6c6c8]/10 dark:border-white/5 overflow-hidden">
                        <div className="flex items-center gap-3 px-4 py-3">
                          <div className="w-8 h-8 rounded-[8px] bg-red-500/10 dark:bg-red-500/15 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">Adult Mode</div>
                            <div className="text-[11px] text-[#8e8e93] font-medium mt-0.5">
                              {adultMode ? 'Adult search engines are enabled' : 'Only basic search engines shown'}
                            </div>
                          </div>
                          <button
                            onClick={() => setAdultMode(!adultMode)}
                            className="ios-switch shrink-0"
                            aria-checked={adultMode}
                            style={{ '--switch-active-color': '#FB8500' } as React.CSSProperties}
                          >
                            <span className="ios-switch-handle" />
                          </button>
                        </div>
                        {adultMode && (
                          <div className="px-4 pb-3 -mt-1 animate-fade-in">
                            <p className="text-[11px] text-red-600 dark:text-red-400 bg-red-500/5 dark:bg-red-500/10 rounded-lg px-3 py-2 font-medium">
                              When enabled, adult search engines will appear in the search engine picker dropdown. You can switch between Basic and Adult modes from the dropdown.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Adult Search Engines List */}
                    {adultMode && (
                      <div className="animate-fade-in">
                        <span className="text-[11px] font-bold text-[#8e8e93] uppercase tracking-wider px-1">Adult Search Engines</span>
                        <div className="mt-1.5 rounded-[12px] bg-[#f2f2f7]/40 dark:bg-white/5 border border-[#c6c6c8]/10 dark:border-white/5 overflow-hidden divide-y divide-[#c6c6c8]/8 dark:divide-white/5">
                          {searchEngines.filter((e) => e.type === 'adult').map((engine, index) => (
                            <div
                              key={engine.id}
                              className="flex items-center gap-3 px-4 py-2.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                            >
                              <span className="text-[10px] text-[#8e8e93] w-3 text-right flex-shrink-0 font-bold">{index + 1}</span>
                              <div className="w-7 h-7 flex items-center justify-center bg-white dark:bg-[#2c2c2e] shadow-sm border border-[#c6c6c8]/10 dark:border-white/5 rounded-[7px] shrink-0">
                                <span className="text-[10px] font-bold text-[#8e8e93]">{engine.icon}</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[12.5px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7] truncate">{engine.name}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 7. Keyboard Shortcuts Tab */}
                {settingsTab === 'keyboard' && (
                  <div className="space-y-5">
                    <div>
                      <span className="text-[11px] font-bold text-[#8e8e93] uppercase tracking-wider px-1">Keyboard Shortcuts</span>
                      <p className="text-[11px] text-[#c7c7cc] dark:text-[#636366] px-1 mt-1">Click a shortcut to record new keys</p>
                      <div className="mt-2 rounded-[12px] bg-[#f2f2f7]/40 dark:bg-white/5 border border-[#c6c6c8]/10 dark:border-white/5 overflow-hidden divide-y divide-[#c6c6c8]/8 dark:divide-white/5">
                        {keyboardShortcuts.map((shortcut) => (
                          <div key={shortcut.id} className="flex items-center gap-3 px-4 py-3">
                            <button
                              onClick={() => setRecordingShortcut(recordingShortcut === shortcut.id ? null : shortcut.id)}
                              className={`flex items-center gap-1 shrink-0 transition-all ${
                                recordingShortcut === shortcut.id
                                  ? 'ring-2 ring-primary-500 ring-offset-1 dark:ring-offset-[#1c1c1e] rounded-lg'
                                  : 'hover:ring-1 hover:ring-[#c6c6c8] dark:hover:ring-[#38383a] rounded-lg'
                              }`}
                            >
                              {recordingShortcut === shortcut.id ? (
                                <kbd className="px-3 py-1.5 text-[11px] font-bold bg-primary-500/10 text-primary-500 rounded-[6px] border-2 border-dashed border-primary-500/30 min-w-[60px] text-center animate-pulse">
                                  Press keys...
                                </kbd>
                              ) : (
                                shortcut.keys.split('+').map((key, j, arr) => (
                                  <React.Fragment key={j}>
                                    <kbd className="px-2 py-1 text-[11px] font-bold bg-white dark:bg-[#2c2c2e] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-[6px] border border-[#e5e5ea] dark:border-[#38383a] shadow-[0_1px_2px_rgba(0,0,0,0.05)] min-w-[28px] text-center">
                                      {key}
                                    </kbd>
                                    {j < arr.length - 1 && (
                                      <span className="text-[10px] text-[#c7c7cc] dark:text-[#636366]">+</span>
                                    )}
                                  </React.Fragment>
                                ))
                              )}
                            </button>
                            <div className="flex-1 min-w-0">
                              <div className="text-[12.5px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">{shortcut.label}</div>
                              <div className="text-[11px] text-[#8e8e93] font-medium mt-0.5">{shortcut.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="px-1">
                      <p className="text-[12px] text-[#71717a]">
                        Press <kbd className="ui-kbd">?</kbd> anywhere to view shortcuts
                      </p>
                    </div>
                  </div>
                )}

                {/* 8. Developer Tab (GitHub Profile) */}
                {settingsTab === 'developer' && (
                  <div className="space-y-5">
                    <div className="rounded-2xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/40 dark:border-[#219EBC]/35 p-5">
                      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                        <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-[#8ECAE6] via-[#219EBC] to-[#FFB703] shrink-0">
                          <img
                            src="https://avatars.githubusercontent.com/u/365280033?v=4"
                            alt="Shahin Reza Sifat"
                            className="w-full h-full rounded-full object-cover bg-[#023047]"
                          />
                        </div>
                        <div className="flex-1 min-w-0 text-center sm:text-left">
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <h5 className="text-[16px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                              Shahin Reza Sifat
                            </h5>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#219EBC]/15 text-[#219EBC] dark:text-[#8ECAE6]">
                              @Shahinrezasifat2026
                            </span>
                          </div>
                          <p className="text-[12.5px] text-[#023047]/80 dark:text-[#8ECAE6]/80 mt-1.5 leading-relaxed">
                            Laravel &amp; Flutter Developer | Building SaaS &amp; Business Tools | 12+ Yrs Creative &amp; Video Production @ Motionwork
                          </p>
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3 text-[11.5px] text-[#219EBC] dark:text-[#8ECAE6]/75">
                            <span>Motionwork Production House</span>
                            <span>·</span>
                            <span>Gazipur, Bangladesh</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#8ECAE6]/25 dark:border-[#219EBC]/25 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => runUpdateCheck(true)}
                            disabled={checkingUpdate}
                            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-xl bg-[#8ECAE6]/20 hover:bg-[#8ECAE6]/35 dark:bg-[#219EBC]/20 dark:hover:bg-[#219EBC]/35 text-[#023047] dark:text-[#8ECAE6] text-[12px] font-semibold transition-colors"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                            <span>{checkingUpdate ? 'Checking…' : 'Check for Updates'}</span>
                          </button>
                          {updateStatusMsg && (
                            <span className="text-[11.5px] font-medium text-[#219EBC] dark:text-[#8ECAE6]">
                              {updateStatusMsg}
                            </span>
                          )}
                        </div>
                        <a
                          href={`https://github.com/${GITHUB_USERNAME}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-[#219EBC] hover:bg-[#023047] dark:bg-[#FFB703] dark:hover:bg-[#FB8500] text-white dark:text-[#023047] text-[12.5px] font-semibold transition-colors"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                          </svg>
                          <span>Open GitHub Profile</span>
                          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </a>
                      </div>
                    </div>

                    {/* Connected GitHub Repositories */}
                    <div>
                      <div className="flex items-center justify-between px-1 mb-2">
                        <span className="text-[12px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/75">
                          GitHub Projects ({ghRepos.length})
                        </span>
                        <button
                          type="button"
                          onClick={loadGitHubRepos}
                          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#219EBC] hover:text-[#023047] dark:hover:text-[#FFB703] transition-colors"
                        >
                          <RefreshCw className={`w-3 h-3 ${ghReposLoading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                          <span>Refresh</span>
                        </button>
                      </div>

                      {ghReposError && (
                        <div className="text-[12px] text-[#FB8500] px-1 mb-2">{ghReposError}</div>
                      )}

                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {ghRepos.map((repo) => (
                          <a
                            key={repo.id}
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/35 dark:border-[#219EBC]/30 hover:border-[#219EBC] transition-colors group"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[13px] font-semibold text-[#023047] dark:text-[#8ECAE6] group-hover:text-[#219EBC] dark:group-hover:text-[#FFB703] truncate">
                                  {repo.name}
                                </span>
                                {repo.name === GITHUB_REPO && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#FFB703]/20 text-[#023047] dark:text-[#FFB703]">
                                    This Extension
                                  </span>
                                )}
                              </div>
                              {repo.description && (
                                <p className="text-[11.5px] text-[#219EBC] dark:text-[#8ECAE6]/75 truncate mt-0.5">
                                  {repo.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0 text-[11px] text-[#219EBC] dark:text-[#8ECAE6]/75">
                              {repo.language && <span>{repo.language}</span>}
                              <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" strokeWidth={1.75} />
                            </div>
                          </a>
                        ))}
                        {!ghReposLoading && ghRepos.length === 0 && !ghReposError && (
                          <div className="text-[12px] text-[#219EBC] dark:text-[#8ECAE6]/75 p-3">
                            No public repositories found yet.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showEnginePicker && (
        <SearchEnginePicker
          engines={searchEngines}
          activeEngineId={activeSearchEngine?.id || ''}
          onSelect={(id) => {
            setActiveSearchEngine(id);
            setShowEnginePicker(false);
            setEngineFilter('');
          }}
          onAddEngine={(engine) => addSearchEngine(engine)}
          onDeleteEngine={(id) => deleteSearchEngine(id)}
          onReorderEngines={(orderedIds) => reorderSearchEngines(orderedIds)}
          onClose={() => { setShowEnginePicker(false); setEngineFilter(''); }}
          themeColor={getEngineThemeColor(activeSearchEngine?.name || '')}
          adultMode={adultMode}
        />
      )}

      {/* Auto Update Available Popup */}
      {showUpdatePopup && updateInfo && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[160] animate-fade-in"
          onClick={() => setShowUpdatePopup(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/50 dark:border-[#219EBC]/45 p-5 shadow-[0_24px_64px_rgba(2,48,71,0.35)] animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFB703]/20 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4.5 h-4.5 text-[#FB8500] dark:text-[#FFB703]" strokeWidth={1.8} />
                </div>
                <div>
                  <h4 className="text-[14px] font-semibold text-[#023047] dark:text-[#8ECAE6]">
                    Update Available
                  </h4>
                  <p className="text-[11px] text-[#219EBC] dark:text-[#8ECAE6]/75">
                    GitHub commit {updateInfo.shortSha}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowUpdatePopup(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#219EBC] hover:bg-[#8ECAE6]/20"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-[#8ECAE6]/10 dark:bg-[#219EBC]/15 border border-[#8ECAE6]/25 dark:border-[#219EBC]/25">
              <p className="text-[12.5px] font-medium text-[#023047] dark:text-[#8ECAE6] line-clamp-2">
                {updateDownloadState === 'ready'
                  ? `Downloaded ${updateInfo.assetName}. Please restart Chrome to apply the update.`
                  : updateDownloadState === 'error'
                    ? 'Could not download update package. Please try again.'
                    : updateInfo.commitMessage}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {updateDownloadState === 'ready' ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowUpdatePopup(false);
                    if (typeof chrome !== 'undefined' && chrome.runtime?.reload) {
                      chrome.runtime.reload();
                    }
                  }}
                  className="flex-1 h-9 rounded-xl bg-[#FB8500] hover:bg-[#FFB703] text-white hover:text-[#023047] text-[12.5px] font-semibold transition-colors"
                >
                  Restart &amp; Reload Extension
                </button>
              ) : (
                <button
                  type="button"
                  disabled={updateDownloadState === 'downloading'}
                  onClick={async () => {
                    setUpdateDownloadState('downloading');
                    try {
                      await downloadUpdateSilently(updateInfo.zipUrl, updateInfo.assetName);
                      setInstalledCommitSha(updateInfo.latestSha);
                      setUpdateDownloadState('ready');
                    } catch {
                      setUpdateDownloadState('error');
                    }
                  }}
                  className="flex-1 h-9 rounded-xl bg-[#219EBC] hover:bg-[#023047] dark:bg-[#FFB703] dark:hover:bg-[#FB8500] text-white dark:text-[#023047] text-[12.5px] font-semibold transition-colors disabled:opacity-60"
                >
                  {updateDownloadState === 'downloading' ? 'Downloading…' : 'Update Now'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowUpdatePopup(false);
                  setUpdateDownloadState('idle');
                }}
                className="px-4 h-9 rounded-xl bg-[#8ECAE6]/20 hover:bg-[#8ECAE6]/30 text-[#023047] dark:text-[#8ECAE6] text-[12px] font-medium transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcut Help Modal */}
      {showShortcutHelp && (
        <div
          className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-[150] animate-fade-in"
          onClick={() => setShowShortcutHelp(false)}
        >
          <div
            className="modern-modal w-full max-w-md animate-scale-in overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[16px] font-bold text-[#1c1c1e] dark:text-[#f2f2f7]">
                    Keyboard Shortcuts
                  </h3>
                  <p className="text-[11px] text-[#8e8e93] mt-0.5">
                    Press <kbd className="px-1.5 py-0.5 rounded bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[10px] font-semibold border border-[#e5e5ea] dark:border-[#38383a]">?</kbd> to toggle
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShortcutHelp(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#8e8e93] hover:bg-[#f2f2f7] dark:hover:bg-[#2c2c2e] transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Shortcuts List */}
            <div className="px-5 pb-5 space-y-2 max-h-[60vh] overflow-y-auto">
              {keyboardShortcuts.map((shortcut) => (
                <div
                  key={shortcut.id}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-[#f2f2f7] dark:hover:bg-[#2c2c2e] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">
                      {shortcut.label}
                    </div>
                    <div className="text-[11px] text-[#8e8e93] mt-0.5">
                      {shortcut.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-3">
                    {shortcut.keys.split('+').map((key, j, arr) => (
                      <React.Fragment key={j}>
                        <kbd className="px-2 py-1 text-[11px] font-bold bg-white dark:bg-[#2c2c2e] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-[6px] border border-[#e5e5ea] dark:border-[#38383a] shadow-[0_1px_2px_rgba(0,0,0,0.05)] min-w-[28px] text-center">
                          {key}
                        </kbd>
                        {j < arr.length - 1 && (
                          <span className="text-[10px] text-[#c7c7cc] dark:text-[#636366]">+</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}

              {/* Additional built-in shortcuts */}
              <div className="pt-3 mt-3 border-t border-[#c6c6c8]/10 dark:border-white/5">
                <p className="text-[10px] font-bold text-[#8e8e93] uppercase tracking-wider mb-2">Built-in</p>
                <div className="flex items-center justify-between py-2.5 px-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">
                      Chrome Popup
                    </div>
                    <div className="text-[11px] text-[#8e8e93] mt-0.5">
                      Open bookmark popup from any page
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-3">
                    <kbd className="px-2 py-1 text-[11px] font-bold bg-white dark:bg-[#2c2c2e] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-[6px] border border-[#e5e5ea] dark:border-[#38383a] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                      Ctrl
                    </kbd>
                    <span className="text-[10px] text-[#c7c7cc] dark:text-[#636366]">+</span>
                    <kbd className="px-2 py-1 text-[11px] font-bold bg-white dark:bg-[#2c2c2e] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-[6px] border border-[#e5e5ea] dark:border-[#38383a] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                      Shift
                    </kbd>
                    <span className="text-[10px] text-[#c7c7cc] dark:text-[#636366]">+</span>
                    <kbd className="px-2 py-1 text-[11px] font-bold bg-white dark:bg-[#2c2c2e] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-[6px] border border-[#e5e5ea] dark:border-[#38383a] shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                      B
                    </kbd>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bookmark Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md flex items-center justify-center z-[100] animate-fade-in" onClick={handleCloseForm}>
          <div className="modern-modal p-6 mx-4 w-full max-w-sm animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[17px] font-bold text-[#0f172a] dark:text-[#f8fafc] tracking-[-0.01em]">
                {editBm ? 'Edit Bookmark' : 'Add Bookmark'}
              </h3>
              <button
                onClick={handleCloseForm}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-[#64748b] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <BookmarkForm editBookmark={editBm} onClose={handleCloseForm} />
          </div>
        </div>
      )}

    </Layout>

      {!isLocked && (
      /* Floating Bottom Navigation Dock */
      <div className="glass-strong fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-full px-2 py-1.5 select-none transition-all duration-200">
        <button
          onClick={() => setViewTab('search')}
          title="Search"
          className={`h-8 rounded-full flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${
            viewTab === 'search'
              ? 'px-3.5 text-white shadow-sm'
              : 'w-8 text-[#023047]/70 dark:text-[#8ECAE6]/70 hover:text-[#023047] dark:hover:text-[#8ECAE6] hover:bg-[#8ECAE6]/20'
          }`}
          style={viewTab === 'search' ? { backgroundColor: getEngineThemeColor(activeSearchEngine?.name || '') } : {}}
        >
          <SearchIcon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          {viewTab === 'search' && <span className="text-[12px] font-semibold">Search</span>}
        </button>
        <button
          onClick={() => setViewTab('bookmarks')}
          title="Bookmarks"
          className={`h-8 rounded-full flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${
            viewTab === 'bookmarks'
              ? 'px-3.5 bg-[#219EBC] text-white shadow-sm'
              : 'w-8 text-[#023047]/70 dark:text-[#8ECAE6]/70 hover:text-[#023047] dark:hover:text-[#8ECAE6] hover:bg-[#8ECAE6]/20'
          }`}
        >
          <BookmarkIcon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          {viewTab === 'bookmarks' && <span className="text-[12px] font-semibold">Bookmarks</span>}
        </button>

        {socialShortcuts.some((s) => s.enabled) && (
          <div className="w-px h-4 bg-[#8ECAE6]/40 dark:bg-[#219EBC]/30 mx-1 shrink-0" />
        )}

        {socialShortcuts.filter((s) => s.enabled).map((shortcut) => (
          <a
            key={shortcut.id}
            href={shortcut.url}
            target="_blank"
            rel="noopener noreferrer"
            title={shortcut.name}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 hover:bg-[#8ECAE6]/20 dark:hover:bg-[#219EBC]/20 hover:scale-105 shrink-0"
          >
            {getSocialIcon(shortcut.url, shortcut.name)}
          </a>
        ))}

        <div className="w-px h-4 bg-[#8ECAE6]/40 dark:bg-[#219EBC]/30 mx-1 shrink-0" />

        <button
          onClick={() => setShowSettings(true)}
          title="Settings"
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 text-[#023047]/70 dark:text-[#8ECAE6]/70 hover:text-[#219EBC] dark:hover:text-[#FFB703] hover:bg-[#8ECAE6]/20"
        >
          <SettingsIcon className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>
      )}
    </>
  );
}
