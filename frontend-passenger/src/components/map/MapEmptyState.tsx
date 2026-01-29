interface MapEmptyStateProps {
    isConnected: boolean;
}

export function MapEmptyState({ isConnected }: MapEmptyStateProps) {
    return (
        <div className='absolute inset-0 flex items-center justify-center bg-slate-900/10 backdrop-blur-sm z-20'>
            <div className='bg-white rounded-2xl shadow-xl p-8 text-center max-w-sm mx-4 animate-fade-in'>
                <div className='w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center'>
                    <span className='text-4xl'>🚌</span>
                </div>
                <h2 className='text-xl font-bold text-slate-900 mb-2'>No Active Buses</h2>
                <p className='text-slate-500'>
                    There are no buses currently being tracked. Check back later for live updates.
                </p>
                <div className='mt-6 flex items-center justify-center gap-2 text-sm text-slate-400'>
                    <span
                        className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}
                    />
                    {isConnected ? 'Connected - Waiting for buses' : 'Connecting...'}
                </div>
            </div>
        </div>
    );
}
