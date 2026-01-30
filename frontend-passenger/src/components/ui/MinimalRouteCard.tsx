import { Link } from 'react-router-dom';
import { FavoriteButton } from './FavoriteButton';
import { cn } from '../../lib/utils';

interface MinimalRouteCardProps {
    id: string;
    code: string;
    name: string;
    color: string;
    isFavorite?: boolean;
    onToggleFavorite?: (id: string) => void;
    className?: string;
}

export function MinimalRouteCard({
    id,
    code,
    name,
    color,
    isFavorite = false,
    onToggleFavorite,
    className,
}: MinimalRouteCardProps) {
    return (
        <Link
            to={`/map?route=${id}`}
            className={cn(
                'group relative flex items-center gap-3 px-4 py-3 rounded-xl',
                'border border-slate-200 bg-white',
                'hover:bg-slate-50 transition-colors duration-200',
                'hover:border-slate-300',
                className,
            )}
        >
            {/* Route Color Icon Circle */}
            <div
                className='w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-white text-sm'
                style={{ backgroundColor: color }}
            >
                {code.substring(0, 1)}
            </div>

            {/* Route Info */}
            <div className='flex-1 min-w-0'>
                <p className='font-semibold text-slate-900 text-sm group-hover:text-primary-600 transition-colors truncate'>
                    {code}
                </p>
                <p className='text-xs text-slate-500 truncate'>{name}</p>
            </div>

            {/* Favorite Button */}
            {onToggleFavorite && (
                <div
                    className='flex-shrink-0'
                    onClick={(e) => {
                        e.preventDefault();
                        onToggleFavorite(id);
                    }}
                >
                    <FavoriteButton
                        isFavorite={isFavorite}
                        onClick={() => onToggleFavorite(id)}
                        size='sm'
                    />
                </div>
            )}
        </Link>
    );
}
