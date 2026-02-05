const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();

export function checkRateLimit(identifier: string, maxAttempts: number = 5, windowMs: number = 15 * 60 * 1000): boolean {
    const now = Date.now();
    const attempts = loginAttempts.get(identifier);

    if (!attempts) {
        loginAttempts.set(identifier, { count: 1, lastAttempt: now });
        return true;
    }

    const timeSinceLastAttempt = now - attempts.lastAttempt;
    if (timeSinceLastAttempt > windowMs) {
        loginAttempts.set(identifier, { count: 1, lastAttempt: now });
        return true;
    }

    if (attempts.count >= maxAttempts) {
        return false;
    }

    attempts.count++;
    loginAttempts.set(identifier, attempts);
    return true;
}

export function resetRateLimit(identifier: string): void {
    loginAttempts.delete(identifier);
}
