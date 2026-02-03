import { describe, it, expect, beforeEach } from 'bun:test';
import { useSophiaStore } from '../stores/useSophiaStore';

describe('Sophia Store', () => {
    // Reset store before each test (Zustand persists state in memory between tests otherwise)
    beforeEach(() => {
        useSophiaStore.setState({
            selectedTool: 'select',
            isSidebarOpen: true,
            isDirty: false,
        });
    });

    it('should have default state', () => {
        const state = useSophiaStore.getState();
        expect(state.selectedTool).toBe('select');
        expect(state.isSidebarOpen).toBe(true);
        expect(state.isDirty).toBe(false);
    });

    it('should change selected tool', () => {
        const { setSelectedTool } = useSophiaStore.getState();

        setSelectedTool('note');
        expect(useSophiaStore.getState().selectedTool).toBe('note');

        setSelectedTool('draw');
        expect(useSophiaStore.getState().selectedTool).toBe('draw');
    });

    it('should toggle sidebar', () => {
        const { toggleSidebar } = useSophiaStore.getState();

        toggleSidebar();
        expect(useSophiaStore.getState().isSidebarOpen).toBe(false);

        toggleSidebar();
        expect(useSophiaStore.getState().isSidebarOpen).toBe(true);
    });

    it('should update dirty flag', () => {
        const { setDirty } = useSophiaStore.getState();

        setDirty(true);
        expect(useSophiaStore.getState().isDirty).toBe(true);

        setDirty(false);
        expect(useSophiaStore.getState().isDirty).toBe(false);
    });
});
