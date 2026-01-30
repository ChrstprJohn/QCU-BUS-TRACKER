import { Bus, Wifi, WifiOff, ArrowLeft } from 'lucide-react';
import type { Route } from '../../types';

interface MapEmptyStateProps {
    isConnected: boolean;
    selectedRoute?: Route | null;
    onClearFilter?: () => void;
}

export function MapEmptyState({ isConnected, selectedRoute, onClearFilter }: MapEmptyStateProps) {
    return (
        <div className='absolute inset-0 flex items-center justify-center bg-slate-900/10 backdrop-blur-sm z-20'>
            <div className='bg-white rounded-2xl shadow-xl p-8 text-center max-w-sm mx-4 animate-fade-in'>
                <div className='w-20 h-20 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center'>
                    <Bus className='w-10 h-10 text-slate-400' />
                </div>
                {selectedRoute ? (
                    <>
                        <h2 className='text-xl font-bold text-slate-900 mb-2'>
                            No Buses on This Route
                        </h2>
                        <div className='flex items-center justify-center gap-2 mb-3'>
                            <div
                                className='w-3 h-6 rounded-full'
                                style={{ backgroundColor: selectedRoute.color }}
                            />
                            <span className='text-sm font-medium text-slate-600'>
                                {selectedRoute.name}
                            </span>
                        </div>
                        <p className='text-slate-500 text-sm'>
                            There are no buses currently operating on this route. Try viewing all
                            routes or check back later.
                        </p>
                        {onClearFilter && (
                            <button
                                onClick={onClearFilter}
                                className='mt-6 inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors'
                            >
                                <ArrowLeft className='w-4 h-4' />
                                View All Buses
                            </button>
                        )}
                    </>
                ) : (
                    <>
                        <h2 className='text-xl font-bold text-slate-900 mb-2'>No Active Buses</h2>
                        <p className='text-slate-500'>
                            There are no buses currently being tracked. Check back later for live
                            updates.
                        </p>
                    </>
                )}
                <div className='mt-6 flex items-center justify-center gap-2 text-sm text-slate-400'>
                    {isConnected ? (
                        <>
                            <Wifi className='w-4 h-4 text-emerald-500' />
                            <span>Connected - Waiting for buses</span>
                        </>
                    ) : (
                        <>
                            <WifiOff className='w-4 h-4 text-red-500' />
                            <span>Connecting...</span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
