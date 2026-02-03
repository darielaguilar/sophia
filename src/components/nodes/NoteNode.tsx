import React, { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps, useReactFlow } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { useSophiaStore } from '@/stores/useSophiaStore';

export type NoteNodeData = {
    content: string;
    onChange?: (val: string) => void;
    style?: React.CSSProperties;
};

const NoteNode = ({ data, selected }: NodeProps<any>) => {
    return (
        <div
            className={cn(
                "relative min-w-[200px] min-h-[150px] p-4 rounded-xl transition-all duration-200",
                "bg-white/60 backdrop-blur-md border border-white/40 shadow-sm",
                selected ? "ring-2 ring-blue-400 border-blue-400 shadow-md" : "hover:border-white/60"
            )}
        >
            <div className="drag-handle absolute top-0 left-0 w-full h-6 cursor-move mb-2" />

            {/* Target Handles */}
            <Handle type="target" position={Position.Top} className="!bg-blue-400/50 !w-3 !h-3 !-top-1.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Handle type="target" position={Position.Left} className="!bg-blue-400/50 !w-3 !h-3 !-left-1.5 opacity-0 group-hover:opacity-100 transition-opacity" />

            <textarea
                className="w-full h-full bg-transparent resize-none outline-none font-sans text-stone-800 text-sm leading-relaxed placeholder:text-stone-400"
                placeholder="Write a thought..."
                defaultValue={data.content as string}
                onBlur={(e) => data.onChange?.(e.target.value)}
                onChange={(e) => data.onChange?.(e.target.value)} // You might want access to live updates too
            />

            {/* Source Handles */}
            <Handle type="source" position={Position.Bottom} className="!bg-blue-400/50 !w-3 !h-3 !-bottom-1.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Handle type="source" position={Position.Right} className="!bg-blue-400/50 !w-3 !h-3 !-right-1.5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    );
};

export default memo(NoteNode);
