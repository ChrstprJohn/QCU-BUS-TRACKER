interface LocationButtonProps {
    hasLocation: boolean;
    isLoading: boolean;
    onClick: () => void;
    className?: string;
}

export function LocationButton({
    hasLocation,
    isLoading,
    onClick,
    className = '',
}: LocationButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={isLoading}
            className={`
                w-10 h-10 bg-white rounded-lg shadow-md
                flex items-center justify-center
                hover:bg-slate-50 active:bg-slate-100
                transition-colors duration-200
                disabled:opacity-50 disabled:cursor-not-allowed
                border border-slate-200
                ${hasLocation ? 'text-blue-600' : 'text-slate-500'}
                ${className}
            `}
            title={hasLocation ? 'Center on my location' : 'Find my location'}
        >
            {isLoading ? (
                <span className='animate-spin text-lg'>⏳</span>
            ) : (
                <span className='text-lg'>{hasLocation ? '📍' : '🎯'}</span>
            )}
        </button>
    );
}
