import { z } from 'zod';

export const projectSchema = z.object({
    name: z.string()
        .min(1, 'Project name is required')
        .max(100, 'Project name too long (max 100 characters)')
        .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Only letters, numbers, spaces, hyphens and underscores allowed'),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format')
});

export const todoSchema = z.object({
    text: z.string()
        .min(1, 'Task text is required')
        .max(500, 'Task text too long (max 500 characters)')
        .trim()
});

export const messageSchema = z.object({
    text: z.string()
        .min(1, 'Message cannot be empty')
        .max(5000, 'Message too long (max 5000 characters)')
});

export const submenuSchema = z.object({
    name: z.string()
        .min(1, 'Submenu name is required')
        .max(50, 'Submenu name too long (max 50 characters)')
        .trim(),
    type: z.enum(['canvas', 'todos'], 'Type must be canvas or todos')
});

export const positionSchema = z.object({
    x: z.number().nonnegative('X position must be non-negative'),
    y: z.number().nonnegative('Y position must be non-negative')
});

export const dimensionsSchema = z.object({
    width: z.number().positive('Width must be positive'),
    height: z.number().positive('Height must be positive')
});
