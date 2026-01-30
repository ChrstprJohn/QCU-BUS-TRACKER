import { useState } from 'react';
import { Bus, X, ChevronRight, Users } from 'lucide-react';
import { StatusDot } from '../ui';
import { cn } from '../../lib/utils';
import type { Route, BusData } from '../../types';

interface ETAData {
    eta: number | null;
    distance: number | null;
}

interface BusSidebarProps {
    buses: BusData[];
    selectedBusId: string | null;
    onSelectBus: (busId: string) => void;
    isConnected: boolean;
    onClose?: () => void;
    className?: string;
    // Route filter props
    routes?: Route[];
    selectedRouteId?: string | null;
    onSelectRoute?: (routeId: string | null) => void;
    // ETA data
    busETAs?: Map<string, ETAData>;
}

export function BusSidebar({
    buses,
    selectedBusId,
    onSelectBus,
    isConnected,
    onClose,
    className,
    routes = [],
    selectedRouteId,
    onSelectRoute,
    busETAs,
}: BusSidebarProps) {
    const [showRouteList, setShowRouteList] = useState(false);
    const activeBuses = buses.filter((bus) => bus.isTracking && bus.lat && bus.lng);
    const selectedRoute = routes.find((r) => r.id === selectedRouteId);

    // Get total active buses count (across all routes)
    const totalActiveBuses = buses.filter((bus) => bus.isTracking && bus.lat && bus.lng).length;

    // Count buses per route
    const getBusCountForRoute = (routeId: string) => {
        return buses.filter(
            (bus) => bus.routeId === routeId && bus.isTracking && bus.lat && bus.lng,
        ).length;
    };

    // Filter buses to show based on selected route
    const displayedBuses = selectedRouteId
        ? activeBuses.filter((bus) => bus.routeId === selectedRouteId)
        : activeBuses;

    // Route selection view
    if (showRouteList) {
        return (
            <aside
                className={cn(
                    'bg-white border-r border-slate-200 flex flex-col h-full w-80 lg:w-96 flex-shrink-0',
                    className,
                )}
            >
                {/* Header */}
                <div className='px-4 py-3 border-b border-slate-200 bg-slate-50'>
                    <div className='flex items-center gap-3'>
                        <button
                            onClick={() => setShowRouteList(false)}
                            className='p-1.5 -ml-1.5 rounded-lg hover:bg-slate-200 transition-colors'
                        >
                            <ChevronRight className='w-5 h-5 text-slate-600 rotate-180' />
                        </button>
                        <h2 className='text-base font-semibold text-slate-900'>Select Route</h2>
                    </div>
                </div>

                {/* Route Options */}
                <div className='flex-1 overflow-y-auto'>
                    {/* All Buses Option */}
                    <button
                        onClick={() => {
                            onSelectRoute?.(null);
                            setShowRouteList(false);
                        }}
                        className={cn(
                            'w-full px-4 py-3.5 flex items-center gap-3 border-b border-slate-100 transition-colors',
                            !selectedRouteId ? 'bg-primary-50' : 'hover:bg-slate-50',
                        )}
                    >
                        <div className='w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center'>
                            <Bus className='w-5 h-5 text-white' />
                        </div>
                        <div className='flex-1 text-left'>
                            <p
                                className={cn(
                                    'font-medium',
                                    !selectedRouteId ? 'text-primary-700' : 'text-slate-900',
                                )}
                            >
                                All Buses
                            </p>
                        </div>
                        <span className='text-sm font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full'>
                            {totalActiveBuses}
                        </span>
                    </button>

                    {/* Routes */}
                    {routes.map((route) => {
                        const busCount = getBusCountForRoute(route.id);
                        const isSelected = selectedRouteId === route.id;

                        return (
                            <button
                                key={route.id}
                                onClick={() => {
                                    onSelectRoute?.(route.id);
                                    setShowRouteList(false);
                                }}
                                className={cn(
                                    'w-full px-4 py-3.5 flex items-center gap-3 border-b border-slate-100 transition-colors',
                                    isSelected ? 'bg-primary-50' : 'hover:bg-slate-50',
                                )}
                            >
                                <div
                                    className='w-10 h-10 rounded-full flex items-center justify-center'
                                    style={{ backgroundColor: route.color }}
                                >
                                    <span className='text-white font-bold text-xs'>
                                        {route.code.slice(0, 3)}
                                    </span>
                                </div>
                                <div className='flex-1 text-left min-w-0'>
                                    <p
                                        className={cn(
                                            'font-medium truncate',
                                            isSelected ? 'text-primary-700' : 'text-slate-900',
                                        )}
                                    >
                                        {route.name}
                                    </p>
                                    <p className='text-xs text-slate-500'>{route.code}</p>
                                </div>
                                <span
                                    className={cn(
                                        'text-sm font-semibold px-2.5 py-1 rounded-full',
                                        busCount > 0
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-slate-100 text-slate-400',
                                    )}
                                >
                                    {busCount}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Close button for mobile */}
                {onClose && (
                    <div className='p-4 border-t border-slate-200 lg:hidden'>
                        <button
                            onClick={onClose}
                            className='w-full py-2.5 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors'
                        >
                            Close
                        </button>
                    </div>
                )}
            </aside>
        );
    }

    // Main sidebar view
    return (
        <aside
            className={cn(
                'bg-white border-r border-slate-200 flex flex-col h-full w-80 lg:w-96 flex-shrink-0',
                className,
            )}
        >
            {/* Header with Close Button */}
            <div className='px-4 py-3 border-b border-slate-200'>
                <div className='flex items-center justify-between'>
                    <h2 className='text-lg font-semibold text-slate-900'>Buses</h2>
                    {onClose && (
                        <button
                            onClick={onClose}
                            aria-label='Close sidebar'
                            className='lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors'
                        >
                            <X className='w-5 h-5' />
                        </button>
                    )}
                </div>
            </div>

            {/* Route Filter Button */}
            {routes.length > 0 && (
                <button
                    onClick={() => setShowRouteList(true)}
                    className='mx-4 mt-4 mb-2 flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors'
                >
                    {selectedRoute ? (
                        <>
                            <div
                                className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0'
                                style={{ backgroundColor: selectedRoute.color }}
                            >
                                <span className='text-white font-bold text-xs'>
                                    {selectedRoute.code.slice(0, 2)}
                                </span>
                            </div>
                            <div className='flex-1 text-left min-w-0'>
                                <p className='text-sm font-medium text-slate-900 truncate'>
                                    {selectedRoute.name}
                                </p>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectRoute?.(null);
                                }}
                                className='p-1 rounded-full hover:bg-slate-200 transition-colors'
                            >
                                <X className='w-4 h-4 text-slate-400' />
                            </button>
                        </>
                    ) : (
                        <>
                            <div className='w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0'>
                                <Bus className='w-4 h-4 text-slate-500' />
                            </div>
                            <div className='flex-1 text-left'>
                                <p className='text-sm font-medium text-slate-700'>All Routes</p>
                            </div>
                            <ChevronRight className='w-4 h-4 text-slate-400' />
                        </>
                    )}
                </button>
            )}

            {/* Bus Count */}
            <div className='px-4 py-2'>
                <p className='text-xs font-medium text-slate-400 uppercase tracking-wide'>
                    {displayedBuses.length} {displayedBuses.length === 1 ? 'bus' : 'buses'} active
                </p>
            </div>

            {/* Bus List */}
            <div className='flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar'>
                {displayedBuses.length === 0 ? (
                    <div className='text-center py-12'>
                        <div className='w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center'>
                            <Bus className='w-8 h-8 text-slate-400' />
                        </div>
                        {selectedRouteId && selectedRoute ? (
                            <>
                                <h3 className='text-sm font-medium text-slate-600'>
                                    No Active Buses
                                </h3>
                                <p className='text-xs text-slate-400 mt-1 max-w-[200px] mx-auto'>
                                    There are no buses currently operating on{' '}
                                    <span className='font-medium text-slate-500'>
                                        {selectedRoute.name}
                                    </span>
                                </p>
                                <button
                                    onClick={() => onSelectRoute?.(null)}
                                    className='mt-4 px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors'
                                >
                                    View All Routes
                                </button>
                            </>
                        ) : (
                            <>
                                <h3 className='text-sm font-medium text-slate-600'>
                                    No Active Buses
                                </h3>
                                <p className='text-xs text-slate-400 mt-1'>
                                    Buses will appear here when they start tracking
                                </p>
                            </>
                        )}
                    </div>
                ) : (
                    displayedBuses.map((bus) => (
                        <BusCard
                            key={bus.id}
                            bus={bus}
                            isSelected={selectedBusId === bus.id}
                            onSelect={() => onSelectBus(bus.id)}
                            eta={busETAs?.get(bus.id)?.eta}
                            route={routes.find((r) => r.id === bus.routeId)}
                        />
                    ))
                )}
            </div>

            {/* Footer */}
            <div className='px-4 py-4 border-t border-slate-100 bg-slate-50'>
                <div className='flex items-center justify-between text-sm'>
                    <div className='flex items-center gap-2'>
                        <StatusDot
                            variant={isConnected ? 'success' : 'danger'}
                            pulse={isConnected}
                        />
                        <span className='text-slate-600'>
                            {isConnected ? 'Connected' : 'Reconnecting...'}
                        </span>
                    </div>
                    <span className='text-slate-400'>Auto-updates enabled</span>
                </div>
            </div>
        </aside>
    );
}

interface BusCardProps {
    bus: BusData;
    isSelected: boolean;
    onSelect: () => void;
    eta?: number | null;
    route?: Route;
}

function BusCard({ bus, isSelected, onSelect, eta, route }: BusCardProps) {
    return (
        <button
            onClick={onSelect}
            className={cn(
                'w-full p-3 rounded-xl border transition-all duration-200 text-left',
                isSelected
                    ? 'border-primary-300 bg-primary-50/50 shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm',
            )}
        >
            <div className='flex items-center gap-3'>
                {/* Bus Icon with Route Color */}
                <div
                    className='w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0'
                    style={{
                        backgroundColor: route?.color ? `${route.color}15` : '#f1f5f9',
                    }}
                >
                    <Bus
                        className='w-5 h-5'
                        style={{ color: route?.color || '#64748b' }}
                    />
                </div>

                {/* Bus Info */}
                <div className='flex-1 min-w-0'>
                    <h3 className='font-semibold text-slate-900 text-sm'>{bus.plateNo}</h3>
                    <div className='flex items-center gap-1.5 mt-0.5'>
                        <Users className='w-3 h-3 text-slate-400' />
                        <span className='text-xs text-slate-500'>
                            {bus.currentOccupancy}/{bus.maxCapacity}
                        </span>
                    </div>
                </div>

                {/* ETA Badge */}
                {eta !== null && eta !== undefined && (
                    <div className='flex-shrink-0 px-2 py-1 bg-primary-100 rounded-lg'>
                        <span className='text-xs font-semibold text-primary-700'>
                            {eta < 1 ? 'Now' : `${Math.round(eta)}m`}
                        </span>
                    </div>
                )}
            </div>
        </button>
    );
}
