import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export const Badge = ({ className, variant = 'default', children, ...props }: BadgeProps) => {
    const variants = {
        default: 'bg-slate-500/20 text-slate-200 border-slate-500/30',
        success: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30',
        warning: 'bg-amber-500/20 text-amber-200 border-amber-500/30',
        error: 'bg-rose-500/20 text-rose-200 border-rose-500/30',
        info: 'bg-blue-500/20 text-blue-200 border-blue-500/30',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border backdrop-blur-sm',
                variants[variant],
                className
            )}
            {...props}
        >
            {children}
        </span>
    );
};
