import React, { useMemo, useState } from 'react';
import { useBookmarks } from '../../context/BookmarkContext';

const TAG_COLORS = [
  { bg: 'bg-[#8ECAE6]/25 text-[#023047] border-[#8ECAE6]/60 dark:bg-[#8ECAE6]/15 dark:text-[#8ECAE6] dark:border-[#8ECAE6]/30', active: 'bg-[#219EBC] text-white border-[#219EBC] shadow-sm' },
  { bg: 'bg-[#219EBC]/15 text-[#023047] border-[#219EBC]/35 dark:bg-[#219EBC]/20 dark:text-[#8ECAE6] dark:border-[#219EBC]/40', active: 'bg-[#023047] text-white border-[#023047] dark:bg-[#8ECAE6] dark:text-[#023047] shadow-sm' },
  { bg: 'bg-[#FFB703]/20 text-[#023047] border-[#FFB703]/50 dark:bg-[#FFB703]/15 dark:text-[#FFB703] dark:border-[#FFB703]/35', active: 'bg-[#FFB703] text-[#023047] border-[#FFB703] shadow-sm' },
  { bg: 'bg-[#FB8500]/15 text-[#023047] border-[#FB8500]/40 dark:bg-[#FB8500]/15 dark:text-[#FB8500] dark:border-[#FB8500]/35', active: 'bg-[#FB8500] text-white border-[#FB8500] shadow-sm' },
];

function getTagPalette(tag: string) {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

export function TagFilter() {
  const { bookmarks, deleteBookmark, viewState, setViewState } = useBookmarks();
  const [tagToDelete, setTagToDelete] = useState<string | null>(null);
  const [tagDeleteCount, setTagDeleteCount] = useState(0);
  const [deletingTag, setDeletingTag] = useState(false);

  const tags = useMemo(() => {
    const folderId = viewState.selectedFolderId;
    const source = folderId
      ? bookmarks.filter((b) => b.folderId === folderId)
      : bookmarks;
    const all = source.flatMap((b) => b.tags || []);
    return [...new Set(all)].sort();
  }, [bookmarks, viewState.selectedFolderId]);

  const toggleTag = (tag: string) => {
    setViewState((prev) => {
      const selected = prev.selectedTags.includes(tag)
        ? prev.selectedTags.filter((t) => t !== tag)
        : [...prev.selectedTags, tag];
      return { ...prev, selectedTags: selected };
    });
  };

  const handleDeleteTag = (tag: string) => {
    const folderId = viewState.selectedFolderId;
    const source = folderId
      ? bookmarks.filter((b) => b.folderId === folderId)
      : bookmarks;
    const affected = source.filter((b) => (b.tags || []).includes(tag));
    setTagToDelete(tag);
    setTagDeleteCount(affected.length);
  };

  const confirmDeleteTag = async () => {
    if (!tagToDelete) return;
    setDeletingTag(true);
    try {
      // Re-read bookmarks from context to avoid stale closure
      const freshBookmarks = bookmarks;
      const folderId = viewState.selectedFolderId;
      const source = folderId
        ? freshBookmarks.filter((b) => b.folderId === folderId)
        : freshBookmarks;
      const affected = source.filter((b) => (b.tags || []).includes(tagToDelete));
      for (const bm of affected) {
        await deleteBookmark(bm.id);
      }
      setTagToDelete(null);
      setTagDeleteCount(0);
    } finally {
      setDeletingTag(false);
    }
  };

  if (tags.length === 0) return null;

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map((tag) => {
          const active = viewState.selectedTags.includes(tag);
          const palette = getTagPalette(tag);
          return (
            <span
              key={tag}
              className={`inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-[12px] font-semibold transition-all duration-200 active:scale-95 group border ${
                active ? palette.active : palette.bg
              }`}
            >
              <span onClick={() => toggleTag(tag)} className="flex items-center gap-1 cursor-pointer" title="Click to filter">
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
                {tag}
              </span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleDeleteTag(tag); }}
                className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all ${
                  active
                    ? 'text-white/60 hover:text-white hover:bg-white/20'
                    : 'text-[#c7c7cc] dark:text-[#636366] hover:text-[#ff3b30] hover:bg-[#ff3b30]/10'
                } opacity-0 group-hover:opacity-100`}
                title={`Delete tag "${tag}" & all bookmarks`}
              >
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          );
        })}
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
    </>
  );
}