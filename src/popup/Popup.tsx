import React, { useState, useEffect, useRef } from 'react';
import { useBookmarks } from '../context/BookmarkContext';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'shall', 'can', 'need', 'must', 'to', 'of',
  'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through',
  'during', 'before', 'after', 'above', 'below', 'between', 'out', 'off',
  'over', 'under', 'again', 'further', 'then', 'once', 'and', 'but', 'or',
  'nor', 'not', 'so', 'yet', 'both', 'either', 'neither', 'each', 'every',
  'all', 'any', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'only',
  'own', 'same', 'this', 'that', 'these', 'those', 'just', 'very', 'too',
  'how', 'what', 'when', 'where', 'who', 'why', 'online', 'free', 'new',
]);

function generateTags(title: string, url: string): string[] {
  const tags: string[] = [];
  try {
    const domain = new URL(url).hostname.replace('www.', '');
    const parts = domain.split('.');
    if (parts[0]) tags.push(parts[0]);
  } catch {}

  const separators = /[\||\-|\—|\–|:|/|,|·]/;
  const segments = title.split(separators).filter(Boolean);
  for (const seg of segments) {
    const words = seg
      .trim()
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z0-9\u0980-\u09FF]/g, '').toLowerCase())
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
    for (const word of words) {
      if (!tags.includes(word) && tags.length < 5) {
        tags.push(word);
      }
    }
  }
  return tags;
}

export function Popup() {
  const { addBookmark, deleteBookmark, folders, addFolder, allTags, bookmarks } = useBookmarks();
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [favicon, setFavicon] = useState<string>('');
  const [faviconFile, setFaviconFile] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<string | null>(null);
  const [tagDeleteCount, setTagDeleteCount] = useState(0);
  const [deletingTag, setDeletingTag] = useState(false);
  const [folderError, setFolderError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const newFolderInputRef = useRef<HTMLInputElement>(null);

  const domain = (() => {
    try { return new URL(url).hostname.replace('www.', ''); } catch { return ''; }
  })();

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (tab?.title && tab?.url) {
        setTitle(tab.title);
        setUrl(tab.url);
        const autoTags = generateTags(tab.title, tab.url);
        setTags(autoTags);
        // Compute domain from tab.url directly, not from state
        let tabDomain = '';
        try { tabDomain = new URL(tab.url).hostname.replace('www.', ''); } catch {}
        if (tab.favIconUrl && !tab.favIconUrl.startsWith('chrome://') && !tab.favIconUrl.includes('favicon-dark')) {
          setFavicon(tab.favIconUrl);
        } else {
          setFavicon(`https://www.google.com/s2/favicons?domain=${tabDomain}&sz=64&default=none`);
        }
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (showNewFolder && newFolderInputRef.current) {
      newFolderInputRef.current.focus();
    }
  }, [showNewFolder]);

  // Tags from bookmarks in the selected folder
  const folderTags = React.useMemo(() => {
    if (!folderId) return [];
    const folderBookmarks = bookmarks.filter((b) => b.folderId === folderId);
    const all = folderBookmarks.flatMap((b) => b.tags || []);
    return [...new Set(all)].sort();
  }, [folderId, bookmarks]);

  // All available tags (from folder if selected, else all bookmarks)
  const availableFolderTags = folderId ? folderTags : allTags;

  const toggleTag = (tag: string) => {
    const t = tag.trim().toLowerCase();
    if (!t) return;
    if (tags.includes(t)) {
      removeTag(t);
    } else {
      addTag(t);
    }
  };

  const tagSuggestions = allTags.filter(
    (t) => t.toLowerCase().includes(tagInput.toLowerCase()) && !tags.includes(t),
  );

  const addTag = (tag: string) => {
    const t = tag.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput('');
    setShowTagSuggestions(false);
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleDeleteTag = (tag: string) => {
    const affected = bookmarks.filter((b) => (b.tags || []).includes(tag));
    setTagToDelete(tag);
    setTagDeleteCount(affected.length);
  };

  const confirmDeleteTag = async () => {
    if (!tagToDelete) return;
    setDeletingTag(true);
    try {
      const affected = bookmarks.filter((b) => (b.tags || []).includes(tagToDelete));
      for (const bm of affected) {
        await deleteBookmark(bm.id);
      }
      setTags((prev) => prev.filter((t) => t !== tagToDelete));
      setTagToDelete(null);
      setTagDeleteCount(0);
    } finally {
      setDeletingTag(false);
    }
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    const folder = await addFolder({ name: newFolderName.trim(), parentId: null, order: folders.length });
    setFolderId(folder.id);
    setNewFolderName('');
    setShowNewFolder(false);
  };

  const handleFaviconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setFaviconFile(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    if (!folderId) {
      setFolderError(true);
      return;
    }
    setFolderError(false);
    setSaving(true);
    try {
      await addBookmark({
        title: title.trim(),
        url: url.trim(),
        folderId,
        favicon: faviconFile || favicon || undefined,
        tags,
        order: 0,
      });
      setSaved(true);
      setTimeout(() => window.close(), 800);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[400px] flex items-center justify-center bg-[#8ECAE6]/15 dark:bg-[#023047]">
        <div className="w-5 h-5 border-2 border-[#219EBC] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (saved) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center bg-[#8ECAE6]/15 dark:bg-[#023047] text-center px-8">
        <div className="w-12 h-12 rounded-xl bg-[#219EBC] text-white flex items-center justify-center mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-[15px] font-semibold text-[#023047] dark:text-[#8ECAE6]">Bookmark saved</p>
        <p className="text-[13px] text-[#219EBC] dark:text-[#8ECAE6]/75 mt-1">Closing popup</p>
      </div>
    );
  }

  return (
    <div className="bg-[#8ECAE6]/15 dark:bg-[#023047] min-h-full">
      {/* Header */}
      <div className="bg-white dark:bg-[#023047] border-b border-[#8ECAE6]/40 dark:border-[#219EBC]/30 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#219EBC] text-white flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[#023047] dark:text-[#8ECAE6]">Add bookmark</h2>
              <p className="text-[12px] text-[#219EBC] font-medium leading-tight truncate max-w-[200px]">{domain || 'New bookmark'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(favicon || faviconFile) && (
              <div className="relative group">
                <img
                  src={faviconFile || favicon}
                  alt=""
                  className="w-7 h-7 rounded-[8px]"
                  onError={() => setFavicon('')}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </div>
            )}
            {!favicon && !faviconFile && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#8e8e93] hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c] transition-all"
                title="Upload icon"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/gif,image/svg+xml,image/x-icon"
              className="hidden"
              onChange={handleFaviconUpload}
            />
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <div>
          <label className="block text-[13px] font-semibold text-[#8e8e93] mb-1.5">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="ios-input"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#8e8e93] mb-1.5">URL</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="ios-input"
          />
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#8e8e93] mb-1.5">Folder <span className="text-[#ff3b30]">*</span></label>
          <div className="flex gap-2">
            <select
              value={folderId ?? ''}
              onChange={(e) => { setFolderId(e.target.value || null); setFolderError(false); }}
              className={`flex-1 ios-input appearance-none ${folderError ? 'ring-2 ring-[#ff3b30]/50' : ''}`}
            >
              <option value="">Select a folder...</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => { setShowNewFolder(!showNewFolder); setNewFolderName(''); }}
              className="px-3.5 py-3 text-[13px] font-medium text-[#8e8e93] bg-white dark:bg-[#2c2c2e] rounded-[10px] hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c] transition-all active:scale-95 flex items-center gap-1.5 shrink-0 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m-5 4h10a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              New
            </button>
          </div>
          {folderError && (
            <p className="mt-1.5 text-[12px] text-[#ff3b30] font-medium flex items-center gap-1 animate-fade-in">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              Please select a folder before saving
            </p>
          )}
          {showNewFolder && (
            <div className="flex gap-2 mt-2 animate-fade-in">
              <input
                ref={newFolderInputRef}
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCreateFolder(); if (e.key === 'Escape') setShowNewFolder(false); }}
                placeholder="Folder name"
                className="flex-1 ios-input"
              />
              <button
                type="button"
                onClick={handleCreateFolder}
                className="px-4 py-3 text-[13px] font-semibold text-white bg-primary-500 rounded-[10px] hover:bg-primary-600 active:bg-primary-700 transition-all active:scale-95"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowNewFolder(false)}
                className="px-4 py-3 text-[13px] font-medium text-[#8e8e93] bg-[#f2f2f7] dark:bg-[#3a3a3c] rounded-[10px] hover:bg-[#e5e5ea] dark:hover:bg-[#48484a] transition-all active:scale-95"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[13px] font-semibold text-[#8e8e93]">Tags</label>
            {tags.length > 0 && (
              <button
                type="button"
                onClick={() => setTags([])}
                className="text-[10px] font-semibold text-[#ff3b30] hover:text-[#ff3b30]/80 transition-colors"
              >
                Clear all
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[12px] font-medium bg-primary-500 text-white"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-white/80 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
          <div className="relative">
            <input
              ref={tagInputRef}
              type="text"
              value={tagInput}
              onChange={(e) => { setTagInput(e.target.value); setShowTagSuggestions(true); }}
              onKeyDown={handleTagKeyDown}
              onFocus={() => setShowTagSuggestions(true)}
              onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)}
              placeholder={tags.length === 0 ? "Type tag and press Enter" : "Add more tags..."}
              className="ios-input"
            />
            {showTagSuggestions && tagInput && tagSuggestions.length > 0 && (
              <div className="absolute z-10 left-0 right-0 mt-1 bg-white dark:bg-[#2c2c2e] rounded-[10px] shadow-lg overflow-hidden border border-[#c6c6c8]/50 dark:border-[#38383a]/50">
                {tagSuggestions.slice(0, 6).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => addTag(tag)}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#1c1c1e] dark:text-[#f2f2f7] hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c] transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Folder-based tag suggestions */}
          {availableFolderTags.length > 0 && (
            <div className="mt-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[12px] font-medium text-[#71717a]">
                  {folderId ? `Tags in ${folders.find(f => f.id === folderId)?.name || 'folder'}` : 'All tags'}
                </p>
                <span className="text-[10px] text-[#c7c7cc] dark:text-[#636366] font-medium">
                  {availableFolderTags.length} tag{availableFolderTags.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableFolderTags.map((tag) => {
                  const isSelected = tags.includes(tag);
                  return (
                    <span
                      key={tag}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer transition-all group ${
                        isSelected
                          ? 'bg-primary-500/15 text-primary-500 dark:bg-primary-500/25 dark:text-primary-400 shadow-sm'
                          : 'bg-white dark:bg-[#2c2c2e] text-[#636366] dark:text-[#c7c7cc] hover:bg-primary-500/10 hover:text-primary-500 dark:hover:bg-primary-500/20 dark:hover:text-primary-400 shadow-sm'
                      }`}
                    >
                      <span onMouseDown={(e) => { e.preventDefault(); toggleTag(tag); }} className="flex items-center gap-1" title={isSelected ? 'Click to remove' : 'Click to add'}>
                        {isSelected ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                          </svg>
                        )}
                        {tag}
                      </span>
                      <button
                        type="button"
                        onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteTag(tag); }}
                        className="w-4 h-4 rounded-full flex items-center justify-center text-[#c7c7cc] dark:text-[#636366] hover:text-[#ff3b30] hover:bg-[#ff3b30]/10 opacity-0 group-hover:opacity-100 transition-all"
                        title={`Delete tag & bookmarks`}
                      >
                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 ios-btn-primary px-4 py-3 gap-2 text-[15px]"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            )}
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => window.close()}
            className="px-5 py-3 text-[14px] font-semibold text-[#64748b] dark:text-[#94a3b8] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.07] rounded-xl hover:bg-black/[0.07] dark:hover:bg-white/[0.1] transition-all active:scale-95"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Delete Tag Confirmation Modal */}
      {tagToDelete && (
        <div
          className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 z-[200] animate-fade-in"
          onClick={() => { setTagToDelete(null); setTagDeleteCount(0); }}
        >
          <div
            className="modern-modal w-full max-w-[300px] overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 text-center">
              <div className="w-12 h-12 rounded-full bg-[#ff3b30]/10 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-[#ff3b30]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-[16px] font-bold text-[#1c1c1e] dark:text-[#f2f2f7] mb-1.5">
                Delete Tag
              </h3>
              <p className="text-[13px] text-[#8e8e93] leading-relaxed">
                Delete <span className="font-semibold text-[#1c1c1e] dark:text-[#f2f2f7]">"{tagToDelete}"</span> tag?
              </p>
              {tagDeleteCount > 0 && (
                <div className="mt-3 p-3 rounded-xl bg-[#ff3b30]/5 dark:bg-[#ff3b30]/10 border border-[#ff3b30]/10">
                  <p className="text-[12px] text-[#ff3b30] font-semibold">
                    {tagDeleteCount} bookmark{tagDeleteCount !== 1 ? 's' : ''} tagged with "{tagToDelete}" will be deleted
                  </p>
                </div>
              )}
              {tagDeleteCount === 0 && (
                <p className="mt-2 text-[12px] text-[#8e8e93]">
                  No bookmarks will be affected
                </p>
              )}
            </div>
            <div className="flex border-t border-[#f2f2f7] dark:border-[#3a3a3c]">
              <button
                onClick={() => { setTagToDelete(null); setTagDeleteCount(0); }}
                className="flex-1 px-4 py-3.5 text-[15px] font-semibold text-[#8e8e93] hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteTag}
                disabled={deletingTag}
                className="flex-1 px-4 py-3.5 text-[15px] font-semibold text-[#ff3b30] border-l border-[#f2f2f7] dark:border-[#3a3a3c] hover:bg-[#ff3b30]/5 transition-colors disabled:opacity-50"
              >
                {deletingTag ? (
                  <div className="w-4 h-4 border-2 border-[#ff3b30] border-t-transparent rounded-full animate-spin mx-auto" />
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
