import { Link } from 'react-router-dom';
import { MapPin, Navigation, ChevronRight, Map } from 'lucide-react';
import { formatWalkingDistance } from '../../hooks';
import { cn } from '../../lib/utils';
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
    className?: string;
}

export function NearbyRoutes({
    routes,
    isLoading = false,
    onRequestLocation,
    locationError,
    hasLocation,
    className,
}: NearbyRoutesProps) {
    // Show location request prompt if no location yet
    if (!hasLocation && !isLoading) {
        return (
            <div
                className={cn(
                    'bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center',
                    className,
                )}
            >
                <div className='w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-100 flex items-center justify-center'>
                    <MapPin className='w-8 h-8 text-primary-600' />
                </div>
                <h3 className='font-semibold text-lg text-slate-900 mb-2'>Find Routes Near You</h3>
                <p className='text-sm text-slate-500 mb-6'>
                    Enable location to see bus routes in your area
                </p>
                {locationError && <p className='text-sm text-red-500 mb-4'>{locationError}</p>}
                <button
                    onClick={onRequestLocation}
                    className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm bg-primary-600 text-white hover:bg-primary-700 transition-colors'
                >
                    <Navigation className='w-4 h-4' />
                    Enable Location
                </button>
            </div>
        );
    }

    // Loading state
    if (isLoading) {
        return (
            <div
                className={cn(
                    'bg-white rounded-2xl border border-slate-100 shadow-sm p-6',
                    className,
                )}
            >
                <div className='flex items-center gap-3 mb-4'>
                    <div className='w-10 h-10 bg-slate-200 rounded-full animate-pulse' />
                    <div className='h-6 w-32 bg-slate-200 rounded animate-pulse' />
                </div>
                <div className='space-y-3'>
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className='h-16 bg-slate-100 rounded-lg animate-pulse'
                        />
                    ))}
                </div>
            </div>
        );
    }

    // No nearby routes
    if (routes.length === 0) {
        return (
            <div
                className={cn(
                    'bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center',
                    className,
                )}
            >
                <div className='w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center'>
                    <Map className='w-8 h-8 text-slate-400' />
                </div>
                <h3 className='font-semibold text-lg text-slate-900 mb-2'>No Routes Nearby</h3>
                <p className='text-sm text-slate-500'>
                    There are no bus routes within 2km of your location
                </p>
            </div>
        );
    }

    // Show nearby routes
    return (
        <div
            className={cn(
                'bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden',
                className,
            )}
        >
            <div className='px-5 py-4 border-b border-slate-100 flex items-center gap-3'>
                <div className='w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center'>
                    <MapPin className='w-5 h-5 text-primary-600' />
                </div>
                <div>
                    <h3 className='font-semibold text-slate-900'>Routes Near You</h3>
                    <p className='text-sm text-slate-500'>Based on your current location</p>
                </div>
            </div>
            <ul className='divide-y divide-slate-100'>
                {routes.map((route) => (
                    <li key={route.id}>
                        <Link
                            to={`/map?route=${route.id}`}
                            className='flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors group'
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
                            <div className='flex items-center gap-1.5 text-sm'>
                                <MapPin className='w-4 h-4 text-slate-400' />
                                <span className='font-medium text-primary-600'>
                                    {formatWalkingDistance(route.distance)}
                                </span>
                            </div>
                            <ChevronRight className='w-5 h-5 text-slate-400 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all' />
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
