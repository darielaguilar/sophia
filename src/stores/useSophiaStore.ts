import { create } from 'zustand';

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
}

export const useSophiaStore = create<SophiaState>((set) => ({
    selectedTool: 'select',
    setSelectedTool: (tool) => set({ selectedTool: tool }),
    isSidebarOpen: true,
    toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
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
    // Theme
    isDarkMode: false,
    toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
}));



