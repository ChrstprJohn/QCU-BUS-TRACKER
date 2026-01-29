import { Link } from 'react-router-dom';
import { StatusDot } from '../ui';

interface HeaderProps {
    isConnected: boolean;
    activeBusCount: number;
    showBackButton?: boolean;
}

export function Header({ isConnected, activeBusCount, showBackButton = true }: HeaderProps) {
    return (
        <header className='govt-header'>
            <div className='max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8'>
                <div className='flex items-center justify-between h-16'>
                    {/* Back Button & Logo */}
                    <div className='flex items-center gap-3'>
                        {showBackButton && (
                            <Link
                                to='/'
                                className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white text-sm font-medium'
                            >
                                <span>←</span>
                                <span className='hidden sm:inline'>Home</span>
                            </Link>
                        )}
                        <div className='w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center'>
                            <span className='text-2xl'>🚌</span>
                        </div>
                        <div>
                            <h1 className='text-lg font-bold text-white'>Public Transit Tracker</h1>
                            <p className='text-xs text-white/70 hidden sm:block'>
                                Real-time Bus Monitoring System
                            </p>
                        </div>
                    </div>

                    {/* Status & Stats */}
                    <div className='flex items-center gap-4'>
                        {/* Active buses count */}
                        <div className='hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10'>
                            <span className='text-white/80 text-sm'>Active Buses</span>
                            <span className='bg-white text-govt-blue text-sm font-bold px-2 py-0.5 rounded-full'>
                                {activeBusCount}
                            </span>
                        </div>

                        {/* Connection status */}
                        <div className='flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10'>
                            <StatusDot
                                variant={isConnected ? 'success' : 'danger'}
                                pulse={isConnected}
                            />
                            <span className='text-sm text-white'>
                                {isConnected ? 'Live' : 'Connecting...'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
