"use client";

import React, { useCallback, useMemo, useEffect } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    addEdge,
    type Connection,
    type Edge,
    BackgroundVariant,
    ReactFlowProvider,
    useReactFlow
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { Toolbar } from '@/components/toolbar/Toolbar';

import NoteNode from '@/components/nodes/NoteNode';
import ShapeNode from '@/components/nodes/ShapeNode';
import DrawingNode from '@/components/nodes/DrawingNode';

const initialNodes: any[] = []; // Start empty, load from DB

function CanvasContent() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
    const { setDirty, selectedTool, setSelectedTool } = useSophiaStore();
    const { hasLoaded } = useAutoSave();
    const { screenToFlowPosition } = useReactFlow();

    const nodeTypes = useMemo(() => ({
        note: NoteNode,
        shape: ShapeNode,
        drawing: DrawingNode,
    }), []);

    const onConnect = useCallback(
        (params: Connection) => {
            setEdges((eds) => addEdge(params, eds));
            setDirty(true);
        },
        [setEdges, setDirty],
    );

    const onNodesChangeWrapped = useCallback((changes: any) => {
        onNodesChange(changes);
        if (changes.length > 0) setDirty(true);
    }, [onNodesChange, setDirty]);

    const onEdgesChangeWrapped = useCallback((changes: any) => {
        onEdgesChange(changes);
        if (changes.length > 0) setDirty(true);
    }, [onEdgesChange, setDirty]);

    const onPaneClick = useCallback((event: React.MouseEvent) => {
        if (selectedTool === 'select') return;

        const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });

        const id = crypto.randomUUID();
        let newNode: any = {
            id,
            position,
            data: {},
        };

        if (selectedTool === 'note') {
            newNode.type = 'note';
            newNode.data = { content: '' };
        } else if (selectedTool === 'shape') {
            newNode.type = 'shape';
            newNode.data = { shapeType: 'rounded', color: '#e0e7ff' };
        } else if (selectedTool === 'draw') {
            newNode.type = 'drawing';
            newNode.data = { content: '[]' }; // Empty paths
        } else {
            return;
        }

        setNodes((nds) => nds.concat(newNode));
        setDirty(true);
        setSelectedTool('select'); // Reset after creation (optional)
    }, [selectedTool, screenToFlowPosition, setNodes, setDirty, setSelectedTool]);

    if (!hasLoaded) {
        // Optional loading state
    }

    return (
        <>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChangeWrapped}
                onEdgesChange={onEdgesChangeWrapped}
                onConnect={onConnect}
                nodeTypes={nodeTypes as any}
                fitView
                className="bg-stone-50"
                minZoom={0.1}
                maxZoom={4}
                onPaneClick={onPaneClick}
            >
                <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#e5e5e5" />
                <Controls className="!bg-white/80 !backdrop-blur-md !border-white/20 !shadow-sm !rounded-lg" />
            </ReactFlow>
            <Toolbar />
        </>
    );
}

export default function InfiniteCanvas() {
    return (
        <div className="w-full h-full bg-stone-50">
            <ReactFlowProvider>
                <CanvasContent />
            </ReactFlowProvider>
        </div>
    );
}
