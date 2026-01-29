interface OccupancyBarProps {
    current: number;
    max: number;
    showLabel?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

export function OccupancyBar({ current, max, showLabel = true, size = 'md' }: OccupancyBarProps) {
    const percentage = Math.min((current / max) * 100, 100);

    // Determine color based on percentage
    const getColor = () => {
        if (percentage >= 90) return 'bg-red-500';
        if (percentage >= 70) return 'bg-amber-500';
        return 'bg-emerald-500';
    };

    const getTextColor = () => {
        if (percentage >= 90) return 'text-red-600';
        if (percentage >= 70) return 'text-amber-600';
        return 'text-emerald-600';
    };

    const heights = {
        sm: 'h-1.5',
        md: 'h-2',
        lg: 'h-3',
    };

    return (
        <div className='w-full'>
            <div className={`${heights[size]} rounded-full bg-slate-200 overflow-hidden`}>
                <div
                    className={`h-full rounded-full ${getColor()} transition-all duration-500 ease-out`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
            {showLabel && (
                <div className='flex justify-between items-center mt-1'>
                    <span className={`text-xs font-medium ${getTextColor()}`}>
                        {current}/{max} passengers
                    </span>
                    <span className={`text-xs font-semibold ${getTextColor()}`}>
                        {Math.round(percentage)}%
                    </span>
                </div>
            )}
        </div>
    );
}

export function OccupancyBadge({ current, max }: { current: number; max: number }) {
    const percentage = (current / max) * 100;
    const isFull = percentage >= 100;

    const getStyles = () => {
        if (isFull) return 'bg-red-100 text-red-700 border-red-200';
        if (percentage >= 70) return 'bg-amber-100 text-amber-700 border-amber-200';
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    };

    return (
        <span
            className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-semibold border ${getStyles()}`}
        >
            {isFull ? '🚫 FULL' : `👥 ${current}/${max}`}
        </span>
    );
}
