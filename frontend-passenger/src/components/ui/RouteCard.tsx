import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { FavoriteButton } from './FavoriteButton';
import { cn } from '../../lib/utils';

interface RouteCardProps {
    id: string;
    code: string;
    name: string;
    color: string;
    description?: string;
    isFavorite?: boolean;
    onToggleFavorite?: (id: string) => void;
    className?: string;
}

export function RouteCard({
    id,
    code,
    name,
    color,
    description,
    isFavorite = false,
    onToggleFavorite,
    className,
}: RouteCardProps) {
    return (
        <div
            className={cn(
                'group relative overflow-hidden rounded-2xl border border-slate-100 bg-white',
                'shadow-sm hover:shadow-lg hover:border-primary-200',
                'transition-all duration-300 hover:-translate-y-1',
                className,
            )}
        >
            {/* Decorative Top Bar with Route Color */}
            <div
                className='h-1.5 w-full'
                style={{ backgroundColor: color }}
            />

            <Link
                to={`/map?route=${id}`}
                className='block p-5'
            >
                {/* Header with Code */}
                <div className='flex items-start gap-3 mb-2'>
                    <div
                        className='w-3 h-10 rounded-full flex-shrink-0'
                        style={{ backgroundColor: color }}
                    />

                    <div className='flex-1 min-w-0'>
                        <p className='font-bold text-slate-900 group-hover:text-primary-600 transition-colors leading-tight'>
                            {code}
                        </p>
                        <p className='text-xs text-slate-500 uppercase tracking-wider mt-0.5'>
                            Route
                        </p>
                    </div>

                    {/* Arrow */}
                    <ChevronRight className='w-5 h-5 text-slate-400 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-0.5' />
                </div>

                {/* Route Info */}
                <div className='mb-3 pl-0'>
                    <p className='font-semibold text-slate-900 text-sm leading-tight'>{name}</p>
                    {description && (
                        <p className='text-xs text-slate-500 truncate mt-1'>{description}</p>
                    )}
                </div>

                {/* Status Indicator */}
                <div className='flex items-center gap-2 text-xs text-primary-600'>
                    <div className='w-1.5 h-1.5 rounded-full bg-primary-500' />
                    <span className='font-medium'>Available</span>
                </div>
            </Link>

            {/* Favorite Button */}
            {onToggleFavorite && (
                <div className='absolute top-3 right-3'>
                    <FavoriteButton
                        isFavorite={isFavorite}
                        onClick={() => onToggleFavorite(id)}
                        size='sm'
                    />
                </div>
            )}

            {/* Hover Gradient Overlay */}
            <div className='absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none bg-gradient-to-br from-primary-500 to-transparent' />
        </div>
    );
}
