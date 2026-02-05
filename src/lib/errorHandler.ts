export class AppError extends Error {
    constructor(
        message: string,
        public code: string,
        public severity: 'error' | 'warning' | 'info',
        public originalError?: Error
    ) {
        super(message);
        this.name = 'AppError';
    }
}

export function handleError(error: Error, context?: string): string {
    console.error(`[${context || 'Unknown'}]`, error);

    if (typeof window !== 'undefined' && (window as Window & { Sentry?: { captureException: (error: Error, options?: { tags?: Record<string, string | undefined> }) => void } }).Sentry) {
        (window as Window & { Sentry?: { captureException: (error: Error, options?: { tags?: Record<string, string | undefined> }) => void } }).Sentry?.captureException(error, { tags: { context } });
    }

    return getUserFriendlyMessage(error);
}

function getUserFriendlyMessage(error: Error): string {
    const message = error.message.toLowerCase();

    if (message.includes('network') || message.includes('fetch')) {
        return 'Network error. Please check your connection.';
    }
    if (message.includes('auth') || message.includes('unauthorized')) {
        return 'Authentication failed. Please log in again.';
    }
    if (message.includes('permission') || message.includes('forbidden')) {
        return 'You do not have permission to perform this action.';
    }
    if (message.includes('rate limit')) {
        return 'Too many attempts. Please wait and try again.';
    }
    return 'An unexpected error occurred. Please try again.';
}
