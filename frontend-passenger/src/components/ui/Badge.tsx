import { ReactNode } from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
    children: ReactNode;
    variant?: BadgeVariant;
    pulse?: boolean;
    className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    neutral: 'bg-slate-100 text-slate-600',
};

export function Badge({
    children,
    variant = 'neutral',
    pulse = false,
    className = '',
}: BadgeProps) {
    return (
        <span
            className={`
                inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full 
                text-xs font-medium
                ${variantStyles[variant]}
                ${pulse ? 'animate-pulse' : ''}
                ${className}
            `}
        >
            {children}
        </span>
    );
}

export function StatusDot({
    variant = 'neutral',
    pulse = false,
}: {
    variant?: BadgeVariant;
    pulse?: boolean;
}) {
    const dotColors: Record<BadgeVariant, string> = {
        success: 'bg-emerald-500',
        warning: 'bg-amber-500',
        danger: 'bg-red-500',
        info: 'bg-blue-500',
        neutral: 'bg-slate-400',
    };

    return (
        <span
            className={`
                inline-block w-2 h-2 rounded-full
                ${dotColors[variant]}
                ${pulse ? 'animate-pulse' : ''}
            `}
        />
    );
}
