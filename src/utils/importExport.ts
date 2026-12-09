import { Bookmark, Folder, StorageData } from '../types';
import { loadAllData, saveAllData } from './storage';
import { v4 as uuidv4 } from 'uuid';

interface ChromeBookmarkNode {
  id: string;
  title: string;
  url?: string;
  dateAdded?: number;
  children?: ChromeBookmarkNode[];
}

interface FullBackup {
  version: number;
  exportedAt: number;
  data: StorageData;
  searchHistory: string[];
  viewTab: string | null;
  welcomeShown: boolean;
}

export async function importFromChrome(): Promise<{ folders: number; bookmarks: number }> {
  return new Promise((resolve, reject) => {
    chrome.bookmarks.getTree(async (tree) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }

      const existing = await loadAllData();
      let folderCount = 0;
      let bookmarkCount = 0;

      const folderIdMap = new Map<string, string | null>();

      function traverse(nodes: ChromeBookmarkNode[], parentFolderId: string | null) {
        for (const node of nodes) {
          if (node.children && node.children.length > 0) {
            if (node.title && node.id !== '0' && node.id !== '1') {
              const newFolder: Folder = {
                id: uuidv4(),
                name: node.title,
                parentId: parentFolderId,
                order: existing.folders.length + folderCount,
                createdAt: node.dateAdded || Date.now(),
              };
              existing.folders.push(newFolder);
              folderIdMap.set(node.id, newFolder.id);
              folderCount++;
              traverse(node.children, newFolder.id);
            } else {
              traverse(node.children, parentFolderId);
            }
          } else if (node.url) {
            const existingBm = existing.bookmarks.find((b) => b.url === node.url);
            if (!existingBm) {
              const newBookmark: Bookmark = {
                id: uuidv4(),
                title: node.title || node.url,
                url: node.url,
                folderId: parentFolderId,
                tags: [],
                order: existing.bookmarks.length + bookmarkCount,
                createdAt: node.dateAdded || Date.now(),
                updatedAt: Date.now(),
              };
              existing.bookmarks.push(newBookmark);
              bookmarkCount++;
            }
          }
        }
      }

      traverse(tree, null);
      await saveAllData(existing);
      resolve({ folders: folderCount, bookmarks: bookmarkCount });
    });
  });
}

export async function exportToJson(): Promise<string> {
  const data = await loadAllData();

  // Collect search history from localStorage
  let searchHistory: string[] = [];
  try {
    const stored = localStorage.getItem('supermark_search_history');
    if (stored) searchHistory = JSON.parse(stored);
  } catch {}

  // Collect other chrome.storage.local keys
  let viewTab: string | null = null;
  let welcomeShown = false;
  try {
    const extra = await new Promise<Record<string, unknown>>((resolve) => {
      chrome.storage.local.get(null, resolve);
    });
    viewTab = (extra['home_view_tab'] as string) || null;
    welcomeShown = !!extra['home_welcome_shown'];
  } catch {}

  const backup: FullBackup = {
    version: 1,
    exportedAt: Date.now(),
    data,
    searchHistory,
    viewTab,
    welcomeShown,
  };

  return JSON.stringify(backup, null, 2);
}

export async function importFromJson(jsonString: string): Promise<{ folders: number; bookmarks: number }> {
  const parsed = JSON.parse(jsonString);

  // Handle both old format (raw StorageData) and new format (FullBackup)
  let backup: FullBackup;
  if (parsed.version && parsed.data) {
    backup = parsed as FullBackup;
  } else {
    // Legacy format — treat as StorageData
    backup = {
      version: 1,
      exportedAt: Date.now(),
      data: parsed as StorageData,
      searchHistory: [],
      viewTab: null,
      welcomeShown: false,
    };
  }

  if (!backup.data || !backup.data.folders || !backup.data.bookmarks) {
    throw new Error('Invalid backup format');
  }

  // Full restore: replace all data
  await saveAllData(backup.data);

  // Restore search history to localStorage
  try {
    if (backup.searchHistory && backup.searchHistory.length > 0) {
      localStorage.setItem('supermark_search_history', JSON.stringify(backup.searchHistory));
    } else {
      localStorage.removeItem('supermark_search_history');
    }
  } catch {}

  // Restore other chrome.storage.local keys
  try {
    const toSet: Record<string, unknown> = {};
    if (backup.viewTab) toSet['home_view_tab'] = backup.viewTab;
    if (backup.welcomeShown) toSet['home_welcome_shown'] = true;
    if (Object.keys(toSet).length > 0) {
      chrome.storage.local.set(toSet);
    }
  } catch {}

  return {
    folders: backup.data.folders.length,
    bookmarks: backup.data.bookmarks.length,
  };
}
