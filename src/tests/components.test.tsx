import { describe, it, expect, afterEach } from 'bun:test';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { Toolbar } from '../components/toolbar/Toolbar';
import { useSophiaStore } from '../stores/useSophiaStore';

describe('Toolbar Component', () => {
    afterEach(() => {
        cleanup();
    });

    it('renders all tools', () => {
        render(<Toolbar />);

        // Check if buttons exist (by title/label)
        // Buttons have title attributes in our implementation
        expect(screen.getByTitle('Select')).toBeInTheDocument();
        expect(screen.getByTitle('Note')).toBeInTheDocument();
        expect(screen.getByTitle('Shape')).toBeInTheDocument();
        expect(screen.getByTitle('Draw')).toBeInTheDocument();
    });

    it('updates store on click', () => {
        render(<Toolbar />);

        const noteBtn = screen.getByTitle('Note');
        fireEvent.click(noteBtn);

        expect(useSophiaStore.getState().selectedTool).toBe('note');
    });
});
