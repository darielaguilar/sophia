'use client';

import { useSophiaStore } from '@/stores/useSophiaStore';
import { cn } from '@/lib/utils';

const COLORS = [
    '#000000', // Black
    '#6366f1', // Indigo
    '#ef4444', // Red
    '#22c55e', // Green
    '#3b82f6', // Blue
    '#f59e0b', // Amber
    '#ec4899', // Pink
    '#8b5cf6', // Violet
];

const WIDTHS = [2, 4, 6, 8, 12];

export function DrawingToolbar() {
    const { selectedTool, strokeColor, setStrokeColor, strokeWidth, setStrokeWidth } = useSophiaStore();

    if (selectedTool !== 'draw') return null;

    return (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 px-4 py-2.5 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-slate-200/50">
            {/* Color Picker */}
            <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Color</span>
                {COLORS.map((color) => (
                    <button
                        key={color}
                        onClick={() => setStrokeColor(color)}
                        className={cn(
                            "w-6 h-6 rounded-full border-2 transition-all hover:scale-110",
                            strokeColor === color
                                ? "border-slate-800 ring-2 ring-offset-1 ring-slate-400"
                                : "border-transparent"
                        )}
                        style={{ backgroundColor: color }}
                        title={color}
                    />
                ))}
            </div>

            <div className="w-px h-6 bg-slate-200" />

            {/* Stroke Width */}
            <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Size</span>
                {WIDTHS.map((w) => (
                    <button
                        key={w}
                        onClick={() => setStrokeWidth(w)}
                        className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                            strokeWidth === w
                                ? "bg-slate-800 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        )}
                        title={`${w}px`}
                    >
                        <div
                            className="rounded-full bg-current"
                            style={{ width: w + 2, height: w + 2 }}
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}
