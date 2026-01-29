import type { Route } from '../../types';

interface RouteFilterBarProps {
    selectedRoute: Route | null;
    busCount: number;
    onClear: () => void;
}

export function RouteFilterBar({ selectedRoute, busCount, onClear }: RouteFilterBarProps) {
    if (!selectedRoute) return null;

    return (
        <div className='absolute top-16 left-4 right-4 lg:top-4 lg:left-1/2 lg:-translate-x-1/2 z-30 animate-slide-down'>
            <div className='bg-white rounded-xl shadow-lg border border-slate-200 p-3 flex items-center gap-3 max-w-md mx-auto'>
                {/* Route Color Indicator */}
                <div
                    className='w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0'
                    style={{ backgroundColor: `${selectedRoute.color}20` }}
                >
                    <span
                        className='w-4 h-4 rounded-full'
                        style={{ backgroundColor: selectedRoute.color }}
                    />
                </div>

                {/* Route Info */}
                <div className='flex-1 min-w-0'>
                    <p className='font-semibold text-slate-900 truncate'>{selectedRoute.code}</p>
                    <p className='text-sm text-slate-500 truncate'>
                        {selectedRoute.name} • {busCount} {busCount === 1 ? 'bus' : 'buses'} active
                    </p>
                </div>

                {/* Clear Button */}
                <button
                    onClick={onClear}
                    className='flex-shrink-0 p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600'
                    title='Clear filter'
                >
                    <svg
                        className='w-5 h-5'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                    >
                        <path
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={2}
                            d='M6 18L18 6M6 6l12 12'
                        />
                    </svg>
                </button>
            </div>
        </div>
    );
}
