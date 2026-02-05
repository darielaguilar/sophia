import { useEffect, useRef, useState } from 'react';
import { useReactFlow, type Node, type Edge } from '@xyflow/react';
import { db, type Idea, type Connection as DbConnection } from '@/lib/db';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { createClient } from '@/lib/supabase/client';
import { toast } from '@/components/ui/Toast';

export function useAutoSave() {
    const { getNodes, getEdges, setNodes, setEdges } = useReactFlow();
    const [hasLoaded, setHasLoaded] = useState(false);
    const { currentProjectId, currentViewId, setDirty, setSyncStatus } = useSophiaStore();
    const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const supabase = createClient();

    // 1. Load data when project or view changes
    useEffect(() => {
        if (!currentProjectId) {
            setNodes([]);
            setEdges([]);
            setHasLoaded(true);
            return;
        }

        async function load() {
            setHasLoaded(false);
            const projectId = currentProjectId as string;
            const viewId = currentViewId as string | undefined;

            try {
                // First check local
                let ideas = viewId
                    ? await db.ideas.where('viewId').equals(viewId).toArray()
                    : await db.ideas.where('projectId').equals(projectId).toArray();

                let connections = viewId
                    ? await db.connections.where('viewId').equals(viewId).toArray()
                    : await db.connections.where('projectId').equals(projectId).toArray();

                // If local is empty, try pulling from Supabase
                if (ideas.length === 0) {
                    setSyncStatus('syncing');
                    const { data: { user } } = await supabase.auth.getUser();
                    if (user) {
                        let queryIdeas = supabase.from('ideas').select('*').eq('project_id', projectId);
                        let queryConns = supabase.from('connections').select('*').eq('project_id', projectId);

                        if (viewId) {
                            queryIdeas = queryIdeas.eq('view_id', viewId);
                            queryConns = queryConns.eq('view_id', viewId);
                        }

                        const { data: remoteIdeas } = await queryIdeas;
                        const { data: remoteConns } = await queryConns;

                        if (remoteIdeas && remoteIdeas.length > 0) {
                            const mappedIdeas: Idea[] = remoteIdeas.map(ri => ({
                                id: ri.id,
                                projectId: ri.project_id,
                                viewId: ri.view_id,
                                type: ri.type,
                                content: ri.content,
                                position: ri.position,
                                dimensions: ri.dimensions,
                                style: ri.style,
                                createdAt: new Date(ri.created_at),
                                updatedAt: new Date(ri.updated_at),
                            }));
                            await db.ideas.bulkAdd(mappedIdeas);
                            ideas = mappedIdeas;
                        }

                        if (remoteConns && remoteConns.length > 0) {
                            const mappedConns: DbConnection[] = remoteConns.map(rc => ({
                                id: rc.id,
                                projectId: rc.project_id,
                                viewId: rc.view_id,
                                source: rc.source,
                                target: rc.target,
                                label: rc.label,
                                createdAt: new Date(rc.created_at),
                            }));
                            await db.connections.bulkAdd(mappedConns);
                            connections = mappedConns;
                        }
                    }
                }

                const loadedNodes: Node[] = ideas.map((idea) => ({
                    id: idea.id,
                    type: idea.type,
                    position: idea.position,
                    data: {
                        content: idea.content,
                        ...idea.style
                    },
                    width: idea.dimensions?.width,
                    height: idea.dimensions?.height,
                }));
                setNodes(loadedNodes);

                const loadedEdges: Edge[] = connections.map((conn) => ({
                    id: conn.id,
                    source: conn.source,
                    target: conn.target,
                    label: conn.label,
                }));
                setEdges(loadedEdges);
            } catch (error) {
                console.error("Failed to load data:", error);
            } finally {
                setHasLoaded(true);
                setDirty(false);
                setSyncStatus('ready');
            }
        }
        load();
    }, [currentProjectId, currentViewId, setNodes, setEdges, setDirty, setSyncStatus, supabase]);

    // 2. Auto-save function
    const save = async () => {
        if (!hasLoaded || !currentProjectId) return;

        setSyncStatus('syncing');
        const nodes = getNodes();
        const edges = getEdges();
        const projectId = currentProjectId as string;
        const viewId = currentViewId as string | undefined;

        // Map Nodes to Ideas
        const ideasToSave: Idea[] = nodes.map((node) => ({
            id: node.id,
            projectId,
            viewId,
            type: node.type as 'note' | 'shape' | 'drawing',
            content: (node.data.content as string) || '',
            position: node.position,
            dimensions: (node.width && node.height) ? { width: node.width, height: node.height } : undefined,
            style: node.data.color ? { color: String(node.data.color) } : undefined,
            createdAt: new Date(),
            updatedAt: new Date(),
        }));

        // Map Edges to Connections
        const connectionsToSave: DbConnection[] = edges.map((edge) => ({
            id: edge.id,
            projectId,
            viewId,
            source: edge.source,
            target: edge.target,
            label: edge.label as string | undefined,
            createdAt: new Date(),
        }));

        try {
            // Local Save
            await db.transaction('rw', db.ideas, db.connections, async () => {
                const ideasTable = db.ideas;
                const connectionsTable = db.connections;

                if (viewId) {
                    await ideasTable.where('viewId').equals(viewId).delete();
                    await connectionsTable.where('viewId').equals(viewId).delete();
                } else {
                    await ideasTable.where('projectId').equals(projectId).delete();
                    await connectionsTable.where('projectId').equals(projectId).delete();
                }

                await ideasTable.bulkAdd(ideasToSave);
                await connectionsTable.bulkAdd(connectionsToSave);
            });

            // Cloud Save (Background)
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const ideasForCloud = ideasToSave.map(i => ({
                    id: i.id,
                    user_id: user.id,
                    project_id: i.projectId,
                    view_id: i.viewId,
                    type: i.type,
                    content: i.content,
                    position: i.position,
                    dimensions: i.dimensions,
                    style: i.style,
                    updated_at: new Date().toISOString()
                }));

                const connsForCloud = connectionsToSave.map(c => ({
                    id: c.id,
                    user_id: user.id,
                    project_id: c.projectId,
                    view_id: c.viewId,
                    source: c.source,
                    target: c.target,
                    label: c.label
                }));

                const [ideasResult, connsResult] = await Promise.all([
                    supabase.from('ideas').upsert(ideasForCloud),
                    supabase.from('connections').upsert(connsForCloud)
                ]);

                if (ideasResult.error || connsResult.error) {
                    console.error('Cloud save partial failure:', ideasResult.error, connsResult.error);
                    setSyncStatus('error');
                    toast.error('Failed to sync with cloud');
                } else {
                    setSyncStatus('saved');
                    toast.success('Changes saved to cloud');
                    setTimeout(() => setSyncStatus('ready'), 2000);
                }
            } else {
                setSyncStatus('ready');
            }

            console.log(`Saved project ${projectId} locally and attempted cloud sync`);
        } catch {
            console.error('Save failed');
            setSyncStatus('error');
            toast.error('Failed to save changes');
        }
    };

    // 3. Debounce save triggers
    const triggerSave = () => {
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = setTimeout(save, 1500); // Slightly longer for cloud sync
    };

    return { hasLoaded, triggerSave };
}
