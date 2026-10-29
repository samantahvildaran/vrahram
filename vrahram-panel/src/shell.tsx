import { useState } from "react";
import type { ReactNode } from "react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative flex h-dvh max-w-full overflow-x-hidden bg-gray-50 dark:bg-[#0a0a0a]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 h-14 max-w-full shrink-0 border-b border-gray-200 bg-white/95 backdrop-blur-2xl dark:border-[#1e1e1e]/50 dark:bg-[#0f0f0f]/95">
          <div className="flex h-full max-w-full min-w-0 items-center px-4">
            <Header onMenuToggle={() => setSidebarOpen((value) => !value)} />
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-2 sm:p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
