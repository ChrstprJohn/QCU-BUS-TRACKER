import { useState } from 'react';
import { Map, ChevronDown, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Route } from '../../types';

interface MapLegendProps {
    routes: Route[];
    showRoutes: boolean;
    onToggleRoutes: () => void;
    selectedRouteId?: string | null;
    onSelectRoute?: (route: Route) => void;
    className?: string;
}

export function MapLegend({
    routes,
    showRoutes,
    onToggleRoutes,
    selectedRouteId,
    onSelectRoute,
    className,
}: MapLegendProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    if (routes.length === 0) {
        return null;
    }

    return (
        <div
            className={cn(
                'absolute top-4 right-4 z-20 bg-white rounded-xl shadow-lg overflow-hidden max-w-xs',
                className,
            )}
        >
            {/* Toggle Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className='w-full px-4 py-3 flex items-center justify-between text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors'
            >
                <div className='flex items-center gap-2'>
                    <Map className='w-4 h-4 text-slate-500' />
                    <span>Routes ({routes.length})</span>
                </div>
                <ChevronDown
                    className={cn(
                        'w-4 h-4 text-slate-400 transition-transform',
                        isExpanded && 'rotate-180',
                    )}
                />
            </button>

            {/* Route List */}
            {isExpanded && (
                <div className='border-t border-slate-100'>
                    {/* Show/Hide Toggle */}
                    <div className='px-4 py-2 bg-slate-50 border-b border-slate-100'>
                        <label className='flex items-center gap-2 cursor-pointer'>
                            <input
                                type='checkbox'
                                checked={showRoutes}
                                onChange={onToggleRoutes}
                                className='w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500'
                            />
                            <span className='text-sm text-slate-600'>Show routes on map</span>
                        </label>
                    </div>

                    {/* Route Items - Now Clickable */}
                    <div className='py-1 max-h-48 overflow-y-auto custom-scrollbar'>
                        {routes.map((route) => {
                            const isSelected = selectedRouteId === route.id;
                            return (
                                <button
                                    key={route.id}
                                    onClick={() => onSelectRoute?.(route)}
                                    className={cn(
                                        'w-full px-4 py-2 flex items-center gap-2 text-sm text-left',
                                        'transition-colors duration-150 border-l-4',
                                        isSelected
                                            ? 'bg-primary-50 border-primary-500'
                                            : 'hover:bg-slate-50 border-transparent',
                                    )}
                                >
                                    <div
                                        className='w-3 h-6 rounded-full flex-shrink-0'
                                        style={{ backgroundColor: route.color }}
                                    />
                                    <span
                                        className={cn(
                                            'font-medium',
                                            isSelected ? 'text-primary-700' : 'text-slate-600',
                                        )}
                                    >
                                        {route.code}
                                    </span>
                                    <span
                                        className={cn(
                                            'truncate',
                                            isSelected ? 'text-primary-600' : 'text-slate-500',
                                        )}
                                    >
                                        {route.name}
                                    </span>
                                    {isSelected && (
                                        <MapPin className='ml-auto w-4 h-4 text-primary-500' />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
