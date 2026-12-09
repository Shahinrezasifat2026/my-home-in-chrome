const SESSION_UNLOCK_KEY = 'home_session_unlocked';
const SESSION_TIME_KEY = 'home_session_time';
const STORAGE_KEY = 'home_bookmarks_data';

async function isPasswordSet(): Promise<boolean> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const data = result[STORAGE_KEY] as any;
      resolve(!!data?.settings?.passwordHash);
    });
  });
}

async function isSessionUnlocked(): Promise<boolean> {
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

async function clearSession(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.session.remove([SESSION_UNLOCK_KEY, SESSION_TIME_KEY], () => resolve());
  });
}

function getNewTabPagePath(): string {
  return chrome.runtime.getManifest().chrome_url_overrides?.newtab ?? 'newtab.html';
}

function getNewTabUrl(action?: string): string {
  const base = chrome.runtime.getURL(getNewTabPagePath());
  return action ? `${base}?action=${action}` : base;
}

function isNewTabUrl(url: string | undefined): boolean {
  if (!url) return false;
  const newTabUrl = chrome.runtime.getURL(getNewTabPagePath());
  return url === newTabUrl || url.startsWith(newTabUrl + '?') || url.startsWith('chrome://newtab');
}

// On startup: ALWAYS clear session
chrome.runtime.onStartup.addListener(async () => {
  await clearSession();
});

// On install: clear session
chrome.runtime.onInstalled.addListener(async () => {
  await clearSession();
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  // _execute_action opens the popup — Chrome handles this natively
  if (command === '_execute_action') return;

  const actionMap: Record<string, string> = {
    'focus-search': 'focus_search',
    'new-bookmark': 'new_bookmark',
    'toggle-view': 'toggle_view',
  };

  const action = actionMap[command];
  if (!action) return;

  const newTabUrl = getNewTabUrl(action);

  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.url && isNewTabUrl(tab.url)) {
      await chrome.tabs.update(tab.id!, { active: true });
      await chrome.windows.update(tab.windowId!, { focused: true });
      try {
        await chrome.tabs.sendMessage(tab.id!, { action });
      } catch {
        await chrome.tabs.update(tab.id!, { url: newTabUrl });
      }
      return;
    }
  }

  await chrome.tabs.create({ url: newTabUrl });
});

// Check if there's already a newtab page open and focus it, closing the duplicate
async function findAndFocusExistingNewTab(newTabId: number): Promise<boolean> {
  try {
    const allTabs = await chrome.tabs.query({});
    for (const t of allTabs) {
      if (t.id !== newTabId && t.url && isNewTabUrl(t.url)) {
        // Found existing newtab — focus it and close the duplicate
        await chrome.tabs.update(t.id!, { active: true });
        if (t.windowId) await chrome.windows.update(t.windowId, { focused: true });
        try { await chrome.tabs.remove(newTabId); } catch {}
        return true;
      }
    }
  } catch {}
  return false;
}

// Prevent duplicate newtab on tab creation (immediate, no delay)
chrome.tabs.onCreated.addListener(async (tab) => {
  // Check immediately using pendingUrl or url
  const url = tab.pendingUrl || tab.url;
  if (url && isNewTabUrl(url)) {
    // Small delay to let Chrome finish creating the tab, then check for duplicates
    await new Promise((r) => setTimeout(r, 150));
    await findAndFocusExistingNewTab(tab.id!);
    return;
  }
});

// Also catch via onUpdated as fallback (covers all navigation cases)
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'loading') return;

  const url = tab.url;

  // Prevent duplicate newtab pages
  if (url && isNewTabUrl(url)) {
    const allTabs = await chrome.tabs.query({});
    for (const t of allTabs) {
      if (t.id !== tabId && t.url && isNewTabUrl(t.url)) {
        await chrome.tabs.update(t.id!, { active: true });
        if (t.windowId) await chrome.windows.update(t.windowId, { focused: true });
        try { await chrome.tabs.remove(tabId); } catch {}
        return;
      }
    }
    return; // No duplicate found, it's the only newtab — let it stay
  }

  // Block navigation to external URLs when locked
  if (!url || url.startsWith('chrome://') || url.startsWith('chrome-extension://')) return;

  const passwordSet = await isPasswordSet();
  if (!passwordSet) return;

  const unlocked = await isSessionUnlocked();
  if (unlocked) return;

  // User is locked - block navigation to external sites
  // Only allow staying on newtab.html
  try {
    await chrome.tabs.update(tabId, { url: getNewTabUrl() });
  } catch {}
});
