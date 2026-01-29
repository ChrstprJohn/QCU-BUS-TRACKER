import { OccupancyBar, StatusDot } from '../ui';
import { formatETA } from '../../hooks';

interface BusPopupProps {
    plateNo: string;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    lastUpdate?: string;
    eta?: number | null;
}

export function BusPopup({
    plateNo,
    currentOccupancy,
    maxCapacity,
    isFull,
    lastUpdate,
    eta,
}: BusPopupProps) {
    const lastUpdateTime = lastUpdate
        ? new Date(lastUpdate).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
          })
        : null;

    return (
        <div className='p-4 min-w-[220px]'>
            {/* Header */}
            <div className='flex items-center gap-3 mb-3 pb-3 border-b border-slate-100'>
                <div className='w-10 h-10 rounded-lg bg-govt-blue/10 flex items-center justify-center'>
                    <span className='text-xl'>🚌</span>
                </div>
                <div>
                    <h3 className='font-bold text-slate-900 text-base'>{plateNo}</h3>
                    <div className='flex items-center gap-1.5'>
                        <StatusDot
                            variant='success'
                            pulse
                        />
                        <span className='text-xs text-emerald-600 font-medium'>Live</span>
                    </div>
                </div>
            </div>

            {/* Status Badge */}
            <div className='mb-3'>
                {isFull ? (
                    <div className='flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-100'>
                        <span className='text-lg'>🚫</span>
                        <div>
                            <p className='text-sm font-semibold text-red-700'>Bus is Full</p>
                            <p className='text-xs text-red-600'>Please wait for the next one</p>
                        </div>
                    </div>
                ) : (
                    <div className='flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100'>
                        <span className='text-lg'>✅</span>
                        <div>
                            <p className='text-sm font-semibold text-emerald-700'>
                                Seats Available
                            </p>
                            <p className='text-xs text-emerald-600'>
                                {maxCapacity - currentOccupancy} seats remaining
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Occupancy */}
            <div className='mb-3'>
                <p className='text-xs font-medium text-slate-500 mb-1.5'>Passenger Occupancy</p>
                <OccupancyBar
                    current={currentOccupancy}
                    max={maxCapacity}
                    size='md'
                />
            </div>

            {/* ETA to your location */}
            {eta !== null && eta !== undefined && (
                <div className='mb-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 border border-blue-100'>
                    <span className='text-lg'>⏱️</span>
                    <div>
                        <p className='text-sm font-semibold text-blue-700'>{formatETA(eta)}</p>
                        <p className='text-xs text-blue-600'>to your location</p>
                    </div>
                </div>
            )}

            {/* Last Update */}
            {lastUpdateTime && (
                <div className='pt-3 border-t border-slate-100'>
                    <p className='text-xs text-slate-400 text-center'>
                        Last updated: {lastUpdateTime}
                    </p>
                </div>
            )}
        </div>
    );
}
