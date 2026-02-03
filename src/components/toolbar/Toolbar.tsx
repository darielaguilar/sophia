import React from 'react';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { MousePointer2, StickyNote, Square, PenTool, GitBranch } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Toolbar() {
    const { selectedTool, setSelectedTool } = useSophiaStore();

    const tools = [
        { id: 'select', icon: MousePointer2, label: 'Select' },
        { id: 'note', icon: StickyNote, label: 'Note' },
        { id: 'shape', icon: Square, label: 'Shape' },
        { id: 'draw', icon: PenTool, label: 'Draw' },
        // { id: 'connect', icon: GitBranch, label: 'Connect' }, // Connection is usually a mode or drag handle
    ] as const;

    return (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/40 shadow-lg z-50 transition-all hover:scale-105">
            {tools.map((tool) => (
                <button
                    key={tool.id}
                    onClick={() => setSelectedTool(tool.id)}
                    className={cn(
                        "p-3 rounded-xl transition-all duration-200 relative group",
                        selectedTool === tool.id
                            ? "bg-stone-900 text-white shadow-md"
                            : "hover:bg-white/50 text-stone-600 hover:text-stone-900"
                    )}
                    title={tool.label}
                >
                    <tool.icon size={20} strokeWidth={selectedTool === tool.id ? 2.5 : 2} />
                    {selectedTool === tool.id && (
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            {tool.label}
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
}
