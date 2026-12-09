import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Bookmark, Folder, AppSettings, ViewState, SortOption, SortOrder, SearchEngine, SocialShortcut, KeyboardShortcut, Task } from '../types';
import {
  loadAllData,
  addBookmark as storageAddBookmark,
  updateBookmark as storageUpdateBookmark,
  deleteBookmark as storageDeleteBookmark,
  addFolder as storageAddFolder,
  updateFolder as storageUpdateFolder,
  deleteFolder as storageDeleteFolder,
  reorderBookmarks as storageReorderBookmarks,
  reorderFolders as storageReorderFolders,
  addSearchEngine as storageAddSearchEngine,
  updateSearchEngine as storageUpdateSearchEngine,
  deleteSearchEngine as storageDeleteSearchEngine,
  reorderSearchEngines as storageReorderSearchEngines,
  setActiveSearchEngine as storageSetActiveSearchEngine,
  addSocialShortcut as storageAddSocialShortcut,
  updateSocialShortcut as storageUpdateSocialShortcut,
  deleteSocialShortcut as storageDeleteSocialShortcut,
  reorderSocialShortcuts as storageReorderSocialShortcuts,
  clearAllBookmarks as storageClearAllBookmarks,
  getAdultMode as storageGetAdultMode,
  setAdultMode as storageSetAdultMode,
  getDefaultFolderId as storageGetDefaultFolderId,
  setDefaultFolderId as storageSetDefaultFolderId,
  getKeyboardShortcuts as storageGetKeyboardShortcuts,
  saveKeyboardShortcuts as storageSaveKeyboardShortcuts,
  addTask as storageAddTask,
  updateTask as storageUpdateTask,
  deleteTask as storageDeleteTask,
} from '../utils/storage';
import {
  filterBookmarks,
  sortBookmarks,
  getAllTags,
} from '../utils/sortFilter';

interface BookmarkContextValue {
  bookmarks: Bookmark[];
  folders: Folder[];
  tasks: Task[];
  allTags: string[];
  filteredBookmarks: Bookmark[];
  viewState: ViewState;
  setViewState: React.Dispatch<React.SetStateAction<ViewState>>;
  addBookmark: (bm: Omit<Bookmark, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Bookmark>;
  updateBookmark: (id: string, updates: Partial<Omit<Bookmark, 'id' | 'createdAt'>>) => Promise<Bookmark | null>;
  deleteBookmark: (id: string) => Promise<void>;
  addFolder: (f: Omit<Folder, 'id' | 'createdAt'>) => Promise<Folder>;
  updateFolder: (id: string, updates: Partial<Omit<Folder, 'id' | 'createdAt'>>) => Promise<Folder | null>;
  deleteFolder: (id: string) => Promise<void>;
  reorderBookmarks: (ids: string[]) => Promise<void>;
  reorderFolders: (ids: string[]) => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => Promise<Task | null>;
  deleteTask: (id: string) => Promise<void>;
  searchEngines: SearchEngine[];
  activeSearchEngine: SearchEngine | null;
  addSearchEngine: (e: Omit<SearchEngine, 'id'>) => Promise<SearchEngine>;
  updateSearchEngine: (id: string, updates: Partial<SearchEngine>) => Promise<SearchEngine | null>;
  deleteSearchEngine: (id: string) => Promise<void>;
  reorderSearchEngines: (ids: string[]) => Promise<void>;
  setActiveSearchEngine: (id: string) => Promise<void>;
  socialShortcuts: SocialShortcut[];
  addSocialShortcut: (s: Omit<SocialShortcut, 'id'>) => Promise<SocialShortcut>;
  updateSocialShortcut: (id: string, updates: Partial<SocialShortcut>) => Promise<SocialShortcut | null>;
  deleteSocialShortcut: (id: string) => Promise<void>;
  reorderSocialShortcuts: (ids: string[]) => Promise<void>;
  clearAllBookmarks: () => Promise<void>;
  refresh: () => Promise<void>;
  adultMode: boolean;
  setAdultMode: (enabled: boolean) => Promise<void>;
  defaultFolderId: string | null;
  setDefaultFolderId: (id: string | null) => Promise<void>;
  keyboardShortcuts: KeyboardShortcut[];
  saveKeyboardShortcuts: (shortcuts: KeyboardShortcut[]) => Promise<void>;
}

const defaultViewState: ViewState = {
  selectedFolderId: null,
  selectedTags: [],
  searchQuery: '',
  sortOption: 'createdAt',
  sortOrder: 'desc',
  viewMode: 'grid',
};

const BookmarkContext = createContext<BookmarkContextValue>(null!);

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchEngines, setSearchEngines] = useState<SearchEngine[]>([]);
  const [activeSearchEngineId, setActiveSearchEngineId] = useState<string>('');
  const [socialShortcuts, setSocialShortcuts] = useState<SocialShortcut[]>([]);
  const [viewState, setViewState] = useState<ViewState>(defaultViewState);
  const [adultMode, setAdultModeState] = useState<boolean>(false);
  const [defaultFolderIdState, setDefaultFolderIdState] = useState<string | null>(null);
  const [keyboardShortcuts, setKeyboardShortcuts] = useState<KeyboardShortcut[]>([]);

  const refresh = useCallback(async () => {
    const data = await loadAllData();
    setBookmarks(data.bookmarks);
    setFolders(data.folders);
    setTasks(data.tasks || []);
    setSearchEngines(data.settings.searchEngines || []);
    setActiveSearchEngineId(data.settings.activeSearchEngineId || '');
    setSocialShortcuts(data.settings.socialShortcuts || []);
    setAdultModeState(!!data.settings.adultMode);
    setDefaultFolderIdState(data.settings.defaultFolderId || null);
    const shortcuts = await storageGetKeyboardShortcuts();
    setKeyboardShortcuts(shortcuts);
  }, []);

  useEffect(() => {
    refresh();
    const handleStorageChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string,
    ) => {
      if (areaName === 'local' && changes['home_bookmarks_data']) {
        refresh();
      }
    };
    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.onChanged.removeListener(handleStorageChange);
  }, [refresh]);

  const filtered = filterBookmarks(bookmarks, viewState.selectedFolderId, viewState.selectedTags, viewState.searchQuery);
  const sorted = sortBookmarks(filtered, viewState.sortOption, viewState.sortOrder);
  const allTags = getAllTags(bookmarks);

  const addBookmarkFn = async (bm: Omit<Bookmark, 'id' | 'createdAt' | 'updatedAt'>) => {
    const created = await storageAddBookmark(bm);
    setBookmarks((prev) => [...prev, created]);
    return created;
  };

  const updateBookmarkFn = async (id: string, updates: Partial<Omit<Bookmark, 'id' | 'createdAt'>>) => {
    const updated = await storageUpdateBookmark(id, updates);
    if (updated) {
      setBookmarks((prev) => prev.map((b) => (b.id === id ? updated : b)));
    }
    return updated;
  };

  const deleteBookmarkFn = async (id: string) => {
    await storageDeleteBookmark(id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const addFolderFn = async (f: Omit<Folder, 'id' | 'createdAt'>) => {
    const created = await storageAddFolder(f);
    setFolders((prev) => [...prev, created]);
    return created;
  };

  const updateFolderFn = async (id: string, updates: Partial<Omit<Folder, 'id' | 'createdAt'>>) => {
    const updated = await storageUpdateFolder(id, updates);
    if (updated) {
      setFolders((prev) => prev.map((f) => (f.id === id ? updated : f)));
    }
    return updated;
  };

  const deleteFolderFn = async (id: string) => {
    await storageDeleteFolder(id);
    await refresh();
  };

  const reorderFn = async (ids: string[]) => {
    await storageReorderBookmarks(ids);
    setBookmarks((prev) => {
      const map = new Map(prev.map((b) => [b.id, b]));
      return ids.map((id, idx) => {
        const bm = map.get(id);
        if (bm) return { ...bm, order: idx };
        return prev.find((b) => b.id === id)!;
      }).filter(Boolean);
    });
  };

  const reorderFoldersFn = async (ids: string[]) => {
    await storageReorderFolders(ids);
    setFolders((prev) => {
      const map = new Map(prev.map((f) => [f.id, f]));
      return ids.map((id, idx) => {
        const folder = map.get(id);
        if (folder) return { ...folder, order: idx };
        return prev.find((f) => f.id === id)!;
      }).filter(Boolean);
    });
  };

  const addSearchEngineFn = async (engine: Omit<SearchEngine, 'id'>) => {
    const created = await storageAddSearchEngine(engine);
    setSearchEngines((prev) => [...prev, created]);
    return created;
  };

  const updateSearchEngineFn = async (id: string, updates: Partial<SearchEngine>) => {
    const updated = await storageUpdateSearchEngine(id, updates);
    if (updated) {
      setSearchEngines((prev) => prev.map((e) => (e.id === id ? updated : e)));
    }
    return updated;
  };

  const deleteSearchEngineFn = async (id: string) => {
    await storageDeleteSearchEngine(id);
    setSearchEngines((prev) => prev.filter((e) => e.id !== id));
    if (activeSearchEngineId === id) {
      setActiveSearchEngineId('');
    }
  };

  const reorderSearchEnginesFn = async (ids: string[]) => {
    await storageReorderSearchEngines(ids);
    setSearchEngines((prev) => {
      const map = new Map(prev.map((e) => [e.id, e]));
      return ids.map((id) => map.get(id)!).filter(Boolean);
    });
  };

  const setActiveSearchEngineFn = async (id: string) => {
    await storageSetActiveSearchEngine(id);
    setActiveSearchEngineId(id);
  };

  const activeSearchEngine = searchEngines.find((e) => e.id === activeSearchEngineId) || searchEngines[0] || null;

  const addSocialShortcutFn = async (shortcut: Omit<SocialShortcut, 'id'>) => {
    const created = await storageAddSocialShortcut(shortcut);
    setSocialShortcuts((prev) => [...prev, created]);
    return created;
  };

  const updateSocialShortcutFn = async (id: string, updates: Partial<SocialShortcut>) => {
    const updated = await storageUpdateSocialShortcut(id, updates);
    if (updated) {
      setSocialShortcuts((prev) => prev.map((s) => (s.id === id ? updated : s)));
    }
    return updated;
  };

  const deleteSocialShortcutFn = async (id: string) => {
    await storageDeleteSocialShortcut(id);
    setSocialShortcuts((prev) => prev.filter((s) => s.id !== id));
  };

  const reorderSocialShortcutsFn = async (ids: string[]) => {
    await storageReorderSocialShortcuts(ids);
    setSocialShortcuts((prev) => {
      const map = new Map(prev.map((s) => [s.id, s]));
      return ids.map((id) => map.get(id)!).filter(Boolean);
    });
  };

  const clearAllBookmarksFn = async () => {
    await storageClearAllBookmarks();
    setBookmarks([]);
    setFolders([]);
    setViewState((prev) => ({ ...prev, selectedFolderId: null }));
  };

  const setAdultModeFn = async (enabled: boolean) => {
    await storageSetAdultMode(enabled);
    setAdultModeState(enabled);
  };

  const setDefaultFolderIdFn = async (id: string | null) => {
    await storageSetDefaultFolderId(id);
    setDefaultFolderIdState(id);
  };

  const saveKeyboardShortcutsFn = async (shortcuts: KeyboardShortcut[]) => {
    await storageSaveKeyboardShortcuts(shortcuts);
    setKeyboardShortcuts(shortcuts);
  };

  const addTaskFn = async (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const created = await storageAddTask(task);
    setTasks((prev) => [...prev, created]);
    return created;
  };

  const updateTaskFn = async (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    const updated = await storageUpdateTask(id, updates);
    if (updated) {
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    }
    return updated;
  };

  const deleteTaskFn = async (id: string) => {
    await storageDeleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <BookmarkContext.Provider
      value={{
        bookmarks,
        folders,
        tasks,
        allTags,
        filteredBookmarks: sorted,
        viewState,
        setViewState,
        addBookmark: addBookmarkFn,
        updateBookmark: updateBookmarkFn,
        deleteBookmark: deleteBookmarkFn,
        addFolder: addFolderFn,
        updateFolder: updateFolderFn,
        deleteFolder: deleteFolderFn,
        reorderBookmarks: reorderFn,
        reorderFolders: reorderFoldersFn,
        addTask: addTaskFn,
        updateTask: updateTaskFn,
        deleteTask: deleteTaskFn,
        searchEngines,
        activeSearchEngine,
        addSearchEngine: addSearchEngineFn,
        updateSearchEngine: updateSearchEngineFn,
        deleteSearchEngine: deleteSearchEngineFn,
        reorderSearchEngines: reorderSearchEnginesFn,
        setActiveSearchEngine: setActiveSearchEngineFn,
        socialShortcuts,
        addSocialShortcut: addSocialShortcutFn,
        updateSocialShortcut: updateSocialShortcutFn,
        deleteSocialShortcut: deleteSocialShortcutFn,
        reorderSocialShortcuts: reorderSocialShortcutsFn,
        clearAllBookmarks: clearAllBookmarksFn,
        refresh,
        adultMode,
        setAdultMode: setAdultModeFn,
        defaultFolderId: defaultFolderIdState,
        setDefaultFolderId: setDefaultFolderIdFn,
        keyboardShortcuts,
        saveKeyboardShortcuts: saveKeyboardShortcutsFn,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export const useBookmarks = () => useContext(BookmarkContext);
