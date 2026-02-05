import { describe, it, expect, beforeEach } from 'bun:test';
import { useSophiaStore } from '../stores/useSophiaStore';

describe('Sophia Store', () => {
    beforeEach(() => {
        // Reset store to default state before each test
        useSophiaStore.setState({
            selectedTool: 'select',
            isSidebarOpen: true,
            isDirty: false,
            currentProjectId: null,
            isDarkMode: false,
            syncStatus: 'ready',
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

    it('should update sync status', () => {
        const { setSyncStatus } = useSophiaStore.getState();

        setSyncStatus('syncing');
        expect(useSophiaStore.getState().syncStatus).toBe('syncing');

        setSyncStatus('saved');
        expect(useSophiaStore.getState().syncStatus).toBe('saved');

        setSyncStatus('error');
        expect(useSophiaStore.getState().syncStatus).toBe('error');
    });

    it('should set current project', () => {
        const { setCurrentProjectId } = useSophiaStore.getState();
        const projectId = 'test-project-123';

        setCurrentProjectId(projectId);
        expect(useSophiaStore.getState().currentProjectId).toBe(projectId);

        setCurrentProjectId(null);
        expect(useSophiaStore.getState().currentProjectId).toBe(null);
    });

    it('should toggle dark mode', () => {
        const { toggleDarkMode } = useSophiaStore.getState();
        const initialState = useSophiaStore.getState().isDarkMode;

        toggleDarkMode();
        expect(useSophiaStore.getState().isDarkMode).toBe(!initialState);

        toggleDarkMode();
        expect(useSophiaStore.getState().isDarkMode).toBe(initialState);
    });
});
