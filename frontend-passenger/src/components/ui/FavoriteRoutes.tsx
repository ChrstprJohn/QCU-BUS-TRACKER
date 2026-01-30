import { Link } from 'react-router-dom';
import { Heart, ChevronRight } from 'lucide-react';
import type { Route, FavoriteRoute } from '../../types';
import { FavoriteButton } from './FavoriteButton';
import { cn } from '../../lib/utils';

interface FavoriteRoutesProps {
    favoriteRoutes: FavoriteRoute[];
    routes: Route[];
    onRemoveFavorite: (routeId: string) => void;
    className?: string;
}

export function FavoriteRoutes({
    favoriteRoutes,
    routes,
    onRemoveFavorite,
    className,
}: FavoriteRoutesProps) {
    if (favoriteRoutes.length === 0) {
        return null;
    }

    // Get full route data for favorites
    const favoriteRoutesWithData = favoriteRoutes
        .map((fav) => routes.find((r) => r.id === fav.id))
        .filter((r): r is Route => r !== undefined);

    if (favoriteRoutesWithData.length === 0) {
        return null;
    }

    return (
        <div
            className={cn(
                'bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden',
                className,
            )}
        >
            <div className='px-5 py-4 border-b border-slate-100 flex items-center gap-3'>
                <div className='w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center'>
                    <Heart className='w-5 h-5 text-red-500 fill-red-500' />
                </div>
                <div>
                    <h3 className='font-semibold text-slate-900'>Your Favorite Routes</h3>
                    <p className='text-sm text-slate-500'>Quick access to your saved routes</p>
                </div>
            </div>
            <ul className='divide-y divide-slate-100'>
                {favoriteRoutesWithData.map((route) => (
                    <li
                        key={route.id}
                        className='relative group'
                    >
                        <Link
                            to={`/map?route=${route.id}`}
                            className='flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors pr-14'
                        >
                            <div
                                className='w-3 h-10 rounded-full flex-shrink-0'
                                style={{ backgroundColor: route.color }}
                            />
                            <div className='flex-1 min-w-0'>
                                <p className='font-medium text-slate-900 group-hover:text-primary-600 transition-colors'>
                                    {route.code}
                                </p>
                                <p className='text-sm text-slate-500 truncate'>{route.name}</p>
                            </div>
                            <ChevronRight className='w-5 h-5 text-slate-400 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all' />
                        </Link>
                        <div className='absolute right-4 top-1/2 -translate-y-1/2'>
                            <FavoriteButton
                                isFavorite={true}
                                onClick={() => onRemoveFavorite(route.id)}
                                size='sm'
                            />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
