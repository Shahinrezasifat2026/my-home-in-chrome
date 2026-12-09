import { StorageData } from '../types';

const IDB_NAME = 'home_ext_local_db';
const IDB_STORE = 'handles';
const HANDLE_KEY = 'database_file_handle';

function openHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getSavedFileHandle(): Promise<FileSystemFileHandle | null> {
  try {
    const db = await openHandleDb();
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(HANDLE_KEY);
      req.onsuccess = () => resolve((req.result as FileSystemFileHandle) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function saveFileHandle(handle: FileSystemFileHandle): Promise<void> {
  const db = await openHandleDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearSavedFileHandle(): Promise<void> {
  try {
    const db = await openHandleDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}

/**
 * Resolve the bundled database.json URL inside the extension folder
 * (works whether loaded from root `dist/database.json` or `dist/`).
 */
export function getBundledDatabasePath(): string {
  try {
    const newtabPath = chrome.runtime.getManifest().chrome_url_overrides?.newtab || '';
    return newtabPath.startsWith('dist/') ? 'dist/database.json' : 'database.json';
  } catch {
    return 'database.json';
  }
}

/**
 * Reads the bundled database.json from inside the extension folder.
 */
export async function readBundledDatabase(): Promise<Partial<StorageData> | null> {
  try {
    const url = chrome.runtime.getURL(getBundledDatabasePath());
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    if (json && (Array.isArray(json.folders) || Array.isArray(json.bookmarks))) {
      return json as Partial<StorageData>;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Prompts the user to pick `database.json` inside their extension folder once,
 * and saves the handle in IndexedDB for automatic future writes.
 */
export async function connectLocalDatabaseFile(currentData?: StorageData): Promise<{ ok: boolean; name?: string; error?: string }> {
  try {
    const picker = (window as unknown as {
      showSaveFilePicker?: (opts: unknown) => Promise<FileSystemFileHandle>;
    }).showSaveFilePicker;

    if (!picker) {
      return { ok: false, error: 'File System Access API is not supported in this browser' };
    }

    const handle = await picker({
      suggestedName: 'database.json',
      types: [
        {
          description: 'JSON Database',
          accept: { 'application/json': ['.json'] },
        },
      ],
    });

    await saveFileHandle(handle);
    if (currentData) {
      await writeToLocalDatabase(currentData, true);
    }
    return { ok: true, name: handle.name };
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      return { ok: false, error: 'Cancelled' };
    }
    return { ok: false, error: (err as Error)?.message || 'Failed to connect file' };
  }
}

/**
 * Prompts the user to select an existing local JSON database file,
 * reads its data, and saves the handle in IndexedDB as the live database.
 */
export async function openExistingLocalDatabaseFile(): Promise<{
  ok: boolean;
  name?: string;
  data?: Partial<StorageData>;
  error?: string;
}> {
  try {
    const picker = (window as unknown as {
      showOpenFilePicker?: (opts: unknown) => Promise<FileSystemFileHandle[]>;
    }).showOpenFilePicker;

    if (!picker) {
      return { ok: false, error: 'File System Access API is not supported in this browser' };
    }

    const [handle] = await picker({
      multiple: false,
      types: [
        {
          description: 'JSON Database',
          accept: { 'application/json': ['.json'] },
        },
      ],
    });

    if (!handle) return { ok: false, error: 'No file selected' };

    const file = await handle.getFile();
    const text = await file.text();
    const parsed = JSON.parse(text) as Partial<StorageData>;
    if (!parsed || (!Array.isArray(parsed.bookmarks) && !Array.isArray(parsed.folders) && !parsed.settings)) {
      return { ok: false, error: 'Invalid database JSON file' };
    }

    await saveFileHandle(handle);
    return { ok: true, name: handle.name, data: parsed };
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      return { ok: false, error: 'Cancelled' };
    }
    return { ok: false, error: (err as Error)?.message || 'Failed to open database file' };
  }
}

/**
 * Checks if a local database file handle is saved and currently writable.
 */
export async function getLocalDatabaseStatus(): Promise<{ connected: boolean; name?: string; needsPermission?: boolean }> {
  const handle = await getSavedFileHandle();
  if (!handle) return { connected: false };
  try {
    const perm = await (handle as unknown as {
      queryPermission: (opts: { mode: string }) => Promise<PermissionState>;
    }).queryPermission({ mode: 'readwrite' });
    return {
      connected: perm === 'granted',
      name: handle.name,
      needsPermission: perm !== 'granted',
    };
  } catch {
    return { connected: false, name: handle.name, needsPermission: true };
  }
}

/**
 * Writes StorageData to the connected local database.json file if permitted.
 */
export async function writeToLocalDatabase(data: StorageData, requestIfPrompt = false): Promise<boolean> {
  const handle = await getSavedFileHandle();
  if (!handle) return false;
  try {
    const h = handle as unknown as {
      queryPermission: (opts: { mode: string }) => Promise<PermissionState>;
      requestPermission: (opts: { mode: string }) => Promise<PermissionState>;
    };
    let perm = await h.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted' && requestIfPrompt) {
      perm = await h.requestPermission({ mode: 'readwrite' });
    }
    if (perm !== 'granted') return false;

    const writable = await handle.createWritable();
    const payload = {
      ...data,
      updatedAt: Date.now(),
    };
    await writable.write(JSON.stringify(payload, null, 2));
    await writable.close();
    return true;
  } catch {
    return false;
  }
}
