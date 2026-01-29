import { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    elevated?: boolean;
    onClick?: () => void;
    active?: boolean;
}

export function Card({
    children,
    className = '',
    elevated = false,
    onClick,
    active = false,
}: CardProps) {
    const baseStyles = 'bg-white rounded-xl border border-slate-100 overflow-hidden';
    const shadowStyles = elevated ? 'shadow-lg shadow-slate-200/50' : 'shadow-sm';
    const interactiveStyles = onClick
        ? 'cursor-pointer hover:shadow-md hover:border-slate-200 transition-all duration-200'
        : '';
    const activeStyles = active ? 'ring-2 ring-govt-blue ring-offset-2' : '';

    return (
        <div
            className={`${baseStyles} ${shadowStyles} ${interactiveStyles} ${activeStyles} ${className}`}
            onClick={onClick}
        >
            {children}
        </div>
    );
}

export function CardHeader({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return <div className={`px-5 py-4 border-b border-slate-100 ${className}`}>{children}</div>;
}

export function CardBody({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return <div className={`px-5 py-4 ${className}`}>{children}</div>;
}

export function CardFooter({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={`px-5 py-4 border-t border-slate-100 bg-slate-50/50 ${className}`}>
            {children}
        </div>
    );
}
