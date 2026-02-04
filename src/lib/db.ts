import Dexie, { type Table } from 'dexie';

export type IdeaType = 'note' | 'shape' | 'drawing';

export interface Project {
    id: string;
    name: string;
    color: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Idea {
    id: string;
    projectId: string; // Link to project
    type: IdeaType;
    content: string;
    position: { x: number; y: number };
    dimensions?: { width: number; height: number };
    style?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

export interface Connection {
    id: string;
    projectId: string;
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
    createdAt: Date;
    updatedAt: Date;
}

export class SophiaDB extends Dexie {
    projects!: Table<Project>;
    ideas!: Table<Idea>;
    connections!: Table<Connection>;
    todoLists!: Table<TodoList>;
    todoItems!: Table<TodoItem>;

    constructor() {
        super('SophiaDB');
        this.version(2).stores({
            projects: 'id, name, createdAt',
            ideas: 'id, projectId, type, createdAt',
            connections: 'id, projectId, source, target',
            todoLists: 'id, projectId, createdAt',
            todoItems: 'id, listId, order, createdAt'
        });
    }
}

export const db = new SophiaDB();

