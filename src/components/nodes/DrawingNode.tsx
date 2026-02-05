import React, { memo, useRef, useCallback, useState } from 'react';
import { Handle, Position, type NodeProps, useReactFlow, NodeResizer } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { Undo, Trash2, X, Move } from 'lucide-react';

interface Point {
    x: number;
    y: number;
}

interface Stroke {
    points: Point[];
    color: string;
    width: number;
}

const DrawingNode = ({ id, data, selected }: NodeProps) => {
    const nodeData = data as { content?: string };
    const svgRef = useRef<SVGSVGElement>(null);
    const { setNodes } = useReactFlow();
    const { setDirty, strokeColor, strokeWidth } = useSophiaStore();

    const [strokes, setStrokes] = useState<Stroke[]>(() => {
        try {
            return nodeData.content ? JSON.parse(nodeData.content) : [];
        } catch {
            return [];
        }
    });
    const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
    const [isDrawing, setIsDrawing] = useState(false);

    const saveStrokes = useCallback((newStrokes: Stroke[]) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === id) {
                return { ...n, data: { ...n.data, content: JSON.stringify(newStrokes) } };
            }
            return n;
        }));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    const getRelativeCoords = (e: React.PointerEvent): Point => {
        const rect = svgRef.current?.getBoundingClientRect();
        if (!rect) return { x: 0, y: 0 };
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        e.stopPropagation();
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsDrawing(true);
        setCurrentStroke([getRelativeCoords(e)]);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDrawing) return;
        e.stopPropagation();
        e.preventDefault();
        setCurrentStroke((prev) => [...prev, getRelativeCoords(e)]);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (!isDrawing) return;
        e.stopPropagation();
        e.preventDefault();
        e.currentTarget.releasePointerCapture(e.pointerId);
        setIsDrawing(false);

        if (currentStroke.length > 1) {
            const newStroke: Stroke = {
                points: currentStroke,
                color: strokeColor,
                width: strokeWidth,
            };
            const newStrokes = [...strokes, newStroke];
            setStrokes(newStrokes);
            saveStrokes(newStrokes);
        }
        setCurrentStroke([]);
    };

    const handleUndo = () => {
        const newStrokes = strokes.slice(0, -1);
        setStrokes(newStrokes);
        saveStrokes(newStrokes);
    };

    const handleClear = () => {
        setStrokes([]);
        saveStrokes([]);
    };

    const handleDelete = useCallback(() => {
        setNodes((nds) => nds.filter((n) => n.id !== id));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    const pointsToPath = (points: Point[]): string => {
        if (points.length < 2) return '';
        return points.reduce((acc, point, i) => {
            if (i === 0) return `M ${point.x} ${point.y}`;
            return `${acc} L ${point.x} ${point.y}`;
        }, '');
    };

    return (
        <>
            <NodeResizer
                minWidth={200}
                minHeight={200}
                isVisible={selected}
                lineClassName="!border-blue-400"
                handleClassName="!w-2 !h-2 !bg-blue-500 !border-none !rounded-sm"
            />
            <div
                className={cn(
                    "group relative w-full h-full min-w-[200px] min-h-[200px] flex flex-col rounded-xl transition-all duration-200 overflow-hidden",
                    "bg-white border-[0.5px] border-slate-200/50 shadow-sm",
                    selected ? "ring-1 ring-blue-400 border-blue-400 shadow-md" : "hover:border-slate-300"
                )}
            >
                {/* Drag Handle Header - ONLY this drags the node */}
                <div className="drag-handle w-full h-8 bg-slate-50 border-b border-slate-100 rounded-t-xl cursor-move flex items-center justify-between px-2 shrink-0">
                    <div className="flex items-center gap-1.5">
                        <Move size={10} className="text-slate-400" />
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Draw</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            className="p-1 hover:bg-slate-200 rounded text-slate-500"
                            onClick={handleUndo}
                            title="Undo"
                        >
                            <Undo size={10} />
                        </button>
                        <button
                            className="p-1 hover:bg-red-100 rounded text-red-400"
                            onClick={handleClear}
                            title="Clear"
                        >
                            <Trash2 size={10} />
                        </button>
                        <button
                            onClick={handleDelete}
                            className="p-1 hover:bg-red-100 rounded text-slate-400 hover:text-red-500"
                            title="Delete node"
                        >
                            <X size={10} />
                        </button>
                    </div>
                </div>

                {/* All 4 Handles */}
                <Handle type="target" position={Position.Top} id="top" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-top-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="target" position={Position.Left} id="left" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-left-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Bottom} id="bottom" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-bottom-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Right} id="right" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-right-1 opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* SVG Drawing Canvas - Takes remaining space */}
                <svg
                    ref={svgRef}
                    className="flex-1 w-full cursor-crosshair bg-white"
                    style={{ touchAction: 'none' }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                >
                    {/* Completed strokes */}
                    {strokes.map((stroke, i) => (
                        <path
                            key={i}
                            d={pointsToPath(stroke.points)}
                            stroke={stroke.color}
                            strokeWidth={stroke.width}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    ))}
                    {/* Current stroke being drawn */}
                    {currentStroke.length > 1 && (
                        <path
                            d={pointsToPath(currentStroke)}
                            stroke={strokeColor}
                            strokeWidth={strokeWidth}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    )}
                </svg>
            </div>
        </>
    );
};

export default memo(DrawingNode);



