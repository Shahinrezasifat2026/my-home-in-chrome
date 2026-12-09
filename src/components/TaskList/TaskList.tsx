import React, { useState, useMemo, useCallback } from 'react';
import { useBookmarks } from '../../context/BookmarkContext';
import { Task } from '../../types';
import { Plus, Search, ArrowUpDown, Calendar, Check, Pencil, Trash2, X, CheckSquare } from 'lucide-react';

function getDeadlineInfo(createdAt: number, deadlineDays: number) {
  const deadline = createdAt + deadlineDays * 86400000;
  const now = Date.now();
  const diff = deadline - now;
  const daysLeft = Math.ceil(diff / 86400000);
  if (daysLeft < -1) return { label: `Overdue by ${Math.abs(daysLeft)}d`, overdue: true, urgent: true };
  if (daysLeft === -1) return { label: 'Overdue by 1d', overdue: true, urgent: true };
  if (daysLeft === 0) return { label: 'Due today', overdue: true, urgent: true };
  if (daysLeft === 1) return { label: '1 day left', overdue: false, urgent: true };
  if (daysLeft <= 3) return { label: `${daysLeft} days left`, overdue: false, urgent: true };
  return { label: `${daysLeft} days left`, overdue: false, urgent: false };
}

function getProgressColor(progress: number): string {
  if (progress >= 100) return '#15803d';
  return '#093C5D';
}

function getPriorityConfig(priority: 'low' | 'medium' | 'high') {
  switch (priority) {
    case 'high': return { color: '#b91c1c', label: 'High' };
    case 'medium': return { color: '#52525b', label: 'Medium' };
    case 'low': return { color: '#71717a', label: 'Low' };
  }
}

type SortOption = 'newest' | 'oldest' | 'deadline' | 'progress' | 'priority' | 'title';

export function TaskList() {
  const { tasks, addTask, updateTask, deleteTask } = useBookmarks();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDeadline, setNewDeadline] = useState('7');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showSortMenu, setShowSortMenu] = useState(false);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const avgProgress = total > 0 ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / total) : 0;
    const overdue = tasks.filter((t) => {
      const deadline = t.createdAt + t.deadlineDays * 86400000;
      return !t.completed && Date.now() > deadline;
    }).length;
    const dueToday = tasks.filter((t) => {
      const deadline = t.createdAt + t.deadlineDays * 86400000;
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
      return !t.completed && deadline >= startOfDay && deadline < startOfDay + 86400000;
    }).length;
    return { total, completed, active, avgProgress, overdue, dueToday };
  }, [tasks]);

  const filtered = useMemo(() => {
    let result = [...tasks];

    if (filter === 'active') result = result.filter((t) => !t.completed);
    if (filter === 'completed') result = result.filter((t) => t.completed);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }

    const priorityOrder = { high: 3, medium: 2, low: 1 };
    switch (sortBy) {
      case 'newest': result.sort((a, b) => b.createdAt - a.createdAt); break;
      case 'oldest': result.sort((a, b) => a.createdAt - b.createdAt); break;
      case 'deadline': result.sort((a, b) => (a.createdAt + a.deadlineDays * 86400000) - (b.createdAt + b.deadlineDays * 86400000)); break;
      case 'progress': result.sort((a, b) => b.progress - a.progress); break;
      case 'priority': result.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]); break;
      case 'title': result.sort((a, b) => a.title.localeCompare(b.title)); break;
    }

    result.sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1));
    return result;
  }, [tasks, filter, sortBy, searchQuery]);

  const handleAdd = useCallback(async () => {
    if (!newTitle.trim()) return;
    await addTask({
      title: newTitle.trim(),
      completed: false,
      progress: 0,
      deadlineDays: parseInt(newDeadline) || 7,
      priority: newPriority,
      order: tasks.length,
    });
    setNewTitle('');
    setNewDeadline('7');
    setNewPriority('medium');
    setShowAddForm(false);
  }, [newTitle, newDeadline, newPriority, tasks.length, addTask]);

  const handleToggleComplete = useCallback(async (task: Task) => {
    const newCompleted = !task.completed;
    await updateTask(task.id, { completed: newCompleted, progress: newCompleted ? 100 : task.progress });
  }, [updateTask]);

  const handleProgressChange = useCallback(async (task: Task, progress: number) => {
    const newProgress = Math.max(0, Math.min(100, progress));
    await updateTask(task.id, { progress: newProgress, completed: newProgress >= 100 });
  }, [updateTask]);

  const handlePriorityToggle = useCallback(async (task: Task) => {
    const order: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];
    const next = order[(order.indexOf(task.priority) + 1) % 3];
    await updateTask(task.id, { priority: next });
  }, [updateTask]);

  const handleDeleteConfirm = useCallback(async () => {
    if (showDeleteConfirm) {
      await deleteTask(showDeleteConfirm);
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm, deleteTask]);

  const progressWidth = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;

  return (
    <div className="flex-1 flex flex-col p-6 max-w-4xl w-full mx-auto animate-fade-in overflow-y-auto pb-24">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18181b] dark:text-[#f4f4f5] tracking-[-0.01em]">Tasks</h2>
          <p className="text-[12px] font-mono text-[#71717a] mt-0.5 tabular-nums">
            {stats.active} active · {stats.completed} done
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="ios-btn-primary px-3 h-9 gap-2"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          New task
        </button>
      </div>

      {/* Summary Row (asymmetric 2-column archival layout) */}
      {stats.total > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="sm:col-span-2 ios-card p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#71717a]">Completion</span>
              <span className="text-[12px] font-mono font-medium text-[#18181b] dark:text-[#f4f4f5] tabular-nums">
                {stats.completed} of {stats.total} · {stats.avgProgress}%
              </span>
            </div>
            <div className="h-2 bg-[#f0f0ed] dark:bg-[#1f2228] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#093C5D] dark:bg-[#f4f4f5] transition-[width] duration-300 ease-out"
                style={{ width: `${progressWidth}%` }}
              />
            </div>
          </div>

          <div className="ios-card p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-[12px] font-medium text-[#71717a]">Active</p>
              <p className="text-[20px] font-semibold text-[#18181b] dark:text-[#f4f4f5] tabular-nums mt-0.5">{stats.active}</p>
            </div>
            <div className="text-right">
              <p className="text-[12px] font-medium text-[#71717a]">Overdue</p>
              <p className={`text-[20px] font-semibold tabular-nums mt-0.5 ${stats.overdue > 0 ? 'text-[#b91c1c] dark:text-[#f87171]' : 'text-[#71717a]'}`}>
                {stats.overdue}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717a]" strokeWidth={1.5} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks"
            className="ios-input pl-9 pr-8 h-9"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5]">
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Tabs */}
          <div className="flex items-center bg-[#f0f0ed] dark:bg-[#181a1e] rounded-lg p-1 border border-zinc-900/[0.08] dark:border-zinc-100/[0.08]">
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 h-7 rounded-md text-[12px] font-medium transition-colors duration-150 capitalize ${
                  filter === f
                    ? 'bg-white dark:bg-[#23262d] text-[#18181b] dark:text-[#f4f4f5] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                    : 'text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="flex items-center gap-2 px-3 h-9 bg-white dark:bg-[#181a1e] rounded-lg border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] text-[12px] font-medium text-[#52525b] dark:text-[#a1a1aa] hover:text-[#18181b] dark:hover:text-[#f4f4f5] transition-colors"
            >
              <ArrowUpDown className="w-4 h-4" strokeWidth={1.5} />
              Sort
            </button>
            {showSortMenu && (
              <div className="absolute right-0 top-full mt-2 bg-white dark:bg-[#181a1e] rounded-xl shadow-[0_8px_24px_rgba(24,24,27,0.1)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] py-1 z-50 min-w-[144px] animate-fade-in">
                {[
                  { value: 'newest', label: 'Newest first' },
                  { value: 'oldest', label: 'Oldest first' },
                  { value: 'deadline', label: 'Deadline' },
                  { value: 'priority', label: 'Priority' },
                  { value: 'progress', label: 'Progress' },
                  { value: 'title', label: 'Title A-Z' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { setSortBy(opt.value as SortOption); setShowSortMenu(false); }}
                    className={`w-full text-left px-3 h-8 text-[12px] transition-colors ${
                      sortBy === opt.value
                        ? 'font-medium text-[#18181b] dark:text-[#f4f4f5] bg-[#f0f0ed] dark:bg-[#1f2228]'
                        : 'text-[#71717a] hover:bg-[#f0f0ed]/60 dark:hover:bg-[#1f2228]/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="mb-4 ios-card p-4 animate-fade-in space-y-3">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setShowAddForm(false); }}
            placeholder="Task title"
            className="ios-input h-10 text-[13px]"
            autoFocus
          />
          <div className="flex flex-wrap items-center gap-3">
            {/* Deadline */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#71717a]" strokeWidth={1.5} />
              <input
                type="number"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                min="1" max="365"
                className="w-16 h-8 text-[12px] font-mono bg-[#f0f0ed] dark:bg-[#1f2228] text-[#18181b] dark:text-[#f4f4f5] rounded-lg px-2 border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] focus:outline-none text-center tabular-nums"
              />
              <span className="text-[12px] text-[#71717a]">days</span>
            </div>

            {/* Priority */}
            <div className="flex items-center gap-1">
              {(['low', 'medium', 'high'] as const).map((p) => {
                const pc = getPriorityConfig(p);
                return (
                  <button
                    key={p}
                    onClick={() => setNewPriority(p)}
                    className={`px-3 h-8 rounded-lg text-[12px] font-medium transition-colors ${
                      newPriority === p
                        ? 'bg-[#093C5D] text-white dark:bg-[#f4f4f5] dark:text-[#111214]'
                        : 'bg-[#f0f0ed] dark:bg-[#1f2228] text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5]'
                    }`}
                  >
                    {pc.label}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 ml-auto">
              <button
                onClick={() => { setShowAddForm(false); setNewTitle(''); setNewDeadline('7'); setNewPriority('medium'); }}
                className="px-3 h-8 text-[12px] font-medium text-[#52525b] dark:text-[#a1a1aa] bg-[#f0f0ed] dark:bg-[#1f2228] rounded-lg hover:text-[#18181b] dark:hover:text-[#f4f4f5] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!newTitle.trim()}
                className="ios-btn-primary px-4 h-8 text-[12px] disabled:opacity-40"
              >
                Add task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center ios-card border-dashed">
          <CheckSquare className="w-6 h-6 text-[#71717a] mb-3" strokeWidth={1.5} />
          <p className="text-[14px] font-medium text-[#18181b] dark:text-[#f4f4f5]">
            {searchQuery ? 'No matching tasks' : filter === 'completed' ? 'No completed tasks' : filter === 'active' ? 'All tasks done' : 'No tasks yet'}
          </p>
          <p className="text-[12px] text-[#71717a] mt-1 max-w-[240px]">
            {searchQuery ? 'Try another search term' : 'Select New task to create one'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
            const dl = getDeadlineInfo(task.createdAt, task.deadlineDays);
            const pColor = getProgressColor(task.progress);
            const pc = getPriorityConfig(task.priority);
            return (
              <div
                key={task.id}
                className={`group ios-card transition-colors duration-150 hover:border-zinc-900/[0.14] dark:hover:border-zinc-100/[0.14] ${task.completed ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start gap-3 p-4">
                  {/* Checkbox */}
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-150 ${
                      task.completed
                        ? 'border-[#093C5D] bg-[#093C5D] dark:border-[#f4f4f5] dark:bg-[#f4f4f5] text-white dark:text-[#111214]'
                        : 'border-zinc-900/20 dark:border-zinc-100/25 hover:border-[#093C5D] dark:hover:border-[#f4f4f5]'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {editingId === task.id ? (
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { if (editTitle.trim()) updateTask(task.id, { title: editTitle.trim() }); setEditingId(null); } if (e.key === 'Escape') setEditingId(null); }}
                          onBlur={() => { if (editTitle.trim()) updateTask(task.id, { title: editTitle.trim() }); setEditingId(null); }}
                          className="flex-1 text-[14px] font-medium bg-transparent border-b border-[#093C5D] dark:border-[#f4f4f5] pb-0.5 focus:outline-none text-[#18181b] dark:text-[#f4f4f5]"
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`text-[14px] font-medium cursor-pointer ${task.completed ? 'line-through text-[#71717a]' : 'text-[#18181b] dark:text-[#f4f4f5]'}`}
                          onDoubleClick={() => { setEditingId(task.id); setEditTitle(task.title); }}
                        >
                          {task.title}
                        </span>
                      )}
                      <button
                        onClick={() => handlePriorityToggle(task)}
                        className="px-2 py-0.5 rounded text-[11px] font-medium shrink-0 bg-[#f0f0ed] dark:bg-[#1f2228] transition-colors"
                        style={{ color: pc.color }}
                        title="Change priority"
                      >
                        {pc.label}
                      </button>
                    </div>

                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className={`inline-flex items-center gap-1.5 text-[12px] ${dl.overdue ? 'text-[#b91c1c] dark:text-[#f87171]' : 'text-[#71717a]'}`}>
                        <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {dl.label}
                      </span>
                      <span className="text-[12px] font-mono text-[#71717a] tabular-nums">
                        {task.progress}%
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-[#f0f0ed] dark:bg-[#1f2228] rounded-full overflow-hidden cursor-pointer"
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const pct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                          handleProgressChange(task, Math.max(0, Math.min(100, pct)));
                        }}
                      >
                        <div
                          className="h-full rounded-full transition-[width] duration-200 ease-out"
                          style={{ width: `${task.progress}%`, backgroundColor: pColor }}
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        {[0, 25, 50, 75, 100].map((p) => (
                          <button
                            key={p}
                            onClick={() => handleProgressChange(task, p)}
                            className={`px-1.5 h-6 rounded text-[11px] font-mono tabular-nums transition-colors ${
                              task.progress === p
                                ? 'bg-[#093C5D] text-white dark:bg-[#f4f4f5] dark:text-[#111214]'
                                : 'bg-[#f0f0ed] dark:bg-[#1f2228] text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5]'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <button
                      onClick={() => { setEditingId(task.id); setEditTitle(task.title); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717a] hover:text-[#18181b] dark:hover:text-[#f4f4f5] hover:bg-[#f0f0ed] dark:hover:bg-[#1f2228] transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(task.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717a] hover:text-[#b91c1c] dark:hover:text-[#f87171] hover:bg-red-500/[0.06] transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-6 z-[200] animate-fade-in" onClick={() => setShowDeleteConfirm(null)}>
          <div className="modern-modal w-full max-w-[320px] overflow-hidden animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center">
              <h3 className="text-[16px] font-semibold text-[#18181b] dark:text-[#f4f4f5] mb-1">Delete task</h3>
              <p className="text-[13px] text-[#71717a]">This action cannot be undone</p>
            </div>
            <div className="flex border-t border-zinc-900/[0.08] dark:border-zinc-100/[0.08]">
              <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 h-11 text-[13px] font-medium text-[#71717a] hover:bg-[#f0f0ed] dark:hover:bg-[#1f2228] transition-colors">
                Cancel
              </button>
              <button onClick={handleDeleteConfirm} className="flex-1 h-11 text-[13px] font-medium text-[#b91c1c] dark:text-[#f87171] border-l border-zinc-900/[0.08] dark:border-zinc-100/[0.08] hover:bg-red-500/[0.06] transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
