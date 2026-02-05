"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, Minus } from 'lucide-react';
import { useSophiaStore } from '@/stores/useSophiaStore';
import { useAuth } from '@/components/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import DOMPurify from 'dompurify';
import { LIMITS } from '@/lib/constants';

interface Message {
    id: string;
    user_id: string;
    text: string;
    created_at: string;
    user_email?: string;
}

export function CollaborativeChat() {
    const { isChatOpen, setIsChatOpen, currentProjectId, teamMembers } = useSophiaStore();
    const { user } = useAuth();
    const supabase = createClient();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
    const scrollRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [_page, _setPage] = useState(0);

    // 1. Load messages and setup Real-time
    useEffect(() => {
        if (!currentProjectId || !user) return;

        // Fetch initial messages with pagination
        const fetchMessages = async (pageNum: number = 0) => {
            const { data } = await supabase
                .from('messages')
                .select('*')
                .eq('project_id', currentProjectId)
                .order('created_at', { ascending: false })
                .range(pageNum * LIMITS.MESSAGE_PAGE_SIZE, (pageNum + 1) * LIMITS.MESSAGE_PAGE_SIZE - 1);

            if (data) {
                const sanitizedMessages = data.map(msg => ({
                    ...msg,
                    text: DOMPurify.sanitize(msg.text, { ALLOWED_TAGS: ['p', 'strong', 'em', 'u', 'a', 'br'], ALLOWED_ATTR: ['href'] })
                }));
                setMessages(prev => [...sanitizedMessages, ...prev]);
            }
        };

        fetchMessages();

        // Setup Subscription
        const channel = supabase.channel(`project_chat:${currentProjectId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `project_id=eq.${currentProjectId}`
            }, (payload) => {
                const newMessage = payload.new as Message;
                setMessages(prev => [...prev, newMessage]);
            })
            .on('broadcast', { event: 'typing' }, ({ payload }) => {
                setTypingUsers(prev => {
                    const next = { ...prev };
                    if (payload.isTyping) next[payload.userId] = payload.email;
                    else delete next[payload.userId];
                    return next;
                });
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [currentProjectId, user, supabase]);

    // 2. Auto-scroll
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, typingUsers]);

        // 3. Handle Send
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || !currentProjectId) return;

        const text = DOMPurify.sanitize(newMessage.trim(), { ALLOWED_TAGS: ['p', 'strong', 'em', 'u', 'a', 'br'], ALLOWED_ATTR: ['href'] });
        if (text.length > LIMITS.MAX_MESSAGE_TEXT) {
            alert('Message too long. Maximum 5000 characters.');
            return;
        }
        setNewMessage('');
        handleTyping(false);

        await supabase.from('messages').insert({
            user_id: user.id,
            project_id: currentProjectId,
            text
        });
    };

    // 4. Typing Indicator
    const handleTyping = (typing: boolean) => {
        if (!currentProjectId || !user) return;

        supabase.channel(`project_chat:${currentProjectId}`).send({
            type: 'broadcast',
            event: 'typing',
            payload: { userId: user.id, email: user.email, isTyping: typing }
        });
    };

    const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewMessage(e.target.value);
        if (!isTyping) {
            setIsTyping(true);
            handleTyping(true);
        }

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            handleTyping(false);
        }, 2000);
    };

    // 5. Visibility Logic
    const isCollaborative = teamMembers.length > 1;

    if (!currentProjectId || !isCollaborative) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
            <AnimatePresence>
                {isChatOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="w-80 h-[450px] bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 flex flex-col overflow-hidden mb-4 backdrop-blur-xl"
                    >
                        {/* Header */}
                        <div className="p-4 bg-slate-50 dark:bg-stone-800/50 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Project Chat</h3>
                            </div>
                            <button
                                onClick={() => setIsChatOpen(false)}
                                className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg transition-colors text-slate-400"
                            >
                                <Minus size={16} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                            {messages.map((msg) => {
                                const isMe = msg.user_id === user?.id;
                                return (
                                    <div key={msg.id} className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                                    <div className={cn(
                                            "max-w-[80%] px-3 py-2 rounded-2xl text-sm shadow-sm",
                                            isMe
                                                ? "bg-stone-900 text-white rounded-tr-none"
                                                : "bg-slate-100 dark:bg-stone-800 text-slate-800 dark:text-slate-200 rounded-tl-none"
                                        )}>
                                            {DOMPurify.sanitize(msg.text, { ALLOWED_TAGS: ['p', 'strong', 'em', 'u', 'a', 'br'], ALLOWED_ATTR: ['href'] })}
                                        </div>
                                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                                            {isMe ? 'You' : (msg.user_email || 'User')} • {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                                        </span>
                                    </div>
                                );
                            })}

                            {/* Typing Indicators */}
                            {Object.entries(typingUsers).map(([id, email]) => (
                                <div key={id} className="flex items-center gap-2 text-[10px] text-slate-400 italic">
                                    <div className="flex gap-1">
                                        <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" />
                                        <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                                        <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                                    </div>
                                    <span>{email.split('@')[0]} is typing...</span>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-stone-900/50">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={onInputChange}
                                    placeholder="Type a message..."
                                    className="w-full bg-white dark:bg-stone-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400 dark:focus:ring-white/20 transition-all text-slate-800 dark:text-white"
                                />
                                <button
                                    type="submit"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Toggle Button */}
            {!isChatOpen && (
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsChatOpen(true)}
                    className="p-4 bg-stone-900 dark:bg-indigo-600 text-white rounded-full shadow-2xl hover:shadow-indigo-500/20 transition-all flex items-center justify-center relative group"
                >
                    <MessageSquare size={24} />
                    <span className="absolute -top-1 right-1 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-stone-900 rounded-full" />
                </motion.button>
            )}
        </div>
    );
}
