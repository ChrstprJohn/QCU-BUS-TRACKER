import { Link } from 'react-router-dom';
import { ChevronRight, Star } from 'lucide-react';
import { FavoriteButton } from './FavoriteButton';
import { cn } from '../../lib/utils';

interface FeaturedRouteCardProps {
    id: string;
    code: string;
    name: string;
    color: string;
    description?: string;
    isFavorite?: boolean;
    onToggleFavorite?: (id: string) => void;
    featured?: boolean;
    className?: string;
}

export function FeaturedRouteCard({
    id,
    code,
    name,
    color,
    description,
    isFavorite = false,
    onToggleFavorite,
    featured = false,
    className,
}: FeaturedRouteCardProps) {
    return (
        <div
            className={cn(
                'group relative overflow-hidden rounded-2xl border transition-all duration-300',
                featured
                    ? 'border-2 border-red-200 bg-gradient-to-br from-red-50 via-white to-rose-50 shadow-md hover:shadow-lg hover:border-red-300'
                    : 'border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-slate-200',
                className,
            )}
        >
            {/* Decorative Top Bar with Route Color */}
            <div
                className='h-1 w-full'
                style={{ backgroundColor: color }}
            />

            <Link
                to={`/map?route=${id}`}
                className='block p-5'
            >
                {/* Header with Star Badge if Featured */}
                <div className='flex items-start gap-3 mb-3'>
                    {featured && (
                        <div className='flex items-center justify-center w-7 h-7 rounded-lg bg-red-100 flex-shrink-0'>
                            <Star className='w-4 h-4 text-red-500 fill-red-500' />
                        </div>
                    )}
                    <div
                        className={cn('w-3 rounded-full flex-shrink-0', featured ? 'h-14' : 'h-10')}
                        style={{ backgroundColor: color }}
                    />

                    <div className='flex-1 min-w-0'>
                        <p className='font-bold text-lg text-slate-900 group-hover:text-primary-600 transition-colors leading-tight'>
                            {code}
                        </p>
                        <p className='text-xs text-slate-500 uppercase tracking-wider mt-0.5'>
                            Route
                        </p>
                    </div>

                    {/* Arrow */}
                    <ChevronRight className='w-5 h-5 text-slate-400 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-0.5' />
                </div>

                {/* Route Details */}
                <div className='mb-3'>
                    <p className='font-semibold text-slate-900 text-sm leading-tight'>{name}</p>
                    {description && (
                        <p className='text-xs text-slate-500 truncate mt-1'>{description}</p>
                    )}
                </div>

                {/* Route Stats or CTA */}
                <div
                    className={cn(
                        'flex items-center gap-2 text-xs',
                        featured ? 'text-red-600' : 'text-primary-600',
                    )}
                >
                    <div className='w-1.5 h-1.5 rounded-full bg-current' />
                    <span className='font-medium'>{featured ? 'Your Favorite' : 'Available'}</span>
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
