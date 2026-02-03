import Dexie, { type Table } from 'dexie';

export type IdeaType = 'note' | 'shape' | 'drawing';

export interface Idea {
    id: string;
    type: IdeaType;
    content: string; // Markdown or SVG path
    position: { x: number; y: number };
    dimensions?: { width: number; height: number };
    style?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

export interface Connection {
    id: string;
    source: string;
    target: string;
    label?: string;
    createdAt: Date;
}

export class SophiaDB extends Dexie {
    ideas!: Table<Idea>;
    connections!: Table<Connection>;

    constructor() {
        super('SophiaDB');
        this.version(1).stores({
            ideas: 'id, type, createdAt', // Primary key and indexes
            connections: 'id, source, target'
        });
    }
}

export const db = new SophiaDB();
