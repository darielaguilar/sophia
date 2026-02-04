'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { db, type Project } from '@/lib/db';
import {
    ChevronLeft,
    ChevronRight,
    Layout,
    Settings,
    Plus,
    FolderKanban,
    CheckSquare,
    ChevronDown,
    Palette,
    Moon,
    Sun
} from 'lucide-react';
import { cn } from '@/lib/utils';

const PROJECT_COLORS = ['#6366f1', '#ef4444', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6'];

export function Sidebar() {
    const { isSidebarOpen, toggleSidebar, currentProjectId, setCurrentProjectId, sidebarView, setSidebarView, isDarkMode, toggleDarkMode } = useSophiaStore();
    const [projects, setProjects] = useState<Project[]>([]);
    const [expandedProject, setExpandedProject] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [newProjectName, setNewProjectName] = useState('');

    // Load projects from DB
    useEffect(() => {
        const loadProjects = async () => {
            const allProjects = await db.projects.toArray();
            setProjects(allProjects);
            // Auto-select first project if none selected
            if (!currentProjectId && allProjects.length > 0) {
                setCurrentProjectId(allProjects[0].id);
                setExpandedProject(allProjects[0].id);
            }
        };
        loadProjects();
    }, [currentProjectId, setCurrentProjectId]);

    const handleCreateProject = async () => {
        if (!newProjectName.trim()) return;

        const newProject: Project = {
            id: crypto.randomUUID(),
            name: newProjectName.trim(),
            color: PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)],
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        await db.projects.add(newProject);
        setProjects((prev) => [...prev, newProject]);
        setCurrentProjectId(newProject.id);
        setExpandedProject(newProject.id);
        setNewProjectName('');
        setIsCreating(false);
    };

    const handleSelectProject = (projectId: string, view: 'canvas' | 'todos') => {
        setCurrentProjectId(projectId);
        setSidebarView(view);
        setExpandedProject(projectId);
    };

    return (
        <>
            {/* Toggle Button */}
            <motion.button
                className={cn(
                    "absolute top-6 z-50 p-2 rounded-lg bg-white/80 backdrop-blur-md border border-slate-200 shadow-sm transition-colors hover:bg-white",
                    isSidebarOpen ? "left-[250px] -translate-x-1/2" : "left-6"
                )}
                onClick={toggleSidebar}
                animate={{ left: isSidebarOpen ? 250 : 24 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
                {isSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </motion.button>

            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ x: -300, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -300, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="absolute top-0 left-0 h-full w-[240px] bg-white/80 backdrop-blur-xl border-r border-slate-200 shadow-xl z-40 flex flex-col pt-16 pb-4 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center gap-3 mb-4 px-4">
                            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-sm">S</span>
                            </div>
                            <span className="font-semibold text-slate-800">Sophia</span>
                        </div>

                        {/* Projects Section */}
                        <div className="flex-1 overflow-y-auto px-2">
                            <div className="flex items-center justify-between px-2 mb-2">
                                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Projects</span>
                                <button
                                    onClick={() => setIsCreating(true)}
                                    className="p-1 hover:bg-slate-100 rounded transition-colors"
                                    title="New Project"
                                >
                                    <Plus size={14} className="text-slate-500" />
                                </button>
                            </div>

                            {/* New Project Input */}
                            <AnimatePresence>
                                {isCreating && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="mb-2 px-1"
                                    >
                                        <input
                                            type="text"
                                            value={newProjectName}
                                            onChange={(e) => setNewProjectName(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
                                            onBlur={() => !newProjectName && setIsCreating(false)}
                                            placeholder="Project name..."
                                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            autoFocus
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Project List */}
                            <div className="space-y-0.5">
                                {projects.map((project) => (
                                    <div key={project.id}>
                                        {/* Project Header */}
                                        <button
                                            onClick={() => setExpandedProject(expandedProject === project.id ? null : project.id)}
                                            className={cn(
                                                "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm transition-all",
                                                currentProjectId === project.id
                                                    ? "bg-indigo-50 text-indigo-700"
                                                    : "text-slate-600 hover:bg-slate-100"
                                            )}
                                        >
                                            <div
                                                className="w-3 h-3 rounded-sm shrink-0"
                                                style={{ backgroundColor: project.color }}
                                            />
                                            <span className="flex-1 text-left truncate font-medium">{project.name}</span>
                                            <ChevronDown
                                                size={14}
                                                className={cn(
                                                    "transition-transform text-slate-400",
                                                    expandedProject === project.id && "rotate-180"
                                                )}
                                            />
                                        </button>

                                        {/* Submenu */}
                                        <AnimatePresence>
                                            {expandedProject === project.id && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="ml-4 mt-0.5 space-y-0.5 overflow-hidden"
                                                >
                                                    <button
                                                        onClick={() => handleSelectProject(project.id, 'canvas')}
                                                        className={cn(
                                                            "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all",
                                                            currentProjectId === project.id && sidebarView === 'canvas'
                                                                ? "bg-slate-200 text-slate-800"
                                                                : "text-slate-500 hover:bg-slate-100"
                                                        )}
                                                    >
                                                        <Palette size={12} />
                                                        Canvas
                                                    </button>
                                                    <button
                                                        onClick={() => handleSelectProject(project.id, 'todos')}
                                                        className={cn(
                                                            "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all",
                                                            currentProjectId === project.id && sidebarView === 'todos'
                                                                ? "bg-slate-200 text-slate-800"
                                                                : "text-slate-500 hover:bg-slate-100"
                                                        )}
                                                    >
                                                        <CheckSquare size={12} />
                                                        Todos
                                                    </button>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))}

                                {projects.length === 0 && !isCreating && (
                                    <p className="text-xs text-slate-400 text-center py-4">
                                        No projects yet.<br />Click + to create one.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-auto pt-2 px-2 border-t border-slate-200/50 space-y-1">
                            <button
                                onClick={toggleDarkMode}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-all"
                            >
                                {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                                {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                            </button>
                            <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-all">
                                <Settings size={16} />
                                Settings
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

