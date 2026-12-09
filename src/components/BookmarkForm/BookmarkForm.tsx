import React, { useState, useEffect, useMemo } from 'react';
import { Bookmark } from '../../types';
import { useBookmarks } from '../../context/BookmarkContext';

interface Props {
  editBookmark?: Bookmark | null;
  onClose: () => void;
}

export function BookmarkForm({ editBookmark, onClose }: Props) {
  const { addBookmark, updateBookmark, deleteBookmark, folders, bookmarks } = useBookmarks();
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [folderError, setFolderError] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<string | null>(null);
  const [tagDeleteCount, setTagDeleteCount] = useState(0);
  const [deletingTag, setDeletingTag] = useState(false);

  useEffect(() => {
    if (editBookmark) {
      setTitle(editBookmark.title);
      setUrl(editBookmark.url);
      setFolderId(editBookmark.folderId);
      setSelectedTags(editBookmark.tags || []);
    }
  }, [editBookmark]);

  const folderTags = useMemo(() => {
    if (!folderId) return [];
    const folderBookmarks = bookmarks.filter((b) => b.folderId === folderId);
    const allTags = folderBookmarks.flatMap((b) => b.tags || []);
    return [...new Set(allTags)].sort();
  }, [folderId, bookmarks]);

  const allTags = useMemo(() => {
    const tags = bookmarks.flatMap((b) => b.tags || []);
    return [...new Set(tags)].sort();
  }, [bookmarks]);

  const availableTags = folderId ? folderTags : allTags;

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags((prev) => prev.filter((t) => t !== tag));
    } else {
      setSelectedTags((prev) => [...prev, tag]);
    }
  };

  const handleAddTag = () => {
    const newTag = tagInput.trim().toLowerCase();
    if (!newTag) return;
    if (!selectedTags.includes(newTag)) {
      setSelectedTags((prev) => [...prev, newTag]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tag));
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
      setSelectedTags((prev) => prev.filter((t) => t !== tagToDelete));
      setTagToDelete(null);
      setTagDeleteCount(0);
    } finally {
      setDeletingTag(false);
    }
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
      if (editBookmark) {
        await updateBookmark(editBookmark.id, {
          title: title.trim(),
          url: url.trim(),
          folderId,
          tags: selectedTags,
        });
      } else {
        await addBookmark({
          title: title.trim(),
          url: url.trim(),
          folderId,
          tags: selectedTags,
          order: 0,
          favicon: undefined,
        });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-[13px] font-semibold text-[#8e8e93] mb-1.5">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="My Bookmark"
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
          placeholder="https://example.com"
          required
          className="ios-input"
        />
      </div>
      <div>
        <label className="block text-[13px] font-semibold text-[#8e8e93] mb-1.5">Folder <span className="text-[#ff3b30]">*</span></label>
        <select
          value={folderId ?? ''}
          onChange={(e) => { setFolderId(e.target.value || null); setFolderError(false); }}
          className={`ios-input appearance-none ${folderError ? 'ring-2 ring-[#ff3b30]/50' : ''}`}
        >
          <option value="">Select a folder...</option>
          {folders.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
        {folderError && (
          <p className="mt-1.5 text-[12px] text-[#ff3b30] font-medium flex items-center gap-1 animate-fade-in">
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            Please select a folder before saving
          </p>
        )}
      </div>

      <div>
        <label className="block text-[13px] font-semibold text-[#8e8e93] mb-1.5">Tags</label>

        {selectedTags.length > 0 && (
          <div className="mb-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">Selected</span>
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="text-[10px] font-semibold text-[#ff3b30] hover:text-[#ff3b30]/80 transition-colors"
              >
                Clear all
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold bg-primary-500/10 text-primary-500 dark:bg-primary-500/20 dark:text-primary-400 cursor-pointer hover:bg-primary-500/20 transition-colors"
                  onClick={() => handleRemoveTag(tag)}
                  title="Click to remove"
                >
                  {tag}
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-1.5">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
            placeholder="Add tag..."
            className="flex-1 ios-input text-[13px] py-2"
          />
          <button
            type="button"
            onClick={handleAddTag}
            disabled={!tagInput.trim()}
            className="px-3 py-2 text-[12px] font-semibold text-primary-500 bg-primary-500/10 rounded-[8px] hover:bg-primary-500/20 transition-all active:scale-95 disabled:opacity-40"
          >
            Add
          </button>
        </div>

        {availableTags.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider">
                {folderId ? 'Tags in this folder' : 'All tags'}
              </p>
              <span className="text-[10px] text-[#c7c7cc] dark:text-[#636366] font-medium">
                {availableTags.length} tag{availableTags.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableTags.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <span
                    key={tag}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer transition-all group ${
                      isSelected
                        ? 'bg-primary-500/15 text-primary-500 dark:bg-primary-500/25 dark:text-primary-400 shadow-sm'
                        : 'bg-[#f2f2f7] dark:bg-[#3a3a3c] text-[#636366] dark:text-[#c7c7cc] hover:bg-primary-500/10 hover:text-primary-500 dark:hover:bg-primary-500/20 dark:hover:text-primary-400'
                    }`}
                  >
                    <span onClick={() => handleToggleTag(tag)} className="flex items-center gap-1.5" title={isSelected ? 'Click to remove' : 'Click to add'}>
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
                      onClick={(e) => { e.stopPropagation(); handleDeleteTag(tag); }}
                      className="w-4 h-4 rounded-full flex items-center justify-center text-[#c7c7cc] dark:text-[#636366] hover:text-[#ff3b30] hover:bg-[#ff3b30]/10 opacity-0 group-hover:opacity-100 transition-all"
                      title={`Delete tag & all bookmarks with "${tag}"`}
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

        {folderId && availableTags.length === 0 && (
          <p className="mt-2 text-[11px] text-[#c7c7cc] dark:text-[#636366] italic">
            No tags used yet in this folder. Type above to add your first tag.
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 pt-2">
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
          {saving ? 'Saving...' : editBookmark ? 'Update' : 'Save'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-3 text-[15px] font-semibold text-[#8e8e93] bg-[#f2f2f7] dark:bg-[#3a3a3c] rounded-[10px] hover:bg-[#e5e5ea] dark:hover:bg-[#48484a] transition-all active:scale-95"
        >
          Cancel
        </button>
      </div>

      {/* Delete Tag Confirmation Modal */}
      {tagToDelete && (
        <div
          className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 z-[200] animate-fade-in"
          onClick={() => { setTagToDelete(null); setTagDeleteCount(0); }}
        >
          <div
            className="bg-white dark:bg-[#2c2c2e] rounded-2xl shadow-2xl w-full max-w-[340px] overflow-hidden animate-scale-in"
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
    </form>
  );
}