import { Card, OccupancyBar, OccupancyBadge, StatusDot } from '../ui';

interface BusData {
    id: string;
    plateNo: string;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    isTracking: boolean;
    lat?: number;
    lng?: number;
    lastUpdate?: string;
}

interface BusSidebarProps {
    buses: BusData[];
    selectedBusId: string | null;
    onSelectBus: (busId: string) => void;
    isConnected: boolean;
}

export function BusSidebar({ buses, selectedBusId, onSelectBus, isConnected }: BusSidebarProps) {
    const activeBuses = buses.filter((bus) => bus.isTracking && bus.lat && bus.lng);

    return (
        <aside className='sidebar w-80 lg:w-96 flex-shrink-0'>
            {/* Header */}
            <div className='sidebar-header'>
                <div className='flex items-center justify-between'>
                    <h2 className='text-lg font-semibold text-slate-900'>Active Buses</h2>
                    <span className='bg-govt-blue text-white text-sm font-bold px-2.5 py-1 rounded-full'>
                        {activeBuses.length}
                    </span>
                </div>
                <p className='text-sm text-slate-500 mt-1'>Click on a bus to view details</p>
            </div>

            {/* Bus List */}
            <div className='sidebar-content p-4 space-y-3'>
                {activeBuses.length === 0 ? (
                    <div className='text-center py-12'>
                        <div className='w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center'>
                            <span className='text-3xl opacity-50'>🚌</span>
                        </div>
                        <h3 className='text-sm font-medium text-slate-600'>No Active Buses</h3>
                        <p className='text-xs text-slate-400 mt-1'>
                            Buses will appear here when they start tracking
                        </p>
                    </div>
                ) : (
                    activeBuses.map((bus) => (
                        <BusCard
                            key={bus.id}
                            bus={bus}
                            isSelected={selectedBusId === bus.id}
                            onSelect={() => onSelectBus(bus.id)}
                        />
                    ))
                )}
            </div>

            {/* Footer */}
            <div className='sidebar-footer'>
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
}

function BusCard({ bus, isSelected, onSelect }: BusCardProps) {
    const lastUpdateTime = bus.lastUpdate
        ? new Date(bus.lastUpdate).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
          })
        : null;

    return (
        <Card
            onClick={onSelect}
            active={isSelected}
            className='animate-slide-up'
        >
            <div className='p-4'>
                {/* Header row */}
                <div className='flex items-start justify-between mb-3'>
                    <div className='flex items-center gap-2'>
                        <span className='text-xl'>🚌</span>
                        <div>
                            <h3 className='font-semibold text-slate-900'>{bus.plateNo}</h3>
                            {lastUpdateTime && (
                                <p className='text-xs text-slate-400'>Updated {lastUpdateTime}</p>
                            )}
                        </div>
                    </div>
                    <OccupancyBadge
                        current={bus.currentOccupancy}
                        max={bus.maxCapacity}
                    />
                </div>

                {/* Occupancy bar */}
                <OccupancyBar
                    current={bus.currentOccupancy}
                    max={bus.maxCapacity}
                    size='sm'
                    showLabel={false}
                />

                {/* Status row */}
                <div className='flex items-center justify-between mt-3 pt-3 border-t border-slate-100'>
                    <div className='flex items-center gap-1.5'>
                        <StatusDot
                            variant='success'
                            pulse
                        />
                        <span className='text-xs font-medium text-emerald-600'>Live Tracking</span>
                    </div>
                    <span className='text-xs text-slate-400'>
                        {bus.currentOccupancy}/{bus.maxCapacity} passengers
                    </span>
                </div>
            </div>
        </Card>
    );
}
