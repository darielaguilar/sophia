"use client";

import React, { useCallback, useMemo, useEffect, useRef } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    useNodesState,
    useEdgesState,
    addEdge,
    type Connection,
    type Edge,
    type Node,
    BackgroundVariant,
    ReactFlowProvider,
    useReactFlow,
    type NodeChange,
    type EdgeChange
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { Toolbar } from '@/components/toolbar/Toolbar';
import { DrawingToolbar } from '@/components/toolbar/DrawingToolbar';
import { ShapeToolbar } from '@/components/toolbar/ShapeToolbar';
import { cn } from '@/lib/utils';
import { CollaborativeCursor } from './CollaborativeCursor';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';

import NoteNode from '@/components/nodes/NoteNode';
import ShapeNode from '@/components/nodes/ShapeNode';
import DrawingNode from '@/components/nodes/DrawingNode';
import TodoListNode from '@/components/nodes/TodoListNode';

const initialNodes: Node[] = [] as Node[];

function CanvasContent() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

    const {
        setDirty, selectedTool, setSelectedTool, shapeType, shapeColor, isDarkMode,
        currentProjectId, collaborators, setCollaborator
    } = useSophiaStore();

    useAutoSave();
    const { screenToFlowPosition } = useReactFlow();
    const { user } = useAuth();
    const supabase = createClient();
    const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

    const onNodesChangeWrapped = useCallback(
        (changes: NodeChange[]) => {
            onNodesChange(changes);
            if (changes.length > 0) setDirty(true);

            if (channelRef.current) {
                changes.forEach((change) => {
                    if (change.type === 'position') {
                        const posChange = change as NodeChange & { dragging?: boolean; position?: { x: number; y: number } };
                        if (posChange.dragging && posChange.position && 'id' in change) {
                            channelRef.current?.send({
                                type: 'broadcast',
                                event: 'node-update',
                                payload: {
                                    id: String((change as NodeChange & { id?: string }).id),
                                    position: posChange.position,
                                },
                            });
                        }
                    }
                });
            }
        },
        [onNodesChange, setDirty]
    );

    const onEdgesChangeWrapped = useCallback((changes: EdgeChange[]) => {
        onEdgesChange(changes);
        if (changes.length > 0) setDirty(true);
    }, [onEdgesChange, setDirty]);

    const nodeTypes = useMemo(() => ({
        note: NoteNode,
        shape: ShapeNode,
        drawing: DrawingNode,
        todolist: TodoListNode,
    }), []);

    const onConnect = useCallback(
        (params: Connection) => {
            setEdges((eds) => addEdge(params, eds));
            setDirty(true);
        },
        [setEdges, setDirty],
    );

    const onPaneClick = useCallback((event: React.MouseEvent) => {
        if (selectedTool === 'select') return;

        const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });

        const id = crypto.randomUUID();
        const newNode: Node = {
            id,
            position,
            data: {},
            type: 'note',
        };

        if (selectedTool === 'note') {
            newNode.type = 'note';
            newNode.data = { content: '' };
        } else if (selectedTool === 'shape') {
            newNode.type = 'shape';
            newNode.data = { shapeType: shapeType, color: shapeColor };
        } else if (selectedTool === 'draw') {
            newNode.type = 'drawing';
            newNode.data = { content: '[]' };
        } else if (selectedTool === 'todo') {
            newNode.type = 'todolist';
            newNode.data = { content: '[]' };
        } else {
            return;
        }
        
        // Type assertion to satisfy TypeScript
        const typedNode = newNode as Node;

        setNodes((nds) => [...nds, typedNode]);
        setDirty(true);
        setSelectedTool('select');
    }, [selectedTool, screenToFlowPosition, setNodes, setDirty, setSelectedTool, shapeType, shapeColor]);

    useEffect(() => {
        if (!currentProjectId || !user) return;

        const channel = supabase.channel(`project:${currentProjectId}`, {
            config: {
                broadcast: { self: false },
                presence: { key: user.id },
            },
        });

        channelRef.current = channel;

        const userColor = `hsl(${Math.abs(user.email?.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) ?? 0) % 360}, 70%, 50%)`;

        channel
            .on('broadcast', { event: 'cursor' }, ({ payload }) => {
                setCollaborator(payload.userId, {
                    x: payload.x,
                    y: payload.y,
                    email: payload.email,
                    color: payload.color,
                });
            })
            .on('broadcast', { event: 'node-update' }, ({ payload }) => {
                setNodes((nds) => nds.map((node) => {
                    if (node.id === payload.id) {
                        return { ...node, position: payload.position };
                    }
                    return node;
                }));
            })
            .subscribe();

        const handleMouseMove = (event: MouseEvent) => {
            if (!channelRef.current) return;
            const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
            channelRef.current.send({
                type: 'broadcast',
                event: 'cursor',
                payload: {
                    userId: user.id,
                    email: user.email,
                    color: userColor,
                    x: position.x,
                    y: position.y,
                },
            });
        };

        window.addEventListener('mousemove', handleMouseMove);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            supabase.removeChannel(channel);
            channelRef.current = null;
            Object.keys(collaborators).forEach(id => setCollaborator(id, null));
        };
    }, [currentProjectId, user, setCollaborator, collaborators, screenToFlowPosition, supabase, setNodes]);

    return (
        <>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChangeWrapped}
                onEdgesChange={onEdgesChangeWrapped}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
                className={cn(isDarkMode ? "bg-stone-950" : "bg-slate-50")}
                minZoom={0.1}
                maxZoom={4}
                onPaneClick={onPaneClick}
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={24}
                    size={1}
                    color={isDarkMode ? "#333333" : "#cbd5e1e0"}
                />
                <Controls className="!bg-white/80 !backdrop-blur-md !border-white/20 !shadow-sm !rounded-lg" />

                {/* Render Collaborative Cursors */}
                {Object.entries(collaborators).map(([id, data]) => (
                    <CollaborativeCursor
                        key={id}
                        x={data.x}
                        y={data.y}
                        email={data.email}
                        color={data.color}
                    />
                ))}

                {/* Empty State */}
                {nodes.length === 0 && currentProjectId && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="text-center p-8">
                            <div className="w-16 h-16 bg-stone-100 dark:bg-stone-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <span className="text-3xl">✨</span>
                            </div>
                            <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-300 mb-2">
                                Start Creating
                            </h3>
                            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-xs">
                                Select a tool from the toolbar below and click anywhere on the canvas to add your first note
                            </p>
                            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-stone-400">
                                <span className="px-2 py-1 bg-stone-100 dark:bg-stone-800 rounded">N</span>
                                <span>for Note</span>
                                <span className="mx-1">•</span>
                                <span className="px-2 py-1 bg-stone-100 dark:bg-stone-800 rounded">S</span>
                                <span>for Shape</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* No Project Selected State */}
                {!currentProjectId && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="text-center p-8">
                            <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <span className="text-3xl">📁</span>
                            </div>
                            <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-300 mb-2">
                                Select a Project
                            </h3>
                            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-xs">
                                Choose a project from the sidebar to start working, or create a new one
                            </p>
                        </div>
                    </div>
                )}
            </ReactFlow>
            <Toolbar />
            <DrawingToolbar />
            <ShapeToolbar />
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
