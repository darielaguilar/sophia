import React, { memo, useRef, useEffect, useState, useCallback } from 'react';
import { Handle, Position, type NodeProps, useReactFlow } from '@xyflow/react';
import { ReactSketchCanvas, type ReactSketchCanvasRef } from 'react-sketch-canvas';
import { cn } from '@/lib/utils';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { Pencil, Undo, Trash2 } from 'lucide-react';

const DrawingNode = ({ id, data, selected }: NodeProps<any>) => {
    const canvasRef = useRef<ReactSketchCanvasRef>(null);
    const { setNodes } = useReactFlow();
    const { setDirty } = useSophiaStore();
    const [isDrawing, setIsDrawing] = useState(false);

    // Load initial paths if available
    useEffect(() => {
        if (canvasRef.current && data.content && typeof data.content === 'string') {
            try {
                const paths = JSON.parse(data.content);
                canvasRef.current.loadPaths(paths);
            } catch (e) {
                console.error("Failed to load drawing paths", e);
            }
        }
    }, []);

    const handleStroke = useCallback(async () => {
        if (!canvasRef.current) return;

        const paths = await canvasRef.current.exportPaths();
        setNodes((nds) => nds.map((n) => {
            if (n.id === id) {
                return { ...n, data: { ...n.data, content: JSON.stringify(paths) } };
            }
            return n;
        }));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    return (
        <div
            className={cn(
                "relative min-w-[300px] min-h-[300px] rounded-xl transition-all duration-200 overflow-hidden",
                "bg-white/40 backdrop-blur-sm border border-white/40 shadow-sm",
                selected ? "ring-2 ring-blue-400 border-blue-400 shadow-md" : "hover:border-white/60"
            )}
        >
            {/* Header / Tools */}
            <div className="absolute top-2 left-2 z-20 flex gap-2 bg-white/80 backdrop-blur rounded-lg p-1 border border-black/5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1 hover:bg-stone-100 rounded" onClick={() => canvasRef.current?.undo()}>
                    <Undo size={14} className="text-stone-600" />
                </button>
                <button className="p-1 hover:bg-stone-100 rounded" onClick={() => canvasRef.current?.clearCanvas()}>
                    <Trash2 size={14} className="text-red-500" />
                </button>
                <div className="w-[1px] h-4 bg-stone-300 mx-1" />
                <span className="text-xs text-stone-500 font-mono flex items-center px-1">Drawing</span>
            </div>

            <div
                className="w-full h-full cursor-crosshair"
                onMouseDownCapture={(e) => e.stopPropagation()} // Prevent node drag when drawing
            >
                <ReactSketchCanvas
                    ref={canvasRef}
                    style={{ border: 'none', backgroundColor: 'transparent' }}
                    strokeWidth={4}
                    strokeColor="black"
                    onStroke={handleStroke}
                    preserveBackgroundImageAspectRatio="none"
                />
            </div>

            <Handle type="target" position={Position.Left} className="!bg-blue-400/50 opacity-0 group-hover:opacity-100" />
            <Handle type="source" position={Position.Right} className="!bg-blue-400/50 opacity-0 group-hover:opacity-100" />

            {/* Node resize handles would go here in a real app (using <NodeResizer /> from reactflow) */}
        </div>
    );
};

export default memo(DrawingNode);
