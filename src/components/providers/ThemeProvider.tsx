'use client';

import { useEffect } from 'react';
import { useSophiaStore } from '@/stores/useSophiaStore';

export function ThemeProvider() {
    const { isDarkMode } = useSophiaStore();

    useEffect(() => {
        const root = window.document.documentElement;
        if (isDarkMode) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [isDarkMode]);

    return null;
}
