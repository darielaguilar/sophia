// Type declarations for @testing-library/jest-dom matchers
import type { Matchers } from 'bun:test';

declare module 'bun:test' {
    interface Matchers<T> {
        toBeInTheDocument(): T;
        toBeVisible(): T;
        toHaveTextContent(text: string | RegExp): T;
        toHaveClass(className: string): T;
        toHaveAttribute(attr: string, value?: string): T;
    }
}
