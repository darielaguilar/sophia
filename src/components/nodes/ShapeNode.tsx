import React, { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { cn } from '@/lib/utils';

export type ShapeNodeData = {
    shapeType: 'circle' | 'square' | 'rounded';
    label?: string;
    color?: string;
};

const ShapeNode = ({ data, selected }: NodeProps<any>) => {
    const shapeClass = {
        circle: 'rounded-full aspect-square flex items-center justify-center',
        square: 'rounded-none aspect-square flex items-center justify-center',
        rounded: 'rounded-xl aspect-square flex items-center justify-center'
    }[data.shapeType as string || 'rounded'] || 'rounded-xl';

    return (
        <div
            className={cn(
                "relative min-w-[100px] min-h-[100px] p-2 transition-all duration-200 flex items-center justify-center",
                "bg-white/40 backdrop-blur-sm border border-white/30",
                shapeClass,
                selected ? "ring-2 ring-blue-400 border-blue-400" : "hover:border-white/50"
            )}
            style={{ backgroundColor: data.color }}
        >
            <Handle type="target" position={Position.Top} className="!bg-blue-400/50 !w-2 !h-2 opacity-0 hover:opacity-100" />
            <Handle type="target" position={Position.Left} className="!bg-blue-400/50 !w-2 !h-2 opacity-0 hover:opacity-100" />

            <span className="text-xs font-medium text-stone-600 pointer-events-none select-none">
                {data.label}
            </span>

            <Handle type="source" position={Position.Bottom} className="!bg-blue-400/50 !w-2 !h-2 opacity-0 hover:opacity-100" />
            <Handle type="source" position={Position.Right} className="!bg-blue-400/50 !w-2 !h-2 opacity-0 hover:opacity-100" />
        </div>
    );
};

export default memo(ShapeNode);
