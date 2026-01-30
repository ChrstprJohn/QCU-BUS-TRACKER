import { type ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface SectionProps {
    children: ReactNode;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
    id?: string;
}

interface SectionHeaderProps {
    title: string;
    subtitle?: string;
    className?: string;
    align?: 'left' | 'center';
}

const sizeStyles = {
    sm: 'py-8 md:py-12',
    md: 'py-12 md:py-16',
    lg: 'py-16 md:py-24',
};

export function Section({ children, className, size = 'md', id }: SectionProps) {
    return (
        <section
            id={id}
            className={cn(sizeStyles[size], className)}
        >
            {children}
        </section>
    );
}

export function SectionHeader({
    title,
    subtitle,
    className,
    align = 'center',
}: SectionHeaderProps) {
    return (
        <div
            className={cn(
                'max-w-2xl mb-10 md:mb-12',
                align === 'center' ? 'mx-auto text-center' : 'text-left',
                className,
            )}
        >
            <h2 className='text-2xl md:text-3xl font-bold text-slate-900 mb-3'>{title}</h2>
            {subtitle && <p className='text-lg text-slate-600'>{subtitle}</p>}
        </div>
    );
}
