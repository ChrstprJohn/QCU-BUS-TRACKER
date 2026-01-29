import { formatETA } from '../../hooks';

interface ETABadgeProps {
    eta: number | null;
    isApproaching?: boolean;
    size?: 'sm' | 'md';
    className?: string;
}

export function ETABadge({
    eta,
    isApproaching = false,
    size = 'md',
    className = '',
}: ETABadgeProps) {
    const formattedETA = formatETA(eta);
    const isArriving = eta !== null && eta < 1;

    let bgColor = 'bg-slate-100 text-slate-600';
    let pulse = false;

    if (isArriving || isApproaching) {
        bgColor = 'bg-emerald-100 text-emerald-700';
        pulse = true;
    } else if (eta !== null && eta <= 5) {
        bgColor = 'bg-amber-100 text-amber-700';
    }

    const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

    return (
        <span
            className={`
                inline-flex items-center gap-1 rounded-full font-medium
                ${bgColor}
                ${sizeClasses}
                ${pulse ? 'animate-pulse-soft' : ''}
                ${className}
            `}
        >
            {isArriving ? (
                <>
                    <span>🚌</span>
                    <span>Arriving</span>
                </>
            ) : (
                <>
                    <span>⏱️</span>
                    <span>{formattedETA}</span>
                </>
            )}
        </span>
    );
}

interface DistanceBadgeProps {
    distance: number | null; // in km
    className?: string;
}

export function DistanceBadge({ distance, className = '' }: DistanceBadgeProps) {
    if (distance === null) {
        return null;
    }

    const formattedDistance =
        distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`;

    return (
        <span
            className={`
                inline-flex items-center gap-1 text-xs px-2 py-0.5
                rounded-full bg-blue-100 text-blue-700 font-medium
                ${className}
            `}
        >
            <span>📍</span>
            <span>{formattedDistance}</span>
        </span>
    );
}
