'use client';

import React, { useEffect, useCallback } from 'react';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { MousePointer2, StickyNote, Square, PenTool, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

const TOOLS = [
    { id: 'select' as const, icon: MousePointer2, label: 'Select', shortcut: 'V' },
    { id: 'note' as const, icon: StickyNote, label: 'Note', shortcut: 'N' },
    { id: 'shape' as const, icon: Square, label: 'Shape', shortcut: 'S' },
    { id: 'draw' as const, icon: PenTool, label: 'Draw', shortcut: 'D' },
    { id: 'todo' as const, icon: CheckSquare, label: 'Todo', shortcut: 'T' },
];

export function Toolbar() {
    const { selectedTool, setSelectedTool } = useSophiaStore();

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        // Ignore if user is typing in an input
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        
        const tool = TOOLS.find(t => t.shortcut.toLowerCase() === e.key.toLowerCase());
        if (tool) {
            e.preventDefault();
            setSelectedTool(tool.id);
        }
    }, [setSelectedTool]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    return (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/40 shadow-lg z-50 transition-all hover:scale-105">
            {TOOLS.map((tool) => (
                <button
                    key={tool.id}
                    onClick={() => setSelectedTool(tool.id)}
                    className={cn(
                        "p-3 rounded-xl transition-all duration-200 relative group/toolbar",
                        selectedTool === tool.id
                            ? "bg-stone-900 text-white shadow-md"
                            : "hover:bg-white/50 text-stone-600 hover:text-stone-900"
                    )}
                    title={`${tool.label} (${tool.shortcut})`}
                    aria-label={`${tool.label} tool, press ${tool.shortcut} to select`}
                    aria-pressed={selectedTool === tool.id}
                >
                    <tool.icon size={20} strokeWidth={selectedTool === tool.id ? 2.5 : 2} />
                    {/* Tooltip */}
                    <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] px-2 py-1 rounded-md opacity-0 group-hover/toolbar:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        {tool.label} <span className="text-stone-400">({tool.shortcut})</span>
                    </span>
                    {/* Keyboard shortcut badge */}
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-stone-200 dark:bg-stone-700 text-[8px] rounded-full flex items-center justify-center text-stone-600 dark:text-stone-300 font-bold opacity-0 group-hover/toolbar:opacity-100 transition-opacity">
                        {tool.shortcut}
                    </span>
                </button>
            ))}
        </div>
    );
}
