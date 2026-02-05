'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { db, type Project, type Submenu } from '@/lib/db';
import {
    ChevronLeft,
    ChevronRight,
    Settings,
    Plus,
    CheckSquare,
    ChevronDown,
    Palette,
    Moon,
    Sun,
    Users,
    Trash2,
    Search,
    UserPlus,
    X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/providers/AuthProvider';
import { LogOut, Cloud, CloudOff, RefreshCw, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const PROJECT_COLORS = ['#6366f1', '#ef4444', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6'];

export function Sidebar() {
    const {
        isSidebarOpen, toggleSidebar, currentProjectId, setCurrentProjectId,
        sidebarView, setSidebarView, isDarkMode, toggleDarkMode, syncStatus, setSyncStatus,
        teamMembers, setTeamMembers, currentViewId, setCurrentViewId
    } = useSophiaStore();
    const { user, signOut } = useAuth();
    const supabase = createClient();
    const [projects, setProjects] = useState<Project[]>([]);
    const [submenus, setSubmenus] = useState<Record<string, Submenu[]>>({});
    const [expandedProject, setExpandedProject] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [newProjectName, setNewProjectName] = useState('');

    // Submenu Creation State
    const [isCreatingSubmenu, setIsCreatingSubmenu] = useState<string | null>(null);
    const [newSubmenuName, setNewSubmenuName] = useState('');
    const [newSubmenuType, setNewSubmenuType] = useState<'canvas' | 'todos'>('canvas');

    // Team Management State
    const [isTeamMenuOpen, setIsTeamMenuOpen] = useState<string | null>(null);
    const [memberSearch, setMemberSearch] = useState('');
    const [searchResults, setSearchResults] = useState<{ id: string, email: string }[]>([]);

    // Load projects and submenus from DB
    useEffect(() => {
        const loadInitialData = async () => {
            const allProjects = await db.projects.toArray();
            const allSubmenus = await db.submenus.toArray();

            // Group submenus by project
            const grouped = allSubmenus.reduce((acc, sub) => {
                if (!acc[sub.projectId]) acc[sub.projectId] = [];
                acc[sub.projectId].push(sub);
                return acc;
            }, {} as Record<string, Submenu[]>);

            if (allProjects.length === 0 && user) {
                setSyncStatus('syncing');
                const { data: remoteProjects } = await supabase
                    .from('projects')
                    .select('*')
                    .order('created_at', { ascending: true });

                if (remoteProjects && remoteProjects.length > 0) {
                    const mapped = remoteProjects.map(p => ({
                        id: p.id,
                        name: p.name,
                        color: p.color,
                        createdAt: new Date(p.created_at),
                        updatedAt: new Date(p.updated_at),
                    }));
                    await db.projects.bulkAdd(mapped);
                    setProjects(mapped);

                    // Fetch Submenus from Cloud
                    const { data: remoteSubmenus } = await supabase
                        .from('submenus')
                        .select('*')
                        .in('project_id', mapped.map(p => p.id));

                    if (remoteSubmenus) {
                        const mappedSubs = remoteSubmenus.map(s => ({
                            id: s.id,
                            projectId: s.project_id,
                            userId: s.user_id,
                            name: s.name,
                            type: s.type as 'canvas' | 'todos',
                            order: s.order,
                            createdAt: new Date(s.created_at),
                            updatedAt: new Date(s.updated_at),
                        }));
                        await db.submenus.bulkAdd(mappedSubs);
                        const regrouped = mappedSubs.reduce((acc, sub) => {
                            if (!acc[sub.projectId]) acc[sub.projectId] = [];
                            acc[sub.projectId].push(sub);
                            return acc;
                        }, {} as Record<string, Submenu[]>);
                        setSubmenus(regrouped);
                    }
                }
                setSyncStatus('ready');
            } else {
                setProjects(allProjects);
                setSubmenus(grouped);
            }

            // Auto-select first project if none selected
            if (!currentProjectId && allProjects.length > 0) {
                setCurrentProjectId(allProjects[0].id);
                setExpandedProject(allProjects[0].id);
            }
        }
        loadInitialData();
    }, [currentProjectId, setCurrentProjectId, user, setSyncStatus, supabase]);

    // Load Team Members when project changes or team menu opens
    useEffect(() => {
        if (!currentProjectId || !isTeamMenuOpen) return;

        const loadMembers = async () => {
            const { data } = await supabase
                .from('project_members')
                .select('user_id, role, users:user_id(email)')
                .eq('project_id', currentProjectId);

            if (data) {
                interface MemberData {
                    user_id: string;
                    users: { email: string } | { email: string }[];
                    role: string;
                }
                const members = data.map((m: MemberData) => ({
                    id: m.user_id,
                    email: Array.isArray(m.users) ? m.users[0]?.email : m.users?.email || '',
                    role: m.role as 'owner' | 'member'
                }));
                setTeamMembers(members);
            }
        };
        loadMembers();
    }, [currentProjectId, isTeamMenuOpen, supabase, setTeamMembers]);

    const handleCreateProject = async () => {
        if (!newProjectName.trim()) return;

        setSyncStatus('syncing');
        const newProjId = crypto.randomUUID();
        const newProject: Project = {
            id: newProjId,
            name: newProjectName.trim(),
            color: PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)],
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        try {
            await db.projects.add(newProject);
            setProjects((prev) => [...prev, newProject]);

            if (user) {
                await supabase.from('projects').insert({
                    id: newProject.id,
                    user_id: user.id,
                    name: newProject.name,
                    color: newProject.color,
                });

                // Add owner to project_members
                await supabase.from('project_members').insert({
                    project_id: newProject.id,
                    user_id: user.id,
                    role: 'owner'
                });
            }

            setCurrentProjectId(newProject.id);
            setExpandedProject(newProject.id);
            setNewProjectName('');
            setIsCreating(false);
            setSyncStatus('saved');
            setTimeout(() => setSyncStatus('ready'), 2000);
        } catch {
            console.error('Failed to create project');
            setSyncStatus('error');
        }
    };

    const handleCreateSubmenu = async () => {
        if (!newSubmenuName.trim() || !isCreatingSubmenu || !user) return;

        setSyncStatus('syncing');
        const newSub: Submenu = {
            id: crypto.randomUUID(),
            projectId: isCreatingSubmenu,
            userId: user.id,
            name: newSubmenuName.trim(),
            type: newSubmenuType,
            order: (submenus[isCreatingSubmenu]?.length || 0),
            createdAt: new Date(),
            updatedAt: new Date()
        };

        try {
            await db.submenus.add(newSub);
            setSubmenus(prev => ({
                ...prev,
                [isCreatingSubmenu]: [...(prev[isCreatingSubmenu] || []), newSub]
            }));

            await supabase.from('submenus').insert({
                id: newSub.id,
                project_id: newSub.projectId,
                user_id: newSub.userId,
                name: newSub.name,
                type: newSub.type,
                order: newSub.order
            });

            setNewSubmenuName('');
            setIsCreatingSubmenu(null);
            setSyncStatus('saved');
            setTimeout(() => setSyncStatus('ready'), 2000);
        } catch {
            setSyncStatus('error');
        }
    };

    const handleSearchUsers = async (val: string) => {
        setMemberSearch(val);
        if (val.length < 3) return setSearchResults([]);

        const { data } = await supabase
            .from('profiles') // Assuming profiles table exists for public info, otherwise use a custom RPC or carefully queried auth.users
            .select('id, email')
            .ilike('email', `%${val}%`)
            .limit(5);

        if (data) setSearchResults(data);
    };

    const handleAddMember = async (memberId: string) => {
        if (!currentProjectId) return;
        setSyncStatus('syncing');
        try {
            await supabase.from('project_members').insert({
                project_id: currentProjectId,
                user_id: memberId,
                role: 'member'
            });
            // Refresh members
            setIsTeamMenuOpen(currentProjectId);
            setSyncStatus('saved');
        } catch {
            setSyncStatus('error');
        }
    };

    const handleRemoveMember = async (memberId: string) => {
        if (!currentProjectId) return;
        setSyncStatus('syncing');
        try {
            await supabase.from('project_members').delete()
                .eq('project_id', currentProjectId)
                .eq('user_id', memberId);
            // Refresh members
            setIsTeamMenuOpen(currentProjectId);
            setSyncStatus('saved');
        } catch {
            setSyncStatus('error');
        }
    };

    const handleSelectProject = (projectId: string, submenu?: Submenu) => {
        setCurrentProjectId(projectId);
        if (submenu) {
            setSidebarView(submenu.type === 'canvas' ? 'canvas' : 'todos');
            setCurrentViewId(submenu.id);
        } else {
            setExpandedProject(expandedProject === projectId ? null : projectId);
        }
    };

    return (
        <>
            {/* Toggle Button */}
            <motion.button
                className={cn(
                    "absolute top-6 z-50 p-2 rounded-lg bg-white/80 dark:bg-stone-900/80 backdrop-blur-md border border-slate-200 dark:border-white/10 shadow-sm transition-colors hover:bg-white dark:hover:bg-stone-800",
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
                        className="absolute top-0 left-0 h-full w-[240px] bg-white/80 dark:bg-stone-900/80 backdrop-blur-xl border-r border-slate-200 dark:border-white/10 shadow-xl z-40 flex flex-col pt-16 pb-4 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center gap-3 mb-4 px-4">
                            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-sm">S</span>
                            </div>
                            <span className="font-semibold text-slate-800 dark:text-white">Sophia</span>
                            {user && (
                                <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 text-[10px] font-bold uppercase tracking-wider border border-indigo-500/20">
                                    Pro
                                </span>
                            )}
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
                                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-stone-950 text-slate-800 dark:text-white"
                                            autoFocus
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Project List */}
                            <div className="space-y-0.5">
                                {projects.map((project) => (
                                    <div key={project.id} className="group/project">
                                        {/* Project Header */}
                                        <div className="relative">
                                            <button
                                                onClick={() => handleSelectProject(project.id)}
                                                className={cn(
                                                    "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm transition-all",
                                                    currentProjectId === project.id
                                                        ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400"
                                                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                                                )}
                                            >
                                                <div
                                                    className="w-3 h-3 rounded-sm shrink-0"
                                                    style={{ backgroundColor: project.color }}
                                                />
                                                <span className="flex-1 text-left truncate font-medium">{project.name}</span>
                                                <div className="flex items-center gap-1 opacity-0 group-hover/project:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setIsTeamMenuOpen(project.id); }}
                                                        className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded"
                                                        title="Team Members"
                                                    >
                                                        <Users size={12} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setIsCreatingSubmenu(project.id); }}
                                                        className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded"
                                                        title="Add Submenu"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                                <ChevronDown
                                                    size={14}
                                                    className={cn(
                                                        "transition-transform text-slate-400",
                                                        expandedProject === project.id && "rotate-180"
                                                    )}
                                                />
                                            </button>
                                        </div>

                                        {/* Submenu Creation Input */}
                                        {isCreatingSubmenu === project.id && (
                                            <div className="ml-6 mt-1 mb-2 p-2 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/10">
                                                <input
                                                    type="text"
                                                    value={newSubmenuName}
                                                    onChange={(e) => setNewSubmenuName(e.target.value)}
                                                    placeholder="Submenu name..."
                                                    className="w-full px-2 py-1 text-xs rounded border bg-white dark:bg-stone-900 mb-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                    autoFocus
                                                />
                                                <div className="flex items-center justify-between">
                                                    <div className="flex gap-1">
                                                        <button
                                                            onClick={() => setNewSubmenuType('canvas')}
                                                            className={cn("p-1 rounded text-[10px]", newSubmenuType === 'canvas' ? "bg-indigo-500 text-white" : "bg-slate-200 dark:bg-white/10")}
                                                        >
                                                            Canvas
                                                        </button>
                                                        <button
                                                            onClick={() => setNewSubmenuType('todos')}
                                                            className={cn("p-1 rounded text-[10px]", newSubmenuType === 'todos' ? "bg-indigo-500 text-white" : "bg-slate-200 dark:bg-white/10")}
                                                        >
                                                            Todos
                                                        </button>
                                                    </div>
                                                    <div className="flex gap-1">
                                                        <button onClick={() => setIsCreatingSubmenu(null)} className="p-1 text-[10px] text-slate-400">Cancel</button>
                                                        <button onClick={handleCreateSubmenu} className="p-1 text-[10px] bg-emerald-500 text-white rounded">Create</button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Submenus */}
                                        <AnimatePresence>
                                            {expandedProject === project.id && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="ml-6 mt-0.5 space-y-0.5 overflow-hidden"
                                                >
                                                    {(submenus[project.id] || []).map((sub) => (
                                                        <button
                                                            key={sub.id}
                                                            onClick={() => handleSelectProject(project.id, sub)}
                                                            className={cn(
                                                                "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all",
                                                                currentProjectId === project.id && currentViewId === sub.id
                                                                    ? "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white"
                                                                    : "text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
                                                            )}
                                                        >
                                                            {sub.type === 'canvas' ? <Palette size={12} /> : <CheckSquare size={12} />}
                                                            {sub.name}
                                                        </button>
                                                    ))}
                                                    {(!submenus[project.id] || submenus[project.id].length === 0) && (
                                                        <p className="text-[10px] text-slate-400 py-1 italic">No submenus yet</p>
                                                    )}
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
                            {user && (
                                <div className="px-3 py-2 flex items-center gap-2 mb-2">
                                    <div className="w-8 h-8 rounded-full bg-stone-900 dark:bg-indigo-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                                        {user.email?.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-stone-900 dark:text-white truncate">{user.email}</p>
                                        <button
                                            onClick={signOut}
                                            className="text-[10px] text-stone-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                                        >
                                            <LogOut size={10} />
                                            Sign out
                                        </button>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={toggleDarkMode}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-left"
                            >
                                {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                                {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                            </button>
                            <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-left">
                                <Settings size={16} />
                                Settings
                            </button>

                            {/* Sync Status Badge */}
                            <div className="px-3 py-2 flex items-center justify-between border-t border-slate-100 dark:border-white/5 mt-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sync Status</span>
                                <div className="flex items-center gap-1.5">
                                    {syncStatus === 'syncing' && <RefreshCw size={12} className="text-indigo-500 animate-spin" />}
                                    {syncStatus === 'saved' && <CheckCircle size={12} className="text-emerald-500" />}
                                    {syncStatus === 'error' && <CloudOff size={12} className="text-red-500" />}
                                    {syncStatus === 'ready' && <Cloud size={12} className="text-slate-300 dark:text-slate-600" />}
                                    <span className={cn(
                                        "text-[10px] font-medium",
                                        syncStatus === 'syncing' && "text-indigo-500",
                                        syncStatus === 'saved' && "text-emerald-500",
                                        syncStatus === 'error' && "text-red-500",
                                        syncStatus === 'ready' && "text-slate-400"
                                    )}>
                                        {syncStatus === 'ready' ? 'Cloud Synced' : syncStatus.charAt(0).toUpperCase() + syncStatus.slice(1)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Team Management Modal */}
            <AnimatePresence>
                {isTeamMenuOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-md bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden"
                        >
                            <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
                                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    <Users size={18} className="text-indigo-500" />
                                    Team Members
                                </h3>
                                <button onClick={() => setIsTeamMenuOpen(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-white/10 rounded">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-4 space-y-4">
                                {/* Search */}
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input
                                        type="text"
                                        value={memberSearch}
                                        onChange={(e) => handleSearchUsers(e.target.value)}
                                        placeholder="Add member by email..."
                                        className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                    {searchResults.length > 0 && (
                                        <div className="absolute top-full left-0 w-full mt-1 bg-white dark:bg-stone-800 border border-slate-200 dark:border-white/10 rounded-xl shadow-xl z-10 overflow-hidden">
                                            {searchResults.map(res => (
                                                <button
                                                    key={res.id}
                                                    onClick={() => handleAddMember(res.id)}
                                                    className="w-full px-4 py-2 text-left text-sm hover:bg-indigo-50 dark:hover:bg-indigo-500/10 flex items-center justify-between"
                                                >
                                                    <span>{res.email}</span>
                                                    <UserPlus size={14} className="text-indigo-500" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Members List */}
                                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                                    {teamMembers.map(member => (
                                        <div key={member.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-stone-800 flex items-center justify-center text-[10px] font-bold">
                                                    {member.email.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-slate-800 dark:text-white">{member.email}</p>
                                                    <p className="text-[10px] text-slate-400 capitalize">{member.role}</p>
                                                </div>
                                            </div>
                                            {member.role !== 'owner' && user?.id !== member.id && (
                                                <button
                                                    onClick={() => handleRemoveMember(member.id)}
                                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}

