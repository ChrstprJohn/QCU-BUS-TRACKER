import { Link } from 'react-router-dom';
import type { Route, FavoriteRoute } from '../../types';
import { FavoriteButton } from './FavoriteButton';

interface FavoriteRoutesProps {
    favoriteRoutes: FavoriteRoute[];
    routes: Route[];
    onRemoveFavorite: (routeId: string) => void;
}

export function FavoriteRoutes({ favoriteRoutes, routes, onRemoveFavorite }: FavoriteRoutesProps) {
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
        <div className='card overflow-hidden'>
            <div className='px-5 py-4 border-b border-slate-100 flex items-center gap-3'>
                <div className='w-10 h-10 rounded-full bg-red-100 flex items-center justify-center'>
                    <span className='text-lg'>❤️</span>
                </div>
                <div>
                    <h3 className='font-semibold text-slate-900'>Your Favorite Routes</h3>
                    <p className='text-small'>Quick access to your saved routes</p>
                </div>
            </div>
            <ul className='divide-y divide-slate-100'>
                {favoriteRoutesWithData.map((route) => (
                    <li
                        key={route.id}
                        className='relative'
                    >
                        <Link
                            to={`/map?route=${route.id}`}
                            className='flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors pr-14'
                        >
                            <span
                                className='w-4 h-4 rounded-full flex-shrink-0 ring-2 ring-white shadow-sm'
                                style={{ backgroundColor: route.color }}
                            />
                            <div className='flex-1 min-w-0'>
                                <p className='font-medium text-slate-800'>{route.code}</p>
                                <p className='text-small truncate'>{route.name}</p>
                            </div>
                            <span className='text-slate-400'>→</span>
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
