import Dexie, { type Table } from 'dexie';

export type IdeaType = 'note' | 'shape' | 'drawing';

export interface Project {
    id: string;
    name: string;
    color: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Submenu {
    id: string;
    projectId: string;
    userId: string;
    name: string;
    type: 'canvas' | 'todos';
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface Idea {
    id: string;
    projectId: string; // Link to project
    viewId?: string;   // Link to specific view/submenu
    type: IdeaType;
    content: string;
    position: { x: number; y: number };
    dimensions?: { width: number; height: number };
    style?: Record<string, string | number>;
    createdAt: Date;
    updatedAt: Date;
}

export interface Connection {
    id: string;
    projectId: string;
    viewId?: string;
    source: string;
    target: string;
    label?: string;
    createdAt: Date;
}

export interface TodoList {
    id: string;
    projectId: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface TodoItem {
    id: string;
    listId: string;
    text: string;
    completed: boolean;
    order: number;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}

export class SophiaDB extends Dexie {
    projects!: Table<Project>;
    submenus!: Table<Submenu>;
    ideas!: Table<Idea>;
    connections!: Table<Connection>;
    todoLists!: Table<TodoList>;
    todoItems!: Table<TodoItem>;

    constructor() {
        super('SophiaDB');
        this.version(4).stores({
            projects: 'id, name, createdAt',
            submenus: 'id, projectId, userId, order',
            ideas: 'id, projectId, viewId, type, createdAt',
            connections: 'id, projectId, viewId, source, target',
            todoLists: 'id, projectId, createdAt',
            todoItems: 'id, listId, order, createdAt'
        });
    }
}

export const db = new SophiaDB();

