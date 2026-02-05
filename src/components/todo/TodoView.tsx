"use client";

import React, { useState, useCallback, useEffect } from 'react';
import { db, type TodoList, type TodoItem } from '@/lib/db';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import {
    CheckSquare,
    Plus,
    Trash2,
    Circle,
    CheckCircle2,
    Edit3
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function TodoView() {
    const { currentProjectId, isSidebarOpen, setSyncStatus } = useSophiaStore();
    const { user } = useAuth();
    const supabase = createClient();
    const [lists, setLists] = useState<TodoList[]>([]);
    const [items, setItems] = useState<Record<string, TodoItem[]>>({});
    const [newListName, setNewListName] = useState('');
    const [newItemText, setNewItemText] = useState<Record<string, string>>({});
    const [expandedItem, setExpandedItem] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        if (!currentProjectId) return;
        let allLists = await db.todoLists.where('projectId').equals(currentProjectId).toArray();
        let allItems = await db.todoItems.toArray();

        // If local is empty, try pulling from cloud
        if (allLists.length === 0 && user) {
            setSyncStatus('syncing');
            try {
                const { data: remoteLists } = await supabase
                    .from('todo_lists')
                    .select('*')
                    .eq('project_id', currentProjectId);

                if (remoteLists && remoteLists.length > 0) {
                    const mappedLists: TodoList[] = remoteLists.map(rl => ({
                        id: rl.id,
                        projectId: rl.project_id,
                        name: rl.name,
                        createdAt: new Date(rl.created_at),
                        updatedAt: new Date(rl.updated_at),
                    }));
                    await db.todoLists.bulkAdd(mappedLists);
                    allLists = mappedLists;

                    // Also pull items for these lists
                    const listIds = mappedLists.map(l => l.id);
                    const { data: remoteItems } = await supabase
                        .from('todo_items')
                        .select('*')
                        .in('list_id', listIds);

                    if (remoteItems) {
                        const mappedItems: TodoItem[] = remoteItems.map(ri => ({
                            id: ri.id,
                            listId: ri.list_id,
                            text: ri.text,
                            completed: ri.completed,
                            order: ri.order,
                            notes: ri.notes,
                            createdAt: new Date(ri.created_at),
                            updatedAt: new Date(ri.updated_at),
                        }));
                        await db.todoItems.bulkAdd(mappedItems);
                        allItems = mappedItems;
                    }
                }
                setSyncStatus('ready');
            } catch {
                setSyncStatus('error');
            }
        }

        const itemsByList: Record<string, TodoItem[]> = {};
        allLists.forEach(list => {
            itemsByList[list.id] = allItems.filter(item => item.listId === list.id).sort((a, b) => a.order - b.order);
        });

        setLists(allLists);
        setItems(itemsByList);
    }, [currentProjectId, setSyncStatus, supabase, user]);

    // Load data on mount and when dependencies change
    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            if (!currentProjectId || !isMounted) return;
            // Data loading logic is in loadData callback
            await loadData();
        };
        fetchData();
        return () => { isMounted = false; };
    }, [loadData, currentProjectId]);

    const handleCreateList = async () => {
        if (!newListName.trim() || !currentProjectId) return;
        setSyncStatus('syncing');
        const newList: TodoList = {
            id: crypto.randomUUID(),
            projectId: currentProjectId,
            name: newListName.trim(),
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        try {
            await db.todoLists.add(newList);
            if (user) {
                await supabase.from('todo_lists').insert({
                    id: newList.id,
                    user_id: user.id,
                    project_id: newList.projectId,
                    name: newList.name,
                });
            }
            setNewListName('');
            loadData();
            setSyncStatus('saved');
            setTimeout(() => setSyncStatus('ready'), 2000);
        } catch {
            setSyncStatus('error');
        }
    };

    const handleUpdateNote = async (item: TodoItem, notes: string) => {
        setSyncStatus('syncing');
        await db.todoItems.update(item.id, {
            notes,
            updatedAt: new Date()
        });

        if (user) {
            await supabase.from('todo_items').update({
                notes,
                updated_at: new Date().toISOString()
            }).eq('id', item.id);
        }

        loadData();
        setSyncStatus('saved');
        setTimeout(() => setSyncStatus('ready'), 2000);
    };

    const handleAddItem = async (listId: string) => {
        const text = newItemText[listId]?.trim();
        if (!text) return;
        setSyncStatus('syncing');

        const newItem: TodoItem = {
            id: crypto.randomUUID(),
            listId,
            text,
            completed: false,
            order: (items[listId]?.length || 0),
            notes: '',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        try {
            await db.todoItems.add(newItem);
            if (user) {
                await supabase.from('todo_items').insert({
                    id: newItem.id,
                    user_id: user.id,
                    list_id: newItem.listId,
                    text: newItem.text,
                    completed: newItem.completed,
                    order: newItem.order,
                    notes: newItem.notes
                });
            }
            setNewItemText(prev => ({ ...prev, [listId]: '' }));
            loadData();
            setSyncStatus('saved');
            setTimeout(() => setSyncStatus('ready'), 2000);
        } catch {
            setSyncStatus('error');
        }
    };

    // ... inside tasks rendering ...
    // (Actual button rendering for notes)
    const renderTasks = (list: TodoList) => (
        <div className="flex-1 p-4 space-y-2 overflow-y-auto text-stone-900">
            {items[list.id]?.map((item) => (
                <div key={item.id} className="flex flex-col gap-1">
                    <div
                        className="group flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                    >
                        <button
                            onClick={() => toggleItem(item)}
                            className="shrink-0 transition-transform active:scale-90"
                        >
                            {item.completed ? (
                                <CheckCircle2 size={18} className="text-emerald-500" />
                            ) : (
                                <Circle size={18} className="text-slate-300 dark:text-slate-600" />
                            )}
                        </button>
                        <span className={cn(
                            "flex-1 text-sm transition-all text-stone-900 dark:text-stone-100",
                            item.completed ? "text-slate-400 line-through opacity-60" : "text-slate-700 dark:text-slate-300"
                        )}>
                            {item.text}
                        </span>
                        <button
                            onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-all text-slate-400"
                        >
                            <Edit3 size={14} />
                        </button>
                    </div>
                    {expandedItem === item.id && (
                        <div className="ml-8 mb-2">
                            <textarea
                                value={item.notes || ''}
                                onChange={(e) => handleUpdateNote(item, e.target.value)}
                                placeholder="Add a note..."
                                className="w-full p-2 text-xs bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[60px]"
                            />
                        </div>
                    )}
                </div>
            ))}
            {(!items[list.id] || items[list.id].length === 0) && (
                <p className="text-xs text-slate-400 text-center py-8 italic">No tasks yet</p>
            )}
        </div>
    );

    const toggleItem = async (item: TodoItem) => {
        setSyncStatus('syncing');
        const nextStatus = !item.completed;
        await db.todoItems.update(item.id, {
            completed: nextStatus,
            updatedAt: new Date()
        });

        if (user) {
            await supabase.from('todo_items').update({
                completed: nextStatus,
                updated_at: new Date().toISOString()
            }).eq('id', item.id);
        }

        loadData();
        setSyncStatus('saved');
        setTimeout(() => setSyncStatus('ready'), 2000);
    };

    const deleteList = async (id: string) => {
        setSyncStatus('syncing');
        await db.todoLists.delete(id);
        await db.todoItems.where('listId').equals(id).delete();

        if (user) {
            await supabase.from('todo_lists').delete().eq('id', id);
            // Items deleted on cascade in DB
        }

        loadData();
        setSyncStatus('saved');
        setTimeout(() => setSyncStatus('ready'), 2000);
    };

    if (!currentProjectId) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center">
                <CheckSquare size={48} className="mb-4 opacity-20" />
                <p>Select a project to see your todos</p>
            </div>
        );
    }

    return (
        <div className={cn(
            "h-full flex flex-col bg-slate-50 dark:bg-stone-950 overflow-hidden transition-all duration-300",
            isSidebarOpen ? "pl-[240px]" : "pl-0"
        )}>
            {/* Header */}
            <header className="p-6 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-stone-900/50 backdrop-blur-md">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <CheckSquare className="text-indigo-500" />
                            Tasks & Todos
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">Focus on what matters most today.</p>
                    </div>
                </div>
            </header>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Create New List */}
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newListName}
                            onChange={(e) => setNewListName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
                            placeholder="Create a new task list..."
                            className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-stone-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        />
                        <button
                            onClick={handleCreateList}
                            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                        >
                            <Plus size={18} />
                            Add List
                        </button>
                    </div>

                    {/* Task Lists Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <AnimatePresence>
                            {lists.map((list) => (
                                <motion.div
                                    key={list.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="bg-white dark:bg-stone-900 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden flex flex-col min-h-[300px]"
                                >
                                    <div className="p-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-slate-50/50 dark:bg-white/5">
                                        <h3 className="font-bold text-slate-800 dark:text-white uppercase text-[11px] tracking-wider">{list.name}</h3>
                                        <button
                                            onClick={() => deleteList(list.id)}
                                            className="text-slate-400 hover:text-red-500 transition-colors p-1"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>

                                    <div className="flex-1 p-4 space-y-2 overflow-y-auto">
                                        {renderTasks(list)}
                                    </div>

                                    <div className="p-4 border-t border-slate-100 dark:border-white/5 bg-slate-50/30 dark:bg-white/5">
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={newItemText[list.id] || ''}
                                                onChange={(e) => setNewItemText(prev => ({ ...prev, [list.id]: e.target.value }))}
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddItem(list.id)}
                                                placeholder="Add task..."
                                                className="flex-1 bg-transparent text-sm focus:outline-none dark:text-white"
                                            />
                                            <button
                                                onClick={() => handleAddItem(list.id)}
                                                className="text-indigo-500 hover:text-indigo-600 transition-all font-bold"
                                            >
                                                <Plus size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {lists.length === 0 && (
                        <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-3xl">
                            <p className="text-slate-400">Start by creating your first task list above.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
