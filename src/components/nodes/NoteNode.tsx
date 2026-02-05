import React, { memo, useCallback, useState } from 'react';
import { Handle, Position, type NodeProps, useReactFlow, NodeResizer } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { useSophiaStore } from '@/stores/useSophiaStore';
import TipTapEditor from '@/components/editor/TipTapEditor';
import { X, Palette } from 'lucide-react';
import DOMPurify from 'dompurify';

const NODE_COLORS = [
    '#ffffff', '#fef3c7', '#dbeafe', '#dcfce7', '#fce7f3', '#e0e7ff', '#f5f5f4'
];

export type NoteNodeData = {
    content: string;
    title?: string;
    color?: string;
    style?: React.CSSProperties;
};

const NoteNode = ({ id, data, selected }: NodeProps) => {
    const nodeData = data as NoteNodeData;
    const { setNodes } = useReactFlow();
    const { setDirty, isDarkMode } = useSophiaStore();
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [isEditingTitle, setIsEditingTitle] = useState(false);

    const nodeColor = nodeData.color || '#ffffff';
    const nodeTitle = DOMPurify.sanitize(nodeData.title || 'Note', { ALLOWED_TAGS: [] });

    const handleContentChange = useCallback((newContent: string) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === id) {
                return { ...n, data: { ...n.data, content: newContent } };
            }
            return n;
        }));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    const handleTitleChange = useCallback((newTitle: string) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === id) {
                return { ...n, data: { ...n.data, title: newTitle } };
            }
            return n;
        }));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    const handleColorChange = useCallback((newColor: string) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === id) {
                return { ...n, data: { ...n.data, color: newColor } };
            }
            return n;
        }));
        setDirty(true);
        setShowColorPicker(false);
    }, [id, setNodes, setDirty]);

    const handleDelete = useCallback(() => {
        setNodes((nds) => nds.filter((n) => n.id !== id));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    return (
        <>
            <NodeResizer
                minWidth={200}
                minHeight={150}
                isVisible={selected}
                lineClassName="!border-indigo-400"
                handleClassName="!w-2 !h-2 !bg-indigo-500 !border-none !rounded-sm"
            />
            <div
                className={cn(
                    "group relative w-full h-full min-w-[200px] min-h-[150px] flex flex-col rounded-xl transition-all duration-200",
                    "backdrop-blur-md border-[0.5px] border-slate-200/80 shadow-sm",
                    selected ? "ring-1 ring-indigo-500 border-indigo-400 shadow-md" : "hover:border-slate-300"
                )}
                style={isDarkMode ? { backgroundColor: 'rgba(0,0,0,0.5)' } : { backgroundColor: nodeColor }}
            >
                {/* Drag Handle Header */}
                <div className="drag-handle w-full h-8 bg-black/5 border-b border-black/5 rounded-t-xl cursor-move flex items-center justify-between px-3 shrink-0">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        {isEditingTitle ? (
                            <input
                                type="text"
                                value={nodeTitle}
                                onChange={(e) => handleTitleChange(e.target.value)}
                                onBlur={() => setIsEditingTitle(false)}
                                onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
                                onMouseDown={(e) => e.stopPropagation()}
                                className="text-[10px] uppercase font-bold text-slate-600 tracking-wider bg-transparent border-b border-slate-400 outline-none w-full"
                                autoFocus
                            />
                        ) : (
                            <span
                                className="text-[10px] uppercase font-bold text-slate-500 tracking-wider truncate cursor-text"
                                onClick={() => setIsEditingTitle(true)}
                            >
                                {nodeTitle}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1">
                        {/* Color Picker */}
                        <div className="relative">
                            <button
                                onClick={() => setShowColorPicker(!showColorPicker)}
                                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-black/10 text-slate-500 transition-all"
                                title="Change color"
                            >
                                <Palette size={12} />
                            </button>
                            {showColorPicker && (
                                <div className="absolute top-full right-0 mt-1 p-2 bg-white rounded-lg shadow-xl border border-slate-200 flex gap-1 z-50">
                                    {NODE_COLORS.map((color) => (
                                        <button
                                            key={color}
                                            onClick={() => handleColorChange(color)}
                                            className={cn(
                                                "w-5 h-5 rounded-full border-2 transition-all hover:scale-110",
                                                nodeColor === color ? "border-slate-800" : "border-slate-200"
                                            )}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={handleDelete}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-all"
                            title="Delete node"
                        >
                            <X size={12} />
                        </button>
                    </div>
                </div>

                {/* All 4 Handles */}
                <Handle type="target" position={Position.Top} id="top" className="!bg-indigo-400/50 !w-2.5 !h-2.5 !-top-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="target" position={Position.Left} id="left" className="!bg-indigo-400/50 !w-2.5 !h-2.5 !-left-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Bottom} id="bottom" className="!bg-indigo-400/50 !w-2.5 !h-2.5 !-bottom-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Right} id="right" className="!bg-indigo-400/50 !w-2.5 !h-2.5 !-right-1 opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex-1 p-3 overflow-auto">
                    <TipTapEditor
                        content={DOMPurify.sanitize(nodeData.content || '', {
                            ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'span', 'br'],
                            ALLOWED_ATTR: ['href', 'style', 'class']
                        })}
                        onChange={handleContentChange}
                    />
                </div>
            </div>
        </>
    );
};

export default memo(NoteNode);


