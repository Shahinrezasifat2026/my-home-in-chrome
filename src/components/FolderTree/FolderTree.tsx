import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useBookmarks } from '../../context/BookmarkContext';
import { Folder } from '../../types';

export function FolderTree() {
  const { bookmarks, folders, viewState, setViewState, addFolder, updateFolder, deleteFolder, reorderFolders, defaultFolderId, setDefaultFolderId } = useBookmarks();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ folderId: string; folderName: string; x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close context menu on outside click
  useEffect(() => {
    if (!contextMenu) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [contextMenu]);

  const rootFolders = [...folders].filter((f) => f.parentId === null).sort((a, b) => a.order - b.order);

  const handleSelect = (id: string | null) => {
    setContextMenu(null);
    setViewState((prev) => ({ ...prev, selectedFolderId: prev.selectedFolderId === id ? null : id }));
  };

  const handleContextMenu = (e: React.MouseEvent, folderId: string, folderName: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ folderId, folderName, x: e.clientX, y: e.clientY });
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addFolder({ name: newName.trim(), parentId: null, order: folders.length });
    setNewName('');
    setAdding(false);
  };

  const handleRename = async (id: string) => {
    if (!editName.trim()) return;
    await updateFolder(id, { name: editName.trim() });
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    setContextMenu(null);
    if (confirm('Delete this folder and all its bookmarks?')) {
      await deleteFolder(id);
      if (viewState.selectedFolderId === id) {
        setViewState((prev) => ({ ...prev, selectedFolderId: null }));
      }
    }
  };

  const handleSetDefault = async (folderId: string | null) => {
    setContextMenu(null);
    await setDefaultFolderId(folderId);
  };

  const handleStartEdit = (folderId: string, folderName: string) => {
    setContextMenu(null);
    setEditingId(folderId);
    setEditName(folderName);
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (id !== dragId) setDropTarget(id);
  };

  const handleDrop = async (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!dragId || dragId === targetId) return;
    const ids = rootFolders.map((f) => f.id);
    const fromIdx = ids.indexOf(dragId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const newIds = [...ids];
    newIds.splice(fromIdx, 1);
    newIds.splice(toIdx, 0, dragId);
    await reorderFolders(newIds);
    setDragId(null);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDragId(null);
    setDropTarget(null);
  };

  // On first mount, select default folder
  React.useEffect(() => {
    if (defaultFolderId && viewState.selectedFolderId === null) {
      const exists = folders.some((f) => f.id === defaultFolderId);
      if (exists) {
        setViewState((prev) => ({ ...prev, selectedFolderId: defaultFolderId }));
      }
    }
  }, [defaultFolderId, folders]);

  return (
    <div className="px-3">
      {/* All bookmarks root item */}
      <button
        type="button"
        onClick={() => setViewState((prev) => ({ ...prev, selectedFolderId: null }))}
        className={`w-full flex items-center justify-between px-2.5 h-9 rounded-xl text-[13px] transition-all duration-200 active:scale-[0.98] ${
          viewState.selectedFolderId === null
            ? 'bg-[#219EBC] text-white font-semibold shadow-[0_4px_12px_rgba(33,158,188,0.28)]'
            : 'text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/20 dark:hover:bg-[#219EBC]/15'
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          <svg className={`w-4 h-4 shrink-0 ${viewState.selectedFolderId === null ? 'text-white' : 'text-[#219EBC]'}`} fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
          <span>All bookmarks</span>
        </span>
        <span className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
          viewState.selectedFolderId === null
            ? 'bg-white/20 text-white'
            : 'bg-[#8ECAE6]/25 text-[#023047] dark:text-[#8ECAE6]'
        }`}>{bookmarks.length}</span>
      </button>

      <div className="flex items-center justify-between px-2 mt-4 mb-1">
        <span className="text-[12px] font-medium text-[#219EBC] dark:text-[#8ECAE6]/70">Folders</span>
        <button
          onClick={() => setAdding(true)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[#219EBC] hover:text-[#023047] dark:text-[#8ECAE6] dark:hover:text-[#FFB703] hover:bg-[#8ECAE6]/20 transition-colors"
          title="New folder"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="mt-1">
        {rootFolders.map((folder) => (
          <FolderItem
            key={folder.id}
            folder={folder}
            folders={folders}
            depth={0}
            selectedId={viewState.selectedFolderId}
            editingId={editingId}
            editName={editName}
            dragId={dragId}
            dropTarget={dropTarget}
            defaultFolderId={defaultFolderId}
            onSelect={handleSelect}
            onContextMenu={handleContextMenu}
            onStartEdit={(id, name) => { setEditingId(id); setEditName(name); }}
            onEditNameChange={setEditName}
            onRename={handleRename}
            onCancelEdit={() => setEditingId(null)}
            onDelete={handleDelete}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
            onSetDefault={setDefaultFolderId}
          />
        ))}
      </div>

      {rootFolders.length === 0 && !adding && (
        <div className="px-2 py-2">
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="w-full flex items-center gap-2 px-2 h-8 rounded-lg text-[13px] text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5] hover:bg-zinc-900/[0.04] dark:hover:bg-zinc-100/[0.04] border border-dashed border-zinc-900/[0.1] dark:border-zinc-100/[0.1] transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span>New folder</span>
          </button>
        </div>
      )}

      {adding && (
        <div className="flex items-center gap-1 py-1 animate-fade-in">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setAdding(false); }}
            placeholder="Folder name"
            autoFocus
            className="flex-1 min-w-0 ios-input h-8 px-2.5 text-[13px]"
          />
          <button
            onClick={handleAdd}
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-[#093C5D] dark:text-[#f4f4f5] hover:bg-zinc-900/[0.05] dark:hover:bg-zinc-100/[0.06] transition-colors"
            title="Create"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </button>
          <button
            onClick={() => setAdding(false)}
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5] hover:bg-zinc-900/[0.05] dark:hover:bg-zinc-100/[0.06] transition-colors"
            title="Cancel"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Context Menu — rendered via portal to avoid clipping */}
      {contextMenu && ReactDOM.createPortal(
        <div
          className="fixed inset-0 z-[9999]"
          onClick={() => setContextMenu(null)}
          onContextMenu={(e) => { e.preventDefault(); setContextMenu(null); }}
        >
          <div
            ref={menuRef}
            className="absolute bg-white dark:bg-[#2c2c2e] rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.2)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-[#e5e5ea] dark:border-[#38383a] py-1 min-w-[170px] animate-scale-in"
            style={{
              left: Math.min(contextMenu.x, window.innerWidth - 190),
              top: Math.min(contextMenu.y, window.innerHeight - 200),
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2 border-b border-[#f2f2f7] dark:border-[#3a3a3c]">
              <p className="text-[11px] font-bold text-[#8e8e93] truncate">{contextMenu.folderName}</p>
            </div>
            <button
              onClick={() => handleSetDefault(defaultFolderId === contextMenu.folderId ? null : contextMenu.folderId)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] text-[#1c1c1e] dark:text-[#f2f2f7] hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c] transition-colors"
            >
              <svg className={`w-4 h-4 shrink-0 ${defaultFolderId === contextMenu.folderId ? 'text-primary-500' : 'text-[#8e8e93]'}`} fill={defaultFolderId === contextMenu.folderId ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {defaultFolderId === contextMenu.folderId ? 'Remove default' : 'Set as default'}
            </button>
            <button
              onClick={() => handleStartEdit(contextMenu.folderId, contextMenu.folderName)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] text-[#1c1c1e] dark:text-[#f2f2f7] hover:bg-[#f2f2f7] dark:hover:bg-[#3a3a3c] transition-colors"
            >
              <svg className="w-4 h-4 shrink-0 text-[#8e8e93]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Rename
            </button>
            <div className="border-t border-[#f2f2f7] dark:border-[#3a3a3c] mt-1 pt-1">
              <button
                onClick={() => handleDelete(contextMenu.folderId)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] text-[#ff3b30] hover:bg-[#ff3b30]/5 dark:hover:bg-[#ff3b30]/10 transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function FolderItem({
  folder, folders, depth, selectedId, editingId, editName, dragId, dropTarget, defaultFolderId,
  onSelect, onContextMenu, onStartEdit, onEditNameChange, onRename, onCancelEdit, onDelete,
  onDragStart, onDragOver, onDrop, onDragEnd, onSetDefault,
}: {
  folder: Folder; folders: Folder[]; depth: number; selectedId: string | null;
  editingId: string | null; editName: string; dragId: string | null; dropTarget: string | null;
  defaultFolderId: string | null;
  onSelect: (id: string) => void;
  onContextMenu: (e: React.MouseEvent, folderId: string, folderName: string) => void;
  onStartEdit: (id: string, name: string) => void;
  onEditNameChange: (name: string) => void; onRename: (id: string) => void;
  onCancelEdit: () => void; onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDrop: (e: React.DragEvent, id: string) => void;
  onDragEnd: () => void;
  onSetDefault: (id: string | null) => Promise<void>;
}) {
  const children = folders.filter((f) => f.parentId === folder.id).sort((a, b) => a.order - b.order);
  const isEditing = editingId === folder.id;
  const isDefault = defaultFolderId === folder.id;
  const isDragging = dragId === folder.id;
  const isDropTarget = dropTarget === folder.id;

  return (
    <div className="animate-fade-in">
      <div
        className={`group flex items-center justify-between px-2.5 h-9 rounded-xl text-[13px] cursor-pointer transition-all duration-200 active:scale-[0.98] ${
          isDragging ? 'opacity-40' : ''
        } ${isDropTarget ? 'border-t-2 border-[#219EBC]' : ''} ${
          selectedId === folder.id
            ? 'bg-[#219EBC] text-white font-semibold shadow-[0_4px_12px_rgba(33,158,188,0.28)]'
            : 'text-[#023047] dark:text-[#8ECAE6] hover:bg-[#8ECAE6]/20 dark:hover:bg-[#219EBC]/15'
        }`}
        style={{ paddingLeft: `${10 + depth * 16}px` }}
        onClick={() => onSelect(folder.id)}
        onContextMenu={(e) => onContextMenu(e, folder.id, folder.name)}
        draggable={!isEditing}
        onDragStart={(e) => onDragStart(e, folder.id)}
        onDragOver={(e) => onDragOver(e, folder.id)}
        onDrop={(e) => onDrop(e, folder.id)}
        onDragEnd={onDragEnd}
      >
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => onEditNameChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onRename(folder.id); if (e.key === 'Escape') onCancelEdit(); }}
            onClick={(e) => e.stopPropagation()}
            autoFocus
            className="flex-1 px-2 py-1 text-[13px] rounded-[6px] bg-[#f2f2f7] dark:bg-[#3a3a3c] text-[#1c1c1e] dark:text-[#f2f2f7] border-0 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          />
        ) : (
          <span className="flex items-center gap-2 flex-1 truncate">
            <svg className={`w-4 h-4 shrink-0 ${selectedId === folder.id ? 'text-white' : 'text-[#FFB703]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <span className="truncate">{folder.name}</span>
            {isDefault && (
              <svg className={`w-3.5 h-3.5 shrink-0 ${selectedId === folder.id ? 'text-[#FFB703]' : 'text-[#FB8500]'}`} fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            )}
          </span>
        )}
      </div>
      {children.map((child) => (
        <FolderItem
          key={child.id}
          folder={child}
          folders={folders}
          depth={depth + 1}
          selectedId={selectedId}
          editingId={editingId}
          editName={editName}
          dragId={dragId}
          dropTarget={dropTarget}
          defaultFolderId={defaultFolderId}
          onSelect={onSelect}
          onContextMenu={onContextMenu}
          onStartEdit={onStartEdit}
          onEditNameChange={onEditNameChange}
          onRename={onRename}
          onCancelEdit={onCancelEdit}
          onDelete={onDelete}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDrop={onDrop}
          onDragEnd={onDragEnd}
          onSetDefault={onSetDefault}
        />
      ))}
    </div>
  );
}