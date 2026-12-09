import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { SearchEngine } from '../../types';
import { SearchEngineIcon } from '../SearchEngineIcon/SearchEngineIcon';

interface SearchEnginePickerProps {
  engines: SearchEngine[];
  activeEngineId: string;
  onSelect: (id: string) => void;
  onAddEngine: (engine: { name: string; url: string; icon: string; type?: 'basic' | 'adult' }) => void;
  onDeleteEngine: (id: string) => void;
  onReorderEngines?: (orderedIds: string[]) => void;
  onClose: () => void;
  themeColor: string;
  adultMode?: boolean;
}

const ROWS = 3;
const COLS = 5;
const ENGINES_PER_PAGE = ROWS * COLS; // 15

export function SearchEnginePicker({
  engines,
  activeEngineId,
  onSelect,
  onAddEngine,
  onDeleteEngine,
  onReorderEngines,
  onClose,
  themeColor,
  adultMode = false,
}: SearchEnginePickerProps) {
  const [filter, setFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [engineType, setEngineType] = useState<'basic' | 'adult'>('basic');
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newIcon, setNewIcon] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const filteredEngines = useMemo(() => {
    let source = engines;
    if (adultMode) {
      // When adultMode is on, filter by type
      source = engines.filter((e) => e.type === engineType);
    } else {
      // When adultMode is off, hide adult engines
      source = engines.filter((e) => e.type !== 'adult');
    }
    if (!filter.trim()) return source;
    const query = filter.toLowerCase();
    return source.filter(
      (e) =>
        e.name.toLowerCase().includes(query) ||
        e.url.toLowerCase().includes(query)
    );
  }, [engines, engineType, adultMode, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredEngines.length / ENGINES_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages - 1);

  const paginatedEngines = useMemo(() => {
    const start = safeCurrentPage * ENGINES_PER_PAGE;
    return filteredEngines.slice(start, start + ENGINES_PER_PAGE);
  }, [filteredEngines, safeCurrentPage]);

  useEffect(() => {
    setCurrentPage(0);
  }, [filter]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAddForm) {
          setShowAddForm(false);
          setNewName('');
          setNewUrl('');
          setNewIcon('');
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && safeCurrentPage > 0) {
        setCurrentPage((p) => p - 1);
      } else if (e.key === 'ArrowRight' && safeCurrentPage < totalPages - 1) {
        setCurrentPage((p) => p + 1);
      }
    },
    [onClose, safeCurrentPage, totalPages, showAddForm]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleAdd = () => {
    if (!newName.trim() || !newUrl.trim()) return;
    onAddEngine({
      name: newName.trim(),
      url: newUrl.trim(),
      icon: newIcon.trim() || newName.trim().charAt(0).toUpperCase(),
      type: adultMode ? engineType : undefined,
    });
    setNewName('');
    setNewUrl('');
    setNewIcon('');
    setShowAddForm(false);
  };

  // Build the 3x5 grid: 5 columns × 3 rows, always consistent layout
  const gridSlots = useMemo(() => {
    const slots: (SearchEngine | null)[] = [];
    for (let i = 0; i < ENGINES_PER_PAGE; i++) {
      slots.push(i < paginatedEngines.length ? paginatedEngines[i] : null);
    }
    return slots;
  }, [paginatedEngines]);

  return (
    <div
      className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md flex items-center justify-center p-4 md:p-6 z-[100] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Select Search Engine"
    >
      <div
        className="modern-modal w-full max-w-[540px] max-h-[85vh] animate-scale-in flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 pt-5 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-[16px] font-bold text-[#1c1c1e] dark:text-[#f2f2f7]">
                Search Engines
              </h3>
              <p className="text-[11px] text-[#8e8e93] mt-0.5">
                {filteredEngines.length} engine{filteredEngines.length !== 1 ? 's' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="w-8 h-8 rounded-full bg-[#f2f2f7] dark:bg-[#2c2c2e] hover:bg-primary-500/10 dark:hover:bg-primary-500/20 text-[#8e8e93] hover:text-primary-500 transition-all flex items-center justify-center"
              aria-label="Add search engine"
              title="Add search engine"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8e8e93] pointer-events-none"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search engines..."
              className="ios-input pl-9 pr-9 py-2.5 text-[13px]"
              autoFocus
            />
            {filter && (
              <button
                onClick={() => setFilter('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#c6c6c8]/40 dark:bg-[#48484a]/60 flex items-center justify-center text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-[#f2f2f7] transition-colors"
              >
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Basic/Adult Slider Toggle */}
          {adultMode && (
            <div className="mt-3 flex items-center bg-[#f2f2f7] dark:bg-[#2c2c2e] rounded-[10px] p-[3px]">
              <button
                type="button"
                onClick={() => { setEngineType('basic'); setFilter(''); setCurrentPage(0); }}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] text-[12px] font-semibold transition-all duration-200 ${
                  engineType === 'basic'
                    ? 'bg-white dark:bg-[#3a3a3c] text-primary-500 shadow-sm'
                    : 'text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-[#f2f2f7]'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Basic
              </button>
              <button
                type="button"
                onClick={() => { setEngineType('adult'); setFilter(''); setCurrentPage(0); }}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] text-[12px] font-semibold transition-all duration-200 ${
                  engineType === 'adult'
                    ? 'bg-white dark:bg-[#3a3a3c] text-red-500 shadow-sm'
                    : 'text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-[#f2f2f7]'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Adult
              </button>
            </div>
          )}
        </div>

        {/* Add Engine Form */}
        {showAddForm && (
          <div className="px-5 pb-3 animate-fade-in">
            <div className="bg-[#f2f2f7] dark:bg-[#2c2c2e] rounded-xl p-3.5 space-y-2.5 border border-black/[0.04] dark:border-white/[0.06]">
              <input
                value={newName}
                onChange={(e) => { setNewName(e.target.value); if (!newIcon || newIcon === newName.charAt(0).toUpperCase()) setNewIcon(e.target.value.charAt(0).toUpperCase()); }}
                placeholder="Engine name (e.g. Google)"
                className="w-full text-[13px] bg-white dark:bg-[#3a3a3c] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-lg px-3 py-2 border-0 focus:outline-none focus:ring-2 focus:ring-black/10 dark:focus:ring-white/10 placeholder-[#8e8e93]"
              />
              <input
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Search URL (e.g. https://google.com/search?q=)"
                className="w-full text-[13px] bg-white dark:bg-[#3a3a3c] text-[#1c1c1e] dark:text-[#f2f2f7] rounded-lg px-3 py-2 border-0 focus:outline-none focus:ring-2 focus:ring-black/10 dark:focus:ring-white/10 placeholder-[#8e8e93]"
              />
              <div className="flex items-center gap-2">
                {adultMode && (
                  <div className="flex items-center bg-[#f2f2f7] dark:bg-[#3a3a3c] rounded-[8px] p-[2px]">
                    <button
                      type="button"
                      onClick={() => setEngineType('basic')}
                      className={`px-3 py-1.5 rounded-[7px] text-[11px] font-semibold transition-all ${
                        engineType === 'basic' ? 'bg-white dark:bg-[#2c2c2e] text-primary-500 shadow-sm' : 'text-[#8e8e93]'
                      }`}
                    >
                      Basic
                    </button>
                    <button
                      type="button"
                      onClick={() => setEngineType('adult')}
                      className={`px-3 py-1.5 rounded-[7px] text-[11px] font-semibold transition-all ${
                        engineType === 'adult' ? 'bg-white dark:bg-[#2c2c2e] text-red-500 shadow-sm' : 'text-[#8e8e93]'
                      }`}
                    >
                      Adult
                    </button>
                  </div>
                )}
                <div className="flex gap-2 ml-auto">
                  <button
                    onClick={() => { setShowAddForm(false); setNewName(''); setNewUrl(''); setNewIcon(''); }}
                    className="px-3.5 py-1.5 text-[12px] font-semibold text-[#8e8e93] bg-white dark:bg-[#3a3a3c] rounded-lg hover:bg-[#e5e5ea] dark:hover:bg-[#48484a] transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAdd}
                    disabled={!newName.trim() || !newUrl.trim()}
                    className="px-3.5 py-1.5 text-[12px] font-semibold text-white rounded-lg transition-all active:scale-95 disabled:opacity-40"
                    style={{ backgroundColor: themeColor }}
                  >
                    Add Engine
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Engine Grid — fixed 5 cols × 3 rows, consistent per page */}
        <div className="px-5 pb-3 flex-1 min-h-0 overflow-y-auto">
          {filteredEngines.length === 0 && !showAddForm ? (
            <div className="py-10 text-center">
              <div className="w-11 h-11 rounded-full bg-[#f2f2f7] dark:bg-[#2c2c2e] flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-[#c7c7cc] dark:text-[#636366]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-[13px] text-[#8e8e93] font-medium">No engines found</p>
              <p className="text-[11px] text-[#c7c7cc] dark:text-[#636366] mt-1 mb-4">Try a different search term</p>
              <button
                onClick={() => { setFilter(''); setShowAddForm(true); }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-semibold rounded-lg transition-all active:scale-95"
                style={{ backgroundColor: `${themeColor}12`, color: themeColor }}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add New Engine
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2.5" style={{ minHeight: 0 }}>
              {gridSlots.map((slot, idx) => {
                if (!slot) {
                  return <div key={`empty-${idx}`} className="w-full aspect-square" />;
                }

                const engine = slot;
                const isActive = engine.id === activeEngineId;
                const isDragging = draggedId === engine.id;
                const isDragTarget = dragOverId === engine.id && draggedId !== engine.id;
                return (
                  <button
                    key={engine.id}
                    type="button"
                    draggable={Boolean(onReorderEngines)}
                    onDragStart={(e) => {
                      setDraggedId(engine.id);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', engine.id);
                    }}
                    onDragOver={(e) => {
                      if (!draggedId) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverId !== engine.id) setDragOverId(engine.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverId === engine.id) setDragOverId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const srcId = draggedId || e.dataTransfer.getData('text/plain');
                      setDraggedId(null);
                      setDragOverId(null);
                      if (!srcId || srcId === engine.id || !onReorderEngines) return;
                      const list = [...engines];
                      const fromIdx = list.findIndex((item) => item.id === srcId);
                      const toIdx = list.findIndex((item) => item.id === engine.id);
                      if (fromIdx === -1 || toIdx === -1) return;
                      const [moved] = list.splice(fromIdx, 1);
                      list.splice(toIdx, 0, moved);
                      onReorderEngines(list.map((item) => item.id));
                    }}
                    onDragEnd={() => {
                      setDraggedId(null);
                      setDragOverId(null);
                    }}
                    onClick={() => onSelect(engine.id)}
                    title={`${engine.name} (drag to reorder)`}
                    className={`w-full aspect-square flex flex-col items-center justify-center rounded-2xl border transition-all duration-200 cursor-grab active:cursor-grabbing group relative ${
                      isDragging
                        ? 'opacity-40 scale-95 border-dashed border-[#8ECAE6]'
                        : isDragTarget
                          ? 'border-2 border-dashed border-[#FFB703] bg-[#FFB703]/10 scale-[1.03]'
                          : isActive
                            ? 'border-2 shadow-md'
                            : 'border border-black/[0.04] dark:border-white/[0.06] hover:border-black/[0.08] dark:hover:border-white/[0.12] hover:shadow-sm active:scale-[0.97]'
                    }`}
                    style={
                      isActive
                        ? {
                            borderColor: themeColor,
                            backgroundColor: `${themeColor}08`,
                            boxShadow: `0 4px 16px ${themeColor}20`,
                          }
                        : {}
                    }
                  >
                    {isActive && (
                      <div
                        className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: themeColor }}
                      >
                        <svg className="w-2 h-2 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    {engines.length > 1 && (
                      <div
                        onClick={(e) => { e.stopPropagation(); onDeleteEngine(engine.id); }}
                        className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] rounded-full bg-[#ff3b30] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:scale-110 active:scale-90 cursor-pointer z-10"
                      >
                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                    )}
                    <div className="transition-transform duration-200 group-hover:scale-110">
                      <SearchEngineIcon name={engine.name} url={engine.url} size={34} />
                    </div>
                    <span className="text-[11px] font-semibold mt-2 text-center text-[#023047] dark:text-[#8ECAE6] truncate w-full px-1.5 leading-tight">
                      {engine.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between">
          <button
            onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
            disabled={safeCurrentPage === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-[#f2f2f7] hover:bg-[#f2f2f7] dark:hover:bg-[#2c2c2e] transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Prev
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`transition-all duration-200 rounded-full ${
                  i === safeCurrentPage
                    ? 'w-5 h-1.5'
                    : 'w-1.5 h-1.5 hover:scale-125'
                }`}
                style={
                  i === safeCurrentPage
                    ? { backgroundColor: themeColor }
                    : { backgroundColor: '#d1d1d6' }
                }
                aria-label={`Page ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={safeCurrentPage >= totalPages - 1}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-[#8e8e93] hover:text-[#1c1c1e] dark:hover:text-[#f2f2f7] hover:bg-[#f2f2f7] dark:hover:bg-[#2c2c2e] transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            Next
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Keyboard hint */}
        <div className="px-5 pb-3.5 text-center">
          <span className="text-[10px] text-[#c7c7cc] dark:text-[#636366]">
            <kbd className="px-1 py-0.5 rounded bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[9px] font-semibold border border-black/[0.06] dark:border-white/[0.08]">Esc</kbd> close ·
            <kbd className="px-1 py-0.5 rounded bg-[#f2f2f7] dark:bg-[#2c2c2e] text-[9px] font-semibold border border-black/[0.06] dark:border-white/[0.08] ml-1">←→</kbd> pages
          </span>
        </div>
      </div>
    </div>
  );
}