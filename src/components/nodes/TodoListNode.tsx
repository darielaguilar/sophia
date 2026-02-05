import React, { memo, useCallback, useState } from 'react';
import { Handle, Position, type NodeProps, useReactFlow, NodeResizer } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { X, Plus, CheckSquare, Square } from 'lucide-react';

interface TodoItem {
    id: string;
    text: string;
    completed: boolean;
}

const TodoListNode = ({ id, data, selected }: NodeProps) => {
    const nodeData = data as { content?: string };
    const { setNodes } = useReactFlow();
    const { setDirty } = useSophiaStore();

    const [todos, setTodos] = useState<TodoItem[]>(() => {
        try {
            return nodeData.content ? JSON.parse(nodeData.content) : [];
        } catch {
            return [];
        }
    });
    const [newTodoText, setNewTodoText] = useState('');

    const saveTodos = useCallback((newTodos: TodoItem[]) => {
        setNodes((nds) => nds.map((n) => {
            if (n.id === id) {
                return { ...n, data: { ...n.data, content: JSON.stringify(newTodos) } };
            }
            return n;
        }));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    const handleAddTodo = () => {
        if (!newTodoText.trim()) return;

        const newTodo: TodoItem = {
            id: crypto.randomUUID(),
            text: newTodoText.trim(),
            completed: false,
        };
        const newTodos = [...todos, newTodo];
        setTodos(newTodos);
        saveTodos(newTodos);
        setNewTodoText('');
    };

    const handleToggleTodo = (todoId: string) => {
        const newTodos = todos.map((t) =>
            t.id === todoId ? { ...t, completed: !t.completed } : t
        );
        setTodos(newTodos);
        saveTodos(newTodos);
    };

    const handleDeleteTodo = (todoId: string) => {
        const newTodos = todos.filter((t) => t.id !== todoId);
        setTodos(newTodos);
        saveTodos(newTodos);
    };

    const handleDeleteNode = useCallback(() => {
        setNodes((nds) => nds.filter((n) => n.id !== id));
        setDirty(true);
    }, [id, setNodes, setDirty]);

    const completedCount = todos.filter((t) => t.completed).length;

    return (
        <>
            <NodeResizer
                minWidth={220}
                minHeight={150}
                isVisible={selected}
                lineClassName="!border-emerald-400"
                handleClassName="!w-2 !h-2 !bg-emerald-500 !border-none !rounded-sm"
            />
            <div
                className={cn(
                    "group relative w-full h-full min-w-[220px] min-h-[150px] flex flex-col rounded-xl transition-all duration-200",
                    "bg-white dark:bg-gray-800 border-[0.5px] border-slate-200/80 shadow-sm",
                    selected ? "ring-1 ring-emerald-500 border-emerald-400 shadow-md" : "hover:border-slate-300"
                )}
            >
                {/* Header */}
                <div className="drag-handle w-full h-8 bg-emerald-50/50 border-b border-emerald-100/50 rounded-t-xl cursor-move flex items-center justify-between px-3 shrink-0">
                    <div className="flex items-center gap-2">
                        <CheckSquare size={12} className="text-emerald-600" />
                        <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Todos</span>
                        <span className="text-[10px] text-slate-400">({completedCount}/{todos.length})</span>
                    </div>
                    <button
                        onClick={handleDeleteNode}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-all"
                        title="Delete node"
                    >
                        <X size={12} />
                    </button>
                </div>

                {/* Handles */}
                <Handle type="target" position={Position.Top} id="top" className="!bg-emerald-400/50 !w-2.5 !h-2.5 !-top-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="target" position={Position.Left} id="left" className="!bg-emerald-400/50 !w-2.5 !h-2.5 !-left-1 opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Todo List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {todos.map((todo) => (
                        <div
                            key={todo.id}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 group/item"
                        >
                            <button
                                onClick={() => handleToggleTodo(todo.id)}
                                className="shrink-0"
                            >
                                {todo.completed ? (
                                    <CheckSquare size={14} className="text-emerald-500" />
                                ) : (
                                    <Square size={14} className="text-slate-300" />
                                )}
                            </button>
                            <span className={cn(
                                "flex-1 text-sm",
                                todo.completed ? "text-slate-400 line-through" : "text-slate-700"
                            )}>
                                {todo.text}
                            </span>
                            <button
                                onClick={() => handleDeleteTodo(todo.id)}
                                className="opacity-0 group-hover/item:opacity-100 p-0.5 hover:bg-red-100 rounded text-slate-400 hover:text-red-500 transition-all"
                            >
                                <X size={10} />
                            </button>
                        </div>
                    ))}

                    {todos.length === 0 && (
                        <p className="text-xs text-slate-400 text-center py-2">No tasks yet</p>
                    )}
                </div>

                {/* Add Todo Input */}
                <div className="p-2 border-t border-slate-100 flex gap-1">
                    <input
                        type="text"
                        value={newTodoText}
                        onChange={(e) => setNewTodoText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTodo()}
                        onMouseDown={(e) => e.stopPropagation()}
                        placeholder="Add a task..."
                        className="flex-1 px-2 py-1 text-sm text-stone-700 dark:text-stone-200 rounded border border-slate-200 dark:border-white/10 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <button
                        onClick={handleAddTodo}
                        className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded transition-colors"
                    >
                        <Plus size={12} />
                    </button>
                </div>

                {/* Source Handles */}
                <Handle type="source" position={Position.Bottom} id="bottom" className="!bg-emerald-400/50 !w-2.5 !h-2.5 !-bottom-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Handle type="source" position={Position.Right} id="right" className="!bg-emerald-400/50 !w-2.5 !h-2.5 !-right-1 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
        </>
    );
};

export default memo(TodoListNode);
