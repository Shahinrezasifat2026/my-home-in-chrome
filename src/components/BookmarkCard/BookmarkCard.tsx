import React, { useState } from 'react';
import { Bookmark } from '../../types';
import { useBookmarks } from '../../context/BookmarkContext';

interface Props {
  bookmark: Bookmark;
  onEdit: (bookmark: Bookmark) => void;
  onDragStart?: (e: React.DragEvent, id: string) => void;
  onDragOver?: (e: React.DragEvent, id: string) => void;
  onDrop?: (e: React.DragEvent, id: string) => void;
  onDragEnd?: () => void;
  isDragging?: boolean;
  isDropTarget?: boolean;
}

export function BookmarkCard({ bookmark, onEdit, onDragStart, onDragOver, onDrop, onDragEnd, isDragging, isDropTarget }: Props) {
  const { deleteBookmark } = useBookmarks();
  const [imgError, setImgError] = useState(false);

  const handleDelete = async () => {
    if (confirm(`Delete "${bookmark.title}"?`)) {
      await deleteBookmark(bookmark.id);
    }
  };

  const domain = (() => {
    try {
      return new URL(bookmark.url).hostname.replace('www.', '');
    } catch {
      return bookmark.url;
    }
  })();

  const safeHref = (() => {
    try {
      const parsed = new URL(bookmark.url);
      return ['http:', 'https:', 'ftp:', 'file:'].includes(parsed.protocol) ? bookmark.url : '#';
    } catch {
      return /^https?:\/\//i.test(bookmark.url) ? bookmark.url : `https://${bookmark.url}`;
    }
  })();

  const rawFavicon = bookmark.favicon && !bookmark.favicon.includes('favicon-dark') ? bookmark.favicon : '';
  const faviconSrc = rawFavicon || `https://www.google.com/s2/favicons?domain=${domain}&sz=128&default=none`;
  const showImage = !imgError && (bookmark.favicon || domain);
  const firstLetter = bookmark.title.charAt(0).toUpperCase();

  return (
    <div
      className={`group relative flex flex-col items-center w-[84px] sm:w-[92px] animate-fade-in ${isDragging ? 'opacity-40 scale-95' : ''} ${isDropTarget ? 'ring-2 ring-[#219EBC] rounded-2xl' : ''}`}
      draggable
      onDragStart={(e) => onDragStart?.(e, bookmark.id)}
      onDragOver={(e) => { e.preventDefault(); onDragOver?.(e, bookmark.id); }}
      onDrop={(e) => onDrop?.(e, bookmark.id)}
      onDragEnd={onDragEnd}
    >
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        title={`${bookmark.title} (${domain})`}
        className="flex flex-col items-center w-full"
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white dark:bg-[#023047] border border-[#8ECAE6]/50 dark:border-[#219EBC]/35 shadow-[0_6px_18px_-4px_rgba(2,48,71,0.12)] dark:shadow-[0_8px_22px_-4px_rgba(0,0,0,0.5)] flex items-center justify-center overflow-hidden transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_14px_28px_-6px_rgba(33,158,188,0.28)] group-hover:border-[#219EBC] active:scale-95">
          {showImage ? (
            <img
              src={faviconSrc}
              alt={bookmark.title}
              className="w-8 h-8 sm:w-9 sm:h-9 object-contain rounded-lg transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_1px_2px_rgba(2,48,71,0.25)] dark:drop-shadow-none"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full bg-[#219EBC] text-white flex items-center justify-center text-[20px] font-bold">
              {firstLetter}
            </div>
          )}
        </div>
        <span className="mt-2 text-[12px] font-medium text-[#023047] dark:text-[#8ECAE6] truncate w-full text-center leading-tight group-hover:text-[#219EBC] dark:group-hover:text-[#FFB703] transition-colors">
          {bookmark.title}
        </span>
      </a>

      <div className="absolute -top-1.5 right-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-10">
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(bookmark); }}
          className="w-5 h-5 rounded-md flex items-center justify-center bg-white dark:bg-[#023047] text-[#219EBC] shadow-sm border border-[#8ECAE6]/50 dark:border-[#219EBC]/40 hover:bg-[#8ECAE6]/20 transition-colors"
          title="Edit"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(); }}
          className="w-5 h-5 rounded-md flex items-center justify-center bg-white dark:bg-[#023047] text-[#FB8500] shadow-sm border border-[#FFB703]/50 dark:border-[#FB8500]/40 hover:bg-[#FB8500]/15 transition-colors"
          title="Delete"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
