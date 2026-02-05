import React, { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps, useReactFlow } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { X } from 'lucide-react';
import { NodeResizer } from '@xyflow/react';

export type ShapeNodeData = {
    shapeType: 'circle' | 'square' | 'rounded';
    label?: string;
    color?: string;
};

const ShapeNode = ({ id, data, selected }: NodeProps) => {
    const nodeData = data as ShapeNodeData;
    const { setNodes } = useReactFlow();
    const { setDirty } = useSophiaStore();

    const shapeClass = {
        circle: 'rounded-full aspect-square flex items-center justify-center',
        square: 'rounded-none aspect-square flex items-center justify-center',
        rounded: 'rounded-xl aspect-square flex items-center justify-center'
    }[nodeData.shapeType || 'rounded'] || 'rounded-xl';

    const handleDelete = useCallback(() => {
        setNodes((nds) => nds.filter((n) => n.id !== id));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    return (
        <>
            <NodeResizer
                minWidth={50}
                minHeight={50}
                isVisible={selected}
                lineClassName="!border-blue-400"
                handleClassName="!w-2 !h-2 !bg-blue-500 !border-none !rounded-sm"
            />
            <div
                className={cn(
                    "group relative min-w-[50px] min-h-[50px] p-2 transition-all duration-200 flex items-center justify-center",
                    "bg-white/40 backdrop-blur-sm border-[0.5px] border-slate-200/50",
                    shapeClass,
                    selected ? "ring-1 ring-blue-400 border-blue-400 shadow-md" : "hover:border-slate-300"
                )}
                style={{ backgroundColor: nodeData.color as string | undefined }}
            >
                {/* Delete Button */}
                <button
                    onClick={handleDelete}
                    className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 p-1 rounded-full bg-white shadow-sm border border-slate-200 hover:bg-red-100 text-slate-400 hover:text-red-500 transition-all z-10"
                    title="Delete node"
                >
                    <X size={10} />
                </button>

                <Handle type="target" position={Position.Top} id="top" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-top-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="target" position={Position.Left} id="left" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-left-1 opacity-0 group-hover:opacity-100 transition-opacity" />

                <span className="text-xs font-medium text-stone-600 pointer-events-none select-none px-2 text-center break-words">
                    {nodeData.label as string}
                </span>

                <Handle type="source" position={Position.Bottom} id="bottom" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-bottom-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Right} id="right" className="!bg-blue-400/50 !w-2.5 !h-2.5 !-right-1 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
        </>
    );
};

export default memo(ShapeNode);

