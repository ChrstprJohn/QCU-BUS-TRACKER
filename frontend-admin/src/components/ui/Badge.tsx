interface BadgeProps {
    variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
    children: React.ReactNode;
    className?: string;
    size?: 'sm' | 'md';
}

export function Badge({ variant = 'neutral', children, className = '', size = 'md' }: BadgeProps) {
    const variantClasses = {
        success: 'bg-green-100 text-green-700 border-green-200',
        warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        danger: 'bg-red-100 text-red-700 border-red-200',
        info: 'bg-blue-100 text-blue-700 border-blue-200',
        neutral: 'bg-gray-100 text-gray-600 border-gray-200',
    };

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-2.5 py-1 text-xs',
    };

    return (
        <span
            className={`inline-flex items-center font-medium rounded-full border ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        >
            {children}
        </span>
    );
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
