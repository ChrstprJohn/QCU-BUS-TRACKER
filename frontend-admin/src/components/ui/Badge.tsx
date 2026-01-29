interface BadgeProps {
    variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
    children: React.ReactNode;
    className?: string;
}

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
    const variantClasses = {
        success: 'badge-success',
        warning: 'badge-warning',
        danger: 'badge-danger',
        info: 'badge-info',
        neutral: 'badge-neutral',
    };

    return <span className={`badge ${variantClasses[variant]} ${className}`}>{children}</span>;
}

interface ColorBadgeProps {
    color: string;
    label?: string;
    className?: string;
}

export function ColorBadge({ color, label, className = '' }: ColorBadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium ${className}`}
            style={{ backgroundColor: `${color}20`, color }}
        >
            <span
                className='w-2.5 h-2.5 rounded-full'
                style={{ backgroundColor: color }}
            />
            {label}
        </span>
    );
}

export default Badge;
