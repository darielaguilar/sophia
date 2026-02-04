'use client';

import { useSophiaStore } from '@/stores/useSophiaStore';
import { cn } from '@/lib/utils';
import { Circle, Square, RectangleHorizontal } from 'lucide-react';

const COLORS = [
    '#e0e7ff', // Indigo light
    '#fecaca', // Red light
    '#bbf7d0', // Green light
    '#bfdbfe', // Blue light
    '#fef08a', // Yellow light
    '#fbcfe8', // Pink light
    '#ddd6fe', // Violet light
    '#f5f5f4', // Stone light
];

const SHAPES: { type: 'circle' | 'square' | 'rounded'; icon: React.ReactNode; label: string }[] = [
    { type: 'circle', icon: <Circle size={16} />, label: 'Circle' },
    { type: 'square', icon: <Square size={16} />, label: 'Square' },
    { type: 'rounded', icon: <RectangleHorizontal size={16} />, label: 'Rounded' },
];

export function ShapeToolbar() {
    const { selectedTool, shapeType, setShapeType, shapeColor, setShapeColor } = useSophiaStore();

    if (selectedTool !== 'shape') return null;

    return (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 px-4 py-2.5 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-slate-200/50">
            {/* Shape Type Selector */}
            <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Shape</span>
                {SHAPES.map((shape) => (
                    <button
                        key={shape.type}
                        onClick={() => setShapeType(shape.type)}
                        className={cn(
                            "p-2 rounded-lg transition-all",
                            shapeType === shape.type
                                ? "bg-slate-800 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        )}
                        title={shape.label}
                    >
                        {shape.icon}
                    </button>
                ))}
            </div>

            <div className="w-px h-6 bg-slate-200" />

            {/* Color Picker */}
            <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Color</span>
                {COLORS.map((color) => (
                    <button
                        key={color}
                        onClick={() => setShapeColor(color)}
                        className={cn(
                            "w-6 h-6 rounded-full border-2 transition-all hover:scale-110",
                            shapeColor === color
                                ? "border-slate-800 ring-2 ring-offset-1 ring-slate-400"
                                : "border-slate-300"
                        )}
                        style={{ backgroundColor: color }}
                        title={color}
                    />
                ))}
            </div>
        </div>
    );
}
