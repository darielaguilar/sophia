import { create } from 'zustand';

interface SophiaState {
    selectedTool: 'select' | 'note' | 'shape' | 'draw' | 'connect';
    setSelectedTool: (tool: SophiaState['selectedTool']) => void;
    isSidebarOpen: boolean;
    toggleSidebar: () => void;
    isDirty: boolean;
    setDirty: (dirty: boolean) => void;
}

export const useSophiaStore = create<SophiaState>((set) => ({
    selectedTool: 'select',
    setSelectedTool: (tool) => set({ selectedTool: tool }),
    isSidebarOpen: true,
    toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
    isDirty: false,
    setDirty: (dirty) => set({ isDirty: dirty }),
}));
