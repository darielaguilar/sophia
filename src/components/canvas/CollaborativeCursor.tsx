"use client";

import React from 'react';
import { MousePointer2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface CursorProps {
    x: number;
    y: number;
    email: string;
    color: string;
}

export function CollaborativeCursor({ x, y, email, color }: CursorProps) {
    return (
        <motion.div
            className="absolute z-[1000] pointer-events-none"
            animate={{ x, y }}
            transition={{ type: "spring", stiffness: 500, damping: 50, mass: 0.5 }}
        >
            <MousePointer2
                size={20}
                fill={color}
                color="white"
                className="drop-shadow-sm"
            />
            <div
                className="ml-4 px-2 py-0.5 rounded-full text-[10px] font-bold text-white whitespace-nowrap shadow-sm"
                style={{ backgroundColor: color }}
            >
                {email.split('@')[0]}
            </div>
        </motion.div>
    );
}
