import { Link } from 'react-router-dom';
import { FavoriteButton } from './FavoriteButton';

interface RouteCardProps {
    id: string;
    code: string;
    name: string;
    color: string;
    isFavorite?: boolean;
    onToggleFavorite?: (id: string) => void;
}

export function RouteCard({
    id,
    code,
    name,
    color,
    isFavorite = false,
    onToggleFavorite,
}: RouteCardProps) {
    return (
        <div className='route-card group relative'>
            <Link
                to={`/map?route=${id}`}
                className='flex items-center gap-3 flex-1'
            >
                <span
                    className='w-4 h-4 rounded-full flex-shrink-0 ring-2 ring-white shadow-sm'
                    style={{ backgroundColor: color }}
                />
                <div className='min-w-0 flex-1'>
                    <p className='font-semibold text-slate-800 group-hover:text-primary-600 transition-colors'>
                        {code}
                    </p>
                    <p className='text-small truncate'>{name}</p>
                </div>
                <span className='text-slate-400 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all'>
                    →
                </span>
            </Link>
            {onToggleFavorite && (
                <div className='absolute top-1/2 -translate-y-1/2 right-8'>
                    <FavoriteButton
                        isFavorite={isFavorite}
                        onClick={() => onToggleFavorite(id)}
                        size='sm'
                    />
                </div>
            )}
        </div>
    );
}
