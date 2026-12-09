import { v4 as uuidv4 } from 'uuid';
import { Bookmark, Folder, AppSettings, StorageData, SearchEngine, SocialShortcut, KeyboardShortcut, Task } from '../types';
import { readBundledDatabase, writeToLocalDatabase } from './localDatabase';

const STORAGE_KEY = 'home_bookmarks_data';

const defaultSearchEngines: SearchEngine[] = [
  // Mainstream
  { id: 'google', name: 'Google', url: 'https://www.google.com/search?q=', icon: 'G' },
  { id: 'bing', name: 'Bing', url: 'https://www.bing.com/search?q=', icon: 'Bi' },
  { id: 'yahoo', name: 'Yahoo!', url: 'https://search.yahoo.com/search?p=', icon: 'Y!' },
  { id: 'baidu', name: 'Baidu', url: 'https://www.baidu.com/s?wd=', icon: 'Bd' },
  { id: 'yandex', name: 'Yandex', url: 'https://yandex.com/search/?text=', icon: 'Ya' },
  // Privacy-Focused
  { id: 'duckduckgo', name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=', icon: 'DD' },
  { id: 'brave', name: 'Brave Search', url: 'https://search.brave.com/search?q=', icon: 'Br' },
  { id: 'startpage', name: 'Startpage', url: 'https://www.startpage.com/sp/search?query=', icon: 'Sp' },
  { id: 'qwant', name: 'Qwant', url: 'https://www.qwant.com/?q=', icon: 'Qw' },
  { id: 'swisscows', name: 'Swisscows', url: 'https://swisscows.com/web?query=', icon: 'Sw' },
  { id: 'gibiru', name: 'Gibiru', url: 'https://gibiru.com/results.html?q=', icon: 'Gi' },
  { id: 'metager', name: 'MetaGer', url: 'https://metager.org/meta/meta.ger3?eingabe=', icon: 'MG' },
  { id: 'mojeek', name: 'Mojeek', url: 'https://www.mojeek.com/search?q=', icon: 'Mj' },
  { id: 'searx', name: 'Searx', url: 'https://searx.be/search?q=', icon: 'Sx' },
  // AI-Powered
  { id: 'perplexity', name: 'Perplexity AI', url: 'https://www.perplexity.ai/search?q=', icon: 'Px' },
  { id: 'you', name: 'You.com', url: 'https://you.com/search?q=', icon: 'Yo' },
  { id: 'komo', name: 'Komo Search', url: 'https://komo.ai/search?q=', icon: 'Ko' },
  { id: 'andi', name: 'Andi', url: 'https://andisearch.com/search?q=', icon: 'An' },
  { id: 'phind', name: 'Phind', url: 'https://www.phind.com/search?q=', icon: 'Ph' },
  // Dark Web
  { id: 'ahmia', name: 'Ahmia', url: 'https://ahmia.fi/search/?q=', icon: 'Ah' },
  { id: 'haystak', name: 'Haystak', url: 'https://haystak.com/search?q=', icon: 'Hk' },
  { id: 'torch', name: 'Torch', url: 'https://torchsearch.com/search?q=', icon: 'Tc' },
  // Eco-Friendly
  { id: 'ecosia', name: 'Ecosia', url: 'https://www.ecosia.org/search?q=', icon: 'Ec' },
  { id: 'oceanhero', name: 'OceanHero', url: 'https://oceanhero.com/search?q=', icon: 'Oh' },
  // Region-Specific
  { id: 'naver', name: 'Naver', url: 'https://search.naver.com/search.naver?query=', icon: 'Nv' },
  { id: 'seznam', name: 'Seznam', url: 'https://search.seznam.cz/?q=', icon: 'Sz' },
  { id: 'sogou', name: 'Sogou', url: 'https://www.sogou.com/web?query=', icon: 'Sg' },
  { id: 'aol', name: 'AOL Search', url: 'https://search.aol.com/aol/search?q=', icon: 'Ao' },
  { id: 'ask', name: 'Ask.com', url: 'https://www.ask.com/web?q=', icon: 'As' },
  { id: 'lycos', name: 'Lycos', url: 'https://search.lycos.com/web/?q=', icon: 'Ly' },
  // Specialized
  { id: 'wolframalpha', name: 'WolframAlpha', url: 'https://www.wolframalpha.com/input/?i=', icon: 'Wa' },
  { id: 'scholar', name: 'Google Scholar', url: 'https://scholar.google.com/scholar?q=', icon: 'Gs' },
  { id: 'shodan', name: 'Shodan', url: 'https://www.shodan.io/search?query=', icon: 'Sh' },
  { id: 'archive', name: 'Internet Archive', url: 'https://web.archive.org/web/*/', icon: 'IA' },
  { id: 'boardreader', name: 'Boardreader', url: 'https://boardreader.com/s/?q=', icon: 'Br' },
  { id: 'dogpile', name: 'Dogpile', url: 'https://www.dogpile.com/serp?q=', icon: 'Dg' },
  { id: 'webcrawler', name: 'WebCrawler', url: 'https://www.webcrawler.com/serp?q=', icon: 'Wc' },
  { id: 'kiddle', name: 'Kiddle', url: 'https://www.kiddle.co/s.php?q=', icon: 'Kd' },
  { id: 'pinterest', name: 'Pinterest', url: 'https://www.pinterest.com/search/pins/?q=', icon: 'Pi' },
  // Media
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/results?search_query=', icon: 'YT' },
];

const defaultSocialShortcuts: SocialShortcut[] = [
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com', enabled: true },
  { id: 'whatsapp', name: 'WhatsApp', url: 'https://web.whatsapp.com', enabled: true },
  { id: 'pinterest', name: 'Pinterest', url: 'https://www.pinterest.com', enabled: true },
  { id: 'telegram', name: 'Telegram', url: 'https://t.me', enabled: true },
];

const defaultAdultSearchEngines: SearchEngine[] = [
  { id: 'xvideos', name: 'XVideos', url: 'https://www.xvideos.com/video', icon: 'XV' },
  { id: 'pornhub', name: 'Pornhub', url: 'https://www.pornhub.com/video/search?search=', icon: 'PH' },
  { id: 'xhamster', name: 'xHamster', url: 'https://xhamster.com/search?q=', icon: 'xH' },
  { id: 'xnxx', name: 'XNXX', url: 'https://www.xnxx.com/search/', icon: 'XN' },
  { id: 'spankbang', name: 'SpankBang', url: 'https://spankbang.com/s/', icon: 'SB' },
  { id: 'youporn', name: 'YouPorn', url: 'https://www.youporn.com/search/?q=', icon: 'YP' },
  { id: 'redtube', name: 'RedTube', url: 'https://www.redtube.com/', icon: 'RT' },
  { id: 'eporner', name: 'EPORNER', url: 'https://www.eporner.com/search/?q=', icon: 'EP' },
  { id: 'hqporner', name: 'HQporner', url: 'https://hqporner.com/', icon: 'HQ' },
  { id: 'tube8', name: 'Tube8', url: 'https://www.tube8.com/search/', icon: 'T8' },
  { id: 'motherless', name: 'Motherless', url: 'https://motherless.com/search?q=', icon: 'ML' },
  { id: 'beeg', name: 'Beeg', url: 'https://www.beeg.com/', icon: 'BG' },
];

const defaultSettings: AppSettings = {
  theme: 'dark',
  defaultView: 'grid',
  searchEngines: [
    ...defaultSearchEngines.map((e) => ({ ...e, type: 'basic' as const })),
    ...defaultAdultSearchEngines.map((e) => ({ ...e, type: 'adult' as const })),
  ],
  activeSearchEngineId: 'google',
  socialShortcuts: [...defaultSocialShortcuts],
  hasSeenWelcome: false,
  adultMode: false,
};

function getDefaultData(): StorageData {
  return {
    folders: [],
    bookmarks: [],
    tasks: [],
    settings: { ...defaultSettings },
  };
}

export async function loadAllData(): Promise<StorageData> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, async (result) => {
      const data = result[STORAGE_KEY] as StorageData | undefined;
      if (data && data.folders && data.bookmarks) {
        if (!data.settings) {
          data.settings = { ...defaultSettings };
        } else {
          // Migrate old separate arrays to unified list
          if (data.settings.adultSearchEngines && data.settings.adultSearchEngines.length > 0) {
            // Merge existing adult engines into searchEngines with type field
            const existingIds = new Set(data.settings.searchEngines.map((e: SearchEngine) => e.id));
            for (const ae of data.settings.adultSearchEngines) {
              if (!existingIds.has(ae.id)) {
                data.settings.searchEngines.push({ ...ae, type: 'adult' });
              }
            }
            delete data.settings.adultSearchEngines;
          }
          // Add type field to existing engines that don't have it
          data.settings.searchEngines = data.settings.searchEngines.map((e: SearchEngine) => {
            if (!e.type) {
              const isAdult = defaultAdultSearchEngines.some((a) => a.id === e.id);
              return { ...e, type: isAdult ? 'adult' : 'basic' };
            }
            return e;
          });
          if (!data.settings.searchEngines || data.settings.searchEngines.length === 0) {
            data.settings.searchEngines = [...defaultSearchEngines.map((e) => ({ ...e, type: 'basic' as const }))];
          }
          if (!data.settings.activeSearchEngineId) {
            data.settings.activeSearchEngineId = data.settings.searchEngines[0]?.id || 'google';
          }
          if (!data.settings.socialShortcuts) {
            data.settings.socialShortcuts = [...defaultSocialShortcuts];
          }
        }
        // Migrate tasks
        if (!data.tasks) {
          data.tasks = [];
        }
        resolve(data);
      } else {
        // Fresh PC or empty storage: auto-load from bundled database.json inside the extension folder
        const defaults = getDefaultData();
        const bundled = await readBundledDatabase();
        if (bundled && ((bundled.bookmarks && bundled.bookmarks.length > 0) || (bundled.folders && bundled.folders.length > 0) || bundled.settings)) {
          const seeded: StorageData = {
            folders: Array.isArray(bundled.folders) ? bundled.folders : [],
            bookmarks: Array.isArray(bundled.bookmarks) ? bundled.bookmarks : [],
            tasks: Array.isArray(bundled.tasks) ? bundled.tasks : [],
            settings: bundled.settings ? { ...defaults.settings, ...bundled.settings } : defaults.settings,
          };
          chrome.storage.local.set({ [STORAGE_KEY]: seeded }, () => resolve(seeded));
        } else {
          resolve(defaults);
        }
      }
    });
  });
}

export async function saveAllData(data: StorageData): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: data }, () => {
      writeToLocalDatabase(data, false).catch(() => {});
      resolve();
    });
  });
}

export async function addBookmark(bookmark: Omit<Bookmark, 'id' | 'createdAt' | 'updatedAt'>): Promise<Bookmark> {
  const data = await loadAllData();
  const newBookmark: Bookmark = {
    ...bookmark,
    id: uuidv4(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  data.bookmarks.push(newBookmark);
  await saveAllData(data);
  return newBookmark;
}

export async function updateBookmark(id: string, updates: Partial<Omit<Bookmark, 'id' | 'createdAt'>>): Promise<Bookmark | null> {
  const data = await loadAllData();
  const idx = data.bookmarks.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  data.bookmarks[idx] = { ...data.bookmarks[idx], ...updates, updatedAt: Date.now() };
  await saveAllData(data);
  return data.bookmarks[idx];
}

export async function deleteBookmark(id: string): Promise<void> {
  const data = await loadAllData();
  data.bookmarks = data.bookmarks.filter((b) => b.id !== id);
  await saveAllData(data);
}

export async function addFolder(folder: Omit<Folder, 'id' | 'createdAt'>): Promise<Folder> {
  const data = await loadAllData();
  const newFolder: Folder = {
    ...folder,
    id: uuidv4(),
    createdAt: Date.now(),
  };
  data.folders.push(newFolder);
  await saveAllData(data);
  return newFolder;
}

export async function updateFolder(id: string, updates: Partial<Omit<Folder, 'id' | 'createdAt'>>): Promise<Folder | null> {
  const data = await loadAllData();
  const idx = data.folders.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  data.folders[idx] = { ...data.folders[idx], ...updates };
  await saveAllData(data);
  return data.folders[idx];
}

export async function deleteFolder(id: string): Promise<void> {
  const data = await loadAllData();
  const idsToDelete = new Set<string>([id]);
  let added = true;
  while (added) {
    added = false;
    for (const f of data.folders) {
      if (f.parentId && idsToDelete.has(f.parentId) && !idsToDelete.has(f.id)) {
        idsToDelete.add(f.id);
        added = true;
      }
    }
  }
  data.folders = data.folders.filter((f) => !idsToDelete.has(f.id));
  data.bookmarks = data.bookmarks.filter((b) => !b.folderId || !idsToDelete.has(b.folderId));
  await saveAllData(data);
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const data = await loadAllData();
  data.settings = { ...data.settings, ...settings };
  await saveAllData(data);
  return data.settings;
}

export async function reorderBookmarks(reorderedIds: string[]): Promise<void> {
  const data = await loadAllData();
  reorderedIds.forEach((id, index) => {
    const b = data.bookmarks.find((bm) => bm.id === id);
    if (b) b.order = index;
  });
  await saveAllData(data);
}

export async function reorderFolders(reorderedIds: string[]): Promise<void> {
  const data = await loadAllData();
  reorderedIds.forEach((id, index) => {
    const f = data.folders.find((fol) => fol.id === id);
    if (f) f.order = index;
  });
  await saveAllData(data);
}

export async function addSearchEngine(engine: Omit<SearchEngine, 'id'>): Promise<SearchEngine> {
  const data = await loadAllData();
  const newEngine: SearchEngine = { ...engine, id: uuidv4(), type: engine.type || 'basic' };
  data.settings.searchEngines.push(newEngine);
  await saveAllData(data);
  return newEngine;
}

export async function updateSearchEngine(id: string, updates: Partial<SearchEngine>): Promise<SearchEngine | null> {
  const data = await loadAllData();
  const idx = data.settings.searchEngines.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  data.settings.searchEngines[idx] = { ...data.settings.searchEngines[idx], ...updates };
  await saveAllData(data);
  return data.settings.searchEngines[idx];
}

export async function deleteSearchEngine(id: string): Promise<void> {
  const data = await loadAllData();
  data.settings.searchEngines = data.settings.searchEngines.filter((e) => e.id !== id);
  if (data.settings.activeSearchEngineId === id) {
    data.settings.activeSearchEngineId = data.settings.searchEngines[0]?.id || '';
  }
  await saveAllData(data);
}

export async function reorderSearchEngines(orderedIds: string[]): Promise<void> {
  const data = await loadAllData();
  const map = new Map(data.settings.searchEngines.map((e) => [e.id, e]));
  data.settings.searchEngines = orderedIds.map((id) => map.get(id)!).filter(Boolean);
  await saveAllData(data);
}

export async function setActiveSearchEngine(id: string): Promise<void> {
  const data = await loadAllData();
  if (data.settings.searchEngines.some((e) => e.id === id)) {
    data.settings.activeSearchEngineId = id;
    await saveAllData(data);
  }
}

export async function addSocialShortcut(shortcut: Omit<SocialShortcut, 'id'>): Promise<SocialShortcut> {
  const data = await loadAllData();
  const newShortcut: SocialShortcut = { ...shortcut, id: uuidv4() };
  if (!data.settings.socialShortcuts) {
    data.settings.socialShortcuts = [];
  }
  data.settings.socialShortcuts.push(newShortcut);
  await saveAllData(data);
  return newShortcut;
}

export async function updateSocialShortcut(id: string, updates: Partial<SocialShortcut>): Promise<SocialShortcut | null> {
  const data = await loadAllData();
  if (!data.settings.socialShortcuts) return null;
  const idx = data.settings.socialShortcuts.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  data.settings.socialShortcuts[idx] = { ...data.settings.socialShortcuts[idx], ...updates };
  await saveAllData(data);
  return data.settings.socialShortcuts[idx];
}

export async function deleteSocialShortcut(id: string): Promise<void> {
  const data = await loadAllData();
  if (!data.settings.socialShortcuts) return;
  data.settings.socialShortcuts = data.settings.socialShortcuts.filter((s) => s.id !== id);
  await saveAllData(data);
}

export async function reorderSocialShortcuts(orderedIds: string[]): Promise<void> {
  const data = await loadAllData();
  if (!data.settings.socialShortcuts) return;
  const map = new Map(data.settings.socialShortcuts.map((s) => [s.id, s]));
  data.settings.socialShortcuts = orderedIds.map((id) => map.get(id)!).filter(Boolean);
  await saveAllData(data);
}

export async function clearAllBookmarks(): Promise<void> {
  const data = await loadAllData();
  data.bookmarks = [];
  data.folders = [];
  await saveAllData(data);
}

// === Password Security Functions ===

function generateSalt(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(salt + password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function setPassword(password: string): Promise<void> {
  const salt = generateSalt();
  const hash = await hashPassword(password, salt);
  await saveSettings({ passwordHash: hash, passwordSalt: salt });
}

export async function verifyPassword(password: string): Promise<boolean> {
  const data = await loadAllData();
  const { passwordHash, passwordSalt } = data.settings;
  if (!passwordHash || !passwordSalt) return false;
  const hash = await hashPassword(password, passwordSalt);
  return hash === passwordHash;
}

export async function isPasswordSet(): Promise<boolean> {
  const data = await loadAllData();
  return !!data.settings.passwordHash;
}

export async function removePassword(): Promise<void> {
  await saveSettings({ passwordHash: undefined, passwordSalt: undefined });
}

export async function getNonRemoveEnabled(): Promise<boolean> {
  const data = await loadAllData();
  return !!data.settings.nonRemoveEnabled;
}

export async function setNonRemoveEnabled(enabled: boolean): Promise<void> {
  await saveSettings({ nonRemoveEnabled: enabled });
}

// === Session Unlock State (persists across tabs, clears on Chrome restart) ===

const SESSION_UNLOCK_KEY = 'home_session_unlocked';
const SESSION_TIME_KEY = 'home_session_time';

export async function isSessionUnlocked(): Promise<boolean> {
  return new Promise((resolve) => {
    chrome.storage.session.get([SESSION_UNLOCK_KEY, SESSION_TIME_KEY], (result) => {
      const unlocked = !!result[SESSION_UNLOCK_KEY];
      const time = (result[SESSION_TIME_KEY] as number) || 0;
      // Session expires after 4 hours
      if (unlocked && Date.now() - time > 4 * 60 * 60 * 1000) {
        chrome.storage.session.remove([SESSION_UNLOCK_KEY, SESSION_TIME_KEY]);
        resolve(false);
      } else {
        resolve(unlocked);
      }
    });
  });
}

export async function setSessionUnlocked(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.session.set({
      [SESSION_UNLOCK_KEY]: true,
      [SESSION_TIME_KEY]: Date.now()
    }, resolve);
  });
}

export async function clearSessionUnlocked(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.session.remove([SESSION_UNLOCK_KEY, SESSION_TIME_KEY], resolve);
  });
}

// === Adult Mode Functions ===

export async function getAdultMode(): Promise<boolean> {
  const data = await loadAllData();
  return !!data.settings.adultMode;
}

export async function setAdultMode(enabled: boolean): Promise<void> {
  await saveSettings({ adultMode: enabled });
}

// === Default Folder Functions ===

export async function getDefaultFolderId(): Promise<string | null> {
  const data = await loadAllData();
  return data.settings.defaultFolderId || null;
}

export async function setDefaultFolderId(id: string | null): Promise<void> {
  await saveSettings({ defaultFolderId: id });
}

// === Keyboard Shortcuts ===

const defaultKeyboardShortcuts: KeyboardShortcut[] = [
  { id: 'open_popup', keys: 'ctrl+shift+b', label: 'Open Popup', description: 'Open bookmark popup from any page' },
  { id: 'focus_search', keys: 'ctrl+k', label: 'Focus Search', description: 'Focus the search bar' },
  { id: 'close_modal', keys: 'escape', label: 'Close', description: 'Close modals & menus' },
  { id: 'new_bookmark', keys: 'ctrl+shift+n', label: 'New Bookmark', description: 'Open add bookmark form' },
  { id: 'switch_search', keys: 'ctrl+shift+s', label: 'Search Tab', description: 'Switch to search tab' },
  { id: 'switch_bookmarks', keys: 'ctrl+shift+m', label: 'Bookmarks Tab', description: 'Switch to bookmarks tab' },
  { id: 'focus_search_slash', keys: '/', label: 'Quick Search', description: 'Focus search bar (slash)' },
  { id: 'lock_extension', keys: 'ctrl+shift+l', label: 'Lock Extension', description: 'Lock extension immediately' },
];

export async function getKeyboardShortcuts(): Promise<KeyboardShortcut[]> {
  const data = await loadAllData();
  if (!data.settings.keyboardShortcuts || data.settings.keyboardShortcuts.length === 0) {
    return [...defaultKeyboardShortcuts];
  }
  return data.settings.keyboardShortcuts;
}

export async function saveKeyboardShortcuts(shortcuts: KeyboardShortcut[]): Promise<void> {
  await saveSettings({ keyboardShortcuts: shortcuts });
}

// === Task CRUD ===

export async function addTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  const data = await loadAllData();
  const newTask: Task = {
    ...task,
    id: uuidv4(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  data.tasks.push(newTask);
  await saveAllData(data);
  return newTask;
}

export async function updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): Promise<Task | null> {
  const data = await loadAllData();
  const index = data.tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;
  data.tasks[index] = { ...data.tasks[index], ...updates, updatedAt: Date.now() };
  await saveAllData(data);
  return data.tasks[index];
}

export async function deleteTask(id: string): Promise<void> {
  const data = await loadAllData();
  data.tasks = data.tasks.filter((t) => t.id !== id);
  await saveAllData(data);
}

export async function reorderTasks(ids: string[]): Promise<void> {
  const data = await loadAllData();
  const taskMap = new Map(data.tasks.map((t) => [t.id, t]));
  data.tasks = ids.map((id, index) => {
    const task = taskMap.get(id);
    if (task) {
      task.order = index;
      return task;
    }
    return null;
  }).filter(Boolean) as Task[];
  await saveAllData(data);
}
