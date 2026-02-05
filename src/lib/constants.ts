export const NODE_SIZES = {
    MIN_WIDTH: 200,
    MIN_HEIGHT: 150,
    NOTE_MIN_WIDTH: 200,
    NOTE_MIN_HEIGHT: 150,
    SHAPE_MIN_SIZE: 50,
    DRAWING_MIN_SIZE: 200,
    TODO_MIN_WIDTH: 220,
    TODO_MIN_HEIGHT: 150
} as const;

export const TIMING = {
    SAVE_DEBOUNCE: 1500,
    TYPING_INDICATOR: 2000,
    SYNC_DELAY: 2000,
    RATE_LIMIT_WINDOW: 15 * 60 * 1000 // 15 minutes
} as const;

export const LIMITS = {
    MAX_PROJECT_NAME: 100,
    MAX_TODO_TEXT: 500,
    MAX_MESSAGE_TEXT: 5000,
    MAX_SUBMENU_NAME: 50,
    MAX_LOGIN_ATTEMPTS: 5,
    PAGE_SIZE: 100,
    MESSAGE_PAGE_SIZE: 50,
    SEARCH_MIN_LENGTH: 3
} as const;

export const COLORS = {
    NODE_COLORS: [
        '#ffffff',
        '#fef3c7',
        '#dbeafe',
        '#dcfce7',
        '#fce7f3',
        '#e0e7ff',
        '#f5f5f4'
    ],
    PROJECT_COLORS: [
        '#6366f1',
        '#ef4444',
        '#22c55e',
        '#f59e0b',
        '#ec4899',
        '#8b5cf6'
    ]
} as const;
