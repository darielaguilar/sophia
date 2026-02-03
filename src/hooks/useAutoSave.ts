import { useEffect, useRef, useState } from 'react';
import { useReactFlow, type Node, type Edge } from '@xyflow/react';
import { db, type Idea, type Connection as DbConnection } from '@/lib/db';

export function useAutoSave() {
    const { getNodes, getEdges, setNodes, setEdges } = useReactFlow();
    const [hasLoaded, setHasLoaded] = useState(false);
    const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // 1. Load data on mount
    useEffect(() => {
        async function load() {
            try {
                const ideas = await db.ideas.toArray();
                const connections = await db.connections.toArray();

                if (ideas.length > 0) {
                    const loadedNodes: Node[] = ideas.map((idea) => ({
                        id: idea.id,
                        type: idea.type,
                        position: idea.position,
                        data: {
                            content: idea.content,
                            // We'll need a way to pass 'onChange' back to these nodes if they are recreated
                            // But for now, just data.
                            ...idea.style
                        },
                        width: idea.dimensions?.width,
                        height: idea.dimensions?.height,
                    }));
                    setNodes(loadedNodes);
                }

                if (connections.length > 0) {
                    const loadedEdges: Edge[] = connections.map((conn) => ({
                        id: conn.id,
                        source: conn.source,
                        target: conn.target,
                        label: conn.label,
                    }));
                    setEdges(loadedEdges);
                }
            } catch (error) {
                console.error("Failed to load data:", error);
            } finally {
                setHasLoaded(true);
            }
        }
        load();
    }, [setNodes, setEdges]);

    // 2. Auto-save function
    const save = async () => {
        if (!hasLoaded) return;

        const nodes = getNodes();
        const edges = getEdges();

        // Map Nodes to Ideas
        const ideasToSave: Idea[] = nodes.map((node) => ({
            id: node.id,
            type: node.type as 'note' | 'shape' | 'drawing',
            content: (node.data.content as string) || '',
            position: node.position,
            dimensions: node.width && node.height ? { width: node.width, height: node.height } : undefined,
            style: { color: node.data.color }, // simplified stlye
            createdAt: new Date(), // In real app, preserve original creation date
            updatedAt: new Date(),
        }));

        // Map Edges to Connections
        const connectionsToSave: DbConnection[] = edges.map((edge) => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label as string | undefined,
            createdAt: new Date(),
        }));

        try {
            await db.transaction('rw', db.ideas, db.connections, async () => {
                await db.ideas.clear(); // Naive approach: clear and rewrite. For prod, use put/update.
                await db.ideas.bulkAdd(ideasToSave);

                await db.connections.clear();
                await db.connections.bulkAdd(connectionsToSave);
            });
            console.log('Saved to Dexie');
        } catch (err) {
            console.error('Save failed', err);
        }
    };

    // 3. Debounce save triggers
    const triggerSave = () => {
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = setTimeout(save, 1000); // Save after 1s of inactivity
    };

    return { hasLoaded, triggerSave };
}
