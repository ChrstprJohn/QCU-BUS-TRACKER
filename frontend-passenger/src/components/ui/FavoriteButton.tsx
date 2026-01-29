interface FavoriteButtonProps {
    isFavorite: boolean;
    onClick: () => void;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const SIZES = {
    sm: 'w-6 h-6 text-sm',
    md: 'w-8 h-8 text-base',
    lg: 'w-10 h-10 text-lg',
};

export function FavoriteButton({
    isFavorite,
    onClick,
    size = 'md',
    className = '',
}: FavoriteButtonProps) {
    return (
        <button
            onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onClick();
            }}
            className={`
                ${SIZES[size]}
                flex items-center justify-center rounded-full
                transition-all duration-200
                ${
                    isFavorite
                        ? 'text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100'
                        : 'text-slate-400 hover:text-red-500 bg-slate-100 hover:bg-red-50'
                }
                ${className}
            `}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
            <span
                className={`transform transition-transform ${isFavorite ? 'scale-110' : 'scale-100'}`}
            >
                {isFavorite ? '❤️' : '🤍'}
            </span>
        </button>
    );
}
