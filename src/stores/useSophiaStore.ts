import { create } from 'zustand';

export interface TeamMember {
    id: string;
    email: string;
    role: 'owner' | 'member';
}

interface SophiaState {
    selectedTool: 'select' | 'note' | 'shape' | 'draw' | 'connect' | 'todo';
    setSelectedTool: (tool: SophiaState['selectedTool']) => void;
    isSidebarOpen: boolean;
    toggleSidebar: () => void;
    isDirty: boolean;
    setDirty: (dirty: boolean) => void;
    // Drawing tool settings
    strokeColor: string;
    setStrokeColor: (color: string) => void;
    strokeWidth: number;
    setStrokeWidth: (width: number) => void;
    // Shape tool settings
    shapeType: 'circle' | 'square' | 'rounded';
    setShapeType: (type: 'circle' | 'square' | 'rounded') => void;
    shapeColor: string;
    setShapeColor: (color: string) => void;
    // Project management
    currentProjectId: string | null;
    setCurrentProjectId: (id: string | null) => void;
    sidebarView: 'projects' | 'canvas' | 'todos';
    setSidebarView: (view: 'projects' | 'canvas' | 'todos') => void;
    // Theme
    isDarkMode: boolean;
    toggleDarkMode: () => void;
    // Auth
    isAuthenticating: boolean;
    setIsAuthenticating: (is: boolean) => void;
    // Sync
    syncStatus: 'ready' | 'syncing' | 'saved' | 'error';
    setSyncStatus: (status: 'ready' | 'syncing' | 'saved' | 'error') => void;
    // Real-time
    collaborators: Record<string, { x: number, y: number, email: string, color: string }>;
    setCollaborator: (id: string, data: { x: number, y: number, email: string, color: string } | null) => void;
    teamMembers: TeamMember[];
    setTeamMembers: (members: TeamMember[]) => void;
    // Chat
    isChatOpen: boolean;
    setIsChatOpen: (open: boolean) => void;
    // Dynamic View Context
    currentViewId: string | null;
    setCurrentViewId: (id: string | null) => void;
}

export const useSophiaStore = create<SophiaState>((set) => ({
    selectedTool: 'select',
    setSelectedTool: (tool) => set({ selectedTool: tool }),
    isSidebarOpen: typeof window !== 'undefined' ? localStorage.getItem('sophia-sidebar') !== 'false' : true,
    toggleSidebar: () => set((state) => {
        const next = !state.isSidebarOpen;
        localStorage.setItem('sophia-sidebar', String(next));
        return { isSidebarOpen: next };
    }),
    isDirty: false,
    setDirty: (dirty) => set({ isDirty: dirty }),
    // Drawing defaults
    strokeColor: '#000000',
    setStrokeColor: (color) => set({ strokeColor: color }),
    strokeWidth: 4,
    setStrokeWidth: (width) => set({ strokeWidth: width }),
    // Shape defaults
    shapeType: 'rounded',
    setShapeType: (type) => set({ shapeType: type }),
    shapeColor: '#e0e7ff',
    setShapeColor: (color) => set({ shapeColor: color }),
    // Project defaults
    currentProjectId: null,
    setCurrentProjectId: (id) => set({ currentProjectId: id }),
    sidebarView: 'projects',
    setSidebarView: (view) => set({ sidebarView: view }),
    isDarkMode: typeof window !== 'undefined' ? localStorage.getItem('sophia-theme') === 'dark' : false,
    toggleDarkMode: () => set((state) => {
        const next = !state.isDarkMode;
        localStorage.setItem('sophia-theme', next ? 'dark' : 'light');
        return { isDarkMode: next };
    }),
    // Auth
    isAuthenticating: false,
    setIsAuthenticating: (is) => set({ isAuthenticating: is }),
    // Sync
    syncStatus: 'ready',
    setSyncStatus: (status) => set({ syncStatus: status }),
    // Real-time
    collaborators: {},
    setCollaborator: (id, data) => set((state) => {
        const next = { ...state.collaborators };
        if (data) next[id] = data;
        else delete next[id];
        return { collaborators: next };
    }),
    teamMembers: [],
    setTeamMembers: (members) => set({ teamMembers: members }),
    // Chat
    isChatOpen: false,
    setIsChatOpen: (open) => set({ isChatOpen: open }),
    // Dynamic View Context
    currentViewId: null,
    setCurrentViewId: (id) => set({ currentViewId: id }),
}));



