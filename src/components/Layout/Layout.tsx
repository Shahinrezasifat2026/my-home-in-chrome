import React, { ReactNode, useState } from 'react';

interface Props {
  sidebar?: ReactNode;
  children: ReactNode;
}

export function Layout({ sidebar, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen relative">
      {/* Mobile sidebar overlay */}
      {sidebar && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      {sidebar && (
        <>
          {/* Mobile hamburger button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="fixed top-4 left-4 z-40 lg:hidden w-8 h-8 rounded-lg bg-white dark:bg-[#181a1e] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] flex items-center justify-center transition-colors"
          >
            <svg className="w-4 h-4 text-[#18181b] dark:text-[#f4f4f5]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              {sidebarOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Sidebar drawer */}
          <aside className={`
            fixed lg:relative inset-y-0 left-0 z-30
            w-60 shrink-0
            bg-white/90 dark:bg-[#023047]/95 backdrop-blur-2xl border-r border-[#8ECAE6]/40 dark:border-[#219EBC]/30
            overflow-y-auto transition-transform duration-300 ease-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            {sidebar}
          </aside>
        </>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {children}
      </main>
    </div>
  );
}