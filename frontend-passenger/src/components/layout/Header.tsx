import { Link } from 'react-router-dom';
import { Bus, ArrowLeft, Wifi, WifiOff } from 'lucide-react';
import { StatusDot } from '../ui';
import { cn } from '../../lib/utils';

interface HeaderProps {
    isConnected: boolean;
    activeBusCount: number;
    showBackButton?: boolean;
    className?: string;
}

export function Header({
    isConnected,
    activeBusCount,
    showBackButton = true,
    className,
}: HeaderProps) {
    return (
        <header
            className={cn(
                'bg-gradient-to-r from-primary-700 to-primary-600 text-white shadow-lg',
                className,
            )}
        >
            <div className='max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8'>
                <div className='flex items-center justify-between h-16'>
                    {/* Left - Back Button */}
                    <div className='flex items-center w-24 sm:w-32'>
                        {showBackButton && (
                            <Link
                                to='/'
                                className='flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white text-sm font-medium'
                            >
                                <ArrowLeft className='w-4 h-4' />
                                <span className='hidden sm:inline'>Home</span>
                            </Link>
                        )}
                    </div>

                    {/* Center - Logo & Title */}
                    <div className='flex items-center gap-2'>
                        <div className='w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center'>
                            <Bus className='w-5 h-5' />
                        </div>
                        <h1 className='text-lg font-bold text-white'>BusTracker</h1>
                    </div>

                    {/* Right - Status */}
                    <div className='flex items-center justify-end gap-2 w-24 sm:w-32'>
                        {/* Active buses count - hidden on mobile */}
                        <div className='hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10'>
                            <span className='text-white/80 text-xs'>Active</span>
                            <span className='bg-white text-primary-600 text-xs font-bold px-1.5 py-0.5 rounded-full'>
                                {activeBusCount}
                            </span>
                        </div>

                        {/* Connection status */}
                        <div className='flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/10'>
                            {isConnected ? (
                                <Wifi className='w-4 h-4 text-emerald-400' />
                            ) : (
                                <WifiOff className='w-4 h-4 text-red-400' />
                            )}
                            <StatusDot
                                variant={isConnected ? 'success' : 'danger'}
                                pulse={isConnected}
                            />
                            <span className='hidden sm:inline text-sm text-white'>
                                {isConnected ? 'Live' : 'Offline'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
