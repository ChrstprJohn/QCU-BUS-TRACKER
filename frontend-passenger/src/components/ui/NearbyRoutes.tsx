import { Link } from 'react-router-dom';
import { formatWalkingDistance } from '../../hooks';
import type { Route } from '../../types';

interface NearbyRoute extends Route {
    distance: number;
}

interface NearbyRoutesProps {
    routes: NearbyRoute[];
    isLoading?: boolean;
    onRequestLocation?: () => void;
    locationError?: string | null;
    hasLocation: boolean;
}

export function NearbyRoutes({
    routes,
    isLoading = false,
    onRequestLocation,
    locationError,
    hasLocation,
}: NearbyRoutesProps) {
    // Show location request prompt if no location yet
    if (!hasLocation && !isLoading) {
        return (
            <div className='card p-6 text-center'>
                <div className='w-14 h-14 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center'>
                    <span className='text-2xl'>📍</span>
                </div>
                <h3 className='font-semibold text-slate-900 mb-2'>Find Routes Near You</h3>
                <p className='text-small mb-4'>Enable location to see bus routes in your area</p>
                {locationError && <p className='text-sm text-red-500 mb-4'>{locationError}</p>}
                <button
                    onClick={onRequestLocation}
                    className='btn-primary'
                >
                    <span>📍</span>
                    Enable Location
                </button>
            </div>
        );
    }

    // Loading state
    if (isLoading) {
        return (
            <div className='card p-6'>
                <div className='flex items-center gap-3 mb-4'>
                    <div className='skeleton w-10 h-10 rounded-full' />
                    <div className='skeleton-title' />
                </div>
                <div className='space-y-3'>
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className='skeleton h-16 rounded-lg'
                        />
                    ))}
                </div>
            </div>
        );
    }

    // No nearby routes
    if (routes.length === 0) {
        return (
            <div className='card p-6 text-center'>
                <div className='w-14 h-14 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center'>
                    <span className='text-2xl'>🗺️</span>
                </div>
                <h3 className='font-semibold text-slate-900 mb-2'>No Routes Nearby</h3>
                <p className='text-small'>There are no bus routes within 2km of your location</p>
            </div>
        );
    }

    // Show nearby routes
    return (
        <div className='card overflow-hidden'>
            <div className='px-5 py-4 border-b border-slate-100 flex items-center gap-3'>
                <div className='w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center'>
                    <span className='text-lg'>📍</span>
                </div>
                <div>
                    <h3 className='font-semibold text-slate-900'>Routes Near You</h3>
                    <p className='text-small'>Based on your current location</p>
                </div>
            </div>
            <ul className='divide-y divide-slate-100'>
                {routes.map((route) => (
                    <li key={route.id}>
                        <Link
                            to={`/map?route=${route.id}`}
                            className='flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors'
                        >
                            <span
                                className='w-4 h-4 rounded-full flex-shrink-0 ring-2 ring-white shadow-sm'
                                style={{ backgroundColor: route.color }}
                            />
                            <div className='flex-1 min-w-0'>
                                <p className='font-medium text-slate-800'>{route.code}</p>
                                <p className='text-small truncate'>{route.name}</p>
                            </div>
                            <div className='flex items-center gap-2 text-small'>
                                <span className='text-slate-400'>📍</span>
                                <span className='font-medium text-primary-600'>
                                    {formatWalkingDistance(route.distance)}
                                </span>
                            </div>
                            <span className='text-slate-400'>→</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
