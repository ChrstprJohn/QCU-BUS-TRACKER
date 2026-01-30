import { OccupancyBar } from '../ui';
import { formatETA } from '../../hooks';
import { Navigation, Users, Clock } from 'lucide-react';

interface BusPopupProps {
    plateNo: string;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    lastUpdate?: string;
    eta?: number | null;
    speed?: number;
    routeCode?: string;
    routeColor?: string;
}

export function BusPopup({
    plateNo,
    currentOccupancy,
    maxCapacity,
    isFull,
    lastUpdate,
    eta,
    speed,
    routeCode,
    routeColor,
}: BusPopupProps) {
    const lastUpdateTime = lastUpdate
        ? new Date(lastUpdate).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
          })
        : null;

    const occupancyPercent = Math.round((currentOccupancy / maxCapacity) * 100);

    return (
        <div className='w-60 p-4'>
            {/* Header: Route & Bus ID */}
            <div className='flex items-center justify-between mb-3'>
                <div className='flex items-center gap-2'>
                    {routeCode && (
                        <div
                            className='px-2 py-1 rounded md:rounded-md text-xs font-bold text-white shadow-sm'
                            style={{ backgroundColor: routeColor || '#64748b' }}
                        >
                            {routeCode}
                        </div>
                    )}
                </div>
                {/* Live Indicator */}
                <div className='flex items-center gap-1.5'>
                    <span className='relative flex h-2 w-2'>
                        <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75'></span>
                        <span className='relative inline-flex rounded-full h-2 w-2 bg-emerald-500'></span>
                    </span>
                    <span className='text-[10px] font-medium text-emerald-600 uppercase tracking-wide'>
                        Live
                    </span>
                </div>
            </div>

            {/* Hero Section: ETA */}
            <div className='mb-4 text-center'>
                {eta !== null && eta !== undefined ? (
                    <div>
                        <div
                            className='text-3xl font-bold tracking-tight leading-none mb-1'
                            style={{ color: routeColor || '#0f172a' }}
                        >
                            {formatETA(eta)}
                        </div>
                        <p className='text-xs font-medium text-slate-400 uppercase tracking-widest'>
                            Arrival • {plateNo}
                        </p>
                    </div>
                ) : (
                    <div className='py-2'>
                        <div className='text-2xl font-bold text-slate-700 tracking-tight'>
                            {plateNo}
                        </div>
                        <p className='text-xs text-slate-400 mt-2'>Enable location to see ETA</p>
                    </div>
                )}
            </div>

            {/* Occupancy Status */}
            <div className='bg-slate-50 rounded-lg p-3 border border-slate-100 mb-3'>
                <div className='flex items-center justify-between mb-2'>
                    <div className='flex items-center gap-1.5'>
                        <Users className='w-3.5 h-3.5 text-slate-400' />
                        <span className='text-xs font-semibold text-slate-600'>Occupancy</span>
                    </div>
                    <span
                        className={`text-xs font-bold ${isFull ? 'text-red-600' : 'text-emerald-600'}`}
                    >
                        {isFull ? 'Full' : `${occupancyPercent}%`}
                    </span>
                </div>
                <OccupancyBar
                    current={currentOccupancy}
                    max={maxCapacity}
                    size='sm' // Keep it sleek
                    showLabel={false}
                />
                <div className='flex justify-between mt-1'>
                    <span className='text-[10px] text-slate-400'>
                        {currentOccupancy}/{maxCapacity} pax
                    </span>
                    {!isFull && (
                        <span className='text-[10px] font-medium text-emerald-600'>
                            {maxCapacity - currentOccupancy} seats left
                        </span>
                    )}
                </div>
            </div>

            {/* Footer Metrics */}
            <div className='flex items-center justify-between pt-2 border-t border-slate-100'>
                <div
                    className='flex items-center gap-1.5'
                    title='Current Speed'
                >
                    <Navigation className='w-3 h-3 text-slate-400' />
                    <span className='text-xs font-medium text-slate-500'>
                        {speed && speed > 0 ? Math.round(speed) : 0} km/h
                    </span>
                </div>
                <div
                    className='flex items-center gap-1.5'
                    title='Last Updated'
                >
                    <Clock className='w-3 h-3 text-slate-400' />
                    <span className='text-xs font-medium text-slate-400'>
                        {lastUpdateTime || 'Just now'}
                    </span>
                </div>
            </div>
        </div>
    );
}
