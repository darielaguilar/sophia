'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);

        if (typeof window !== 'undefined' && (window as Window & { Sentry?: { captureException: (error: Error, options?: { tags?: Record<string, string | null> }) => void } }).Sentry) {
            (window as Window & { Sentry?: { captureException: (error: Error, options?: { tags?: Record<string, string | null> }) => void } }).Sentry?.captureException(error, {
                tags: { componentStack: errorInfo.componentStack || null }
            });
        }
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex items-center justify-center min-h-screen bg-stone-50 dark:bg-stone-950">
                    <div className="text-center p-8 bg-white dark:bg-stone-900 rounded-2xl shadow-xl max-w-md mx-4">
                        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h1 className="text-2xl font-bold text-stone-900 dark:text-white mb-2">
                            Something went wrong
                        </h1>
                        <p className="text-stone-600 dark:text-stone-400 mb-6">
                            {this.state.error?.message || 'An unexpected error occurred'}
                        </p>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={this.handleRetry}
                                className="px-6 py-3 bg-stone-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-stone-800 transition-all"
                            >
                                <RefreshCw size={18} />
                                Try Again
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="px-6 py-3 bg-white dark:bg-stone-800 text-stone-900 dark:text-white border border-slate-200 dark:border-white/10 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-700 transition-all"
                            >
                                Reload Page
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
