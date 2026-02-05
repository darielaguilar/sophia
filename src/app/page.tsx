"use client";

import InfiniteCanvas from "@/components/canvas/InfiniteCanvas";
import TodoView from "@/components/todo/TodoView";
import { useSophiaStore } from "@/stores/useSophiaStore";
import { Sidebar } from "@/components/ui/Sidebar";
import { CollaborativeChat } from "@/components/chat/CollaborativeChat";
import { cn } from "@/lib/utils";

export default function Home() {
  const { sidebarView, isSidebarOpen } = useSophiaStore();

  return (
    <main className="w-full h-full relative overflow-hidden">
      <Sidebar />

      {sidebarView === 'canvas' ? (
        <InfiniteCanvas />
      ) : sidebarView === 'todos' ? (
        <TodoView />
      ) : (
        <InfiniteCanvas /> // Fallback or projects dashboard
      )}

      {/* Sophia Logo Overlay */}
      {sidebarView === 'canvas' && (
        <div className={cn(
          "absolute top-4 left-4 z-50 pointer-events-none transition-all duration-300",
          isSidebarOpen ? "translate-x-[240px]" : "translate-x-0"
        )}>
          <h1 className="text-xl font-bold bg-white/60 dark:bg-stone-900/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/40 dark:border-white/10 shadow-sm text-stone-800 dark:text-white pointer-events-auto select-none">
            Sophia
          </h1>
        </div>
      )}

      {/* Collaborative Chat */}
      <CollaborativeChat />
    </main>
  );
}
