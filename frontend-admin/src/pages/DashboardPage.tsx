import { useEffect, useState } from 'react';
import { getStats, getBuses, getDrivers, subscribeToBusUpdates } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { StatCard, Badge, Card, EmptyState } from '../components/ui';
import {
    Users,
    Bus as BusIcon,
    Activity,
    UserCheck,
    MapPin,
    Radio,
    AlertCircle,
    Loader2,
    TrendingUp,
    RefreshCw,
} from 'lucide-react';

type DbBus = Database['public']['Tables']['buses']['Row'];
type DbDriver = Database['public']['Tables']['drivers']['Row'];

interface DashboardStats {
    totalDrivers: number;
    totalBuses: number;
    activeBuses: number;
    totalPassengersOnboard: number;
}

interface Bus {
    id: string;
    plateNo: string;
    driverId: string | null;
    driverName?: string;
    routeId: string | null;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
    isTracking: boolean;
    lastLat: number | null;
    lastLng: number | null;
}

function mapDbBusToBus(bus: DbBus, drivers: DbDriver[]): Bus {
    const driver = drivers.find((d) => d.id === bus.driver_id);
    return {
        id: bus.id,
        plateNo: bus.plate_no,
        driverId: bus.driver_id,
        driverName: driver?.name,
        routeId: bus.route_id,
        currentOccupancy: bus.current_occupancy,
        maxCapacity: bus.max_capacity,
        isFull: bus.is_full,
        isTracking: bus.is_tracking,
        lastLat: bus.last_lat,
        lastLng: bus.last_lng,
    };
}

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [buses, setBuses] = useState<Bus[]>([]);
    const [drivers, setDrivers] = useState<DbDriver[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        loadData();

        // Setup real-time updates via Supabase
        const channel = subscribeToBusUpdates((payload) => {
            if (payload.eventType === 'UPDATE' && payload.new) {
                setBuses((prev) =>
                    prev.map((bus) =>
                        bus.id === payload.new.id ? mapDbBusToBus(payload.new, drivers) : bus,
                    ),
                );
                getStats().then(setStats);
            } else if (payload.eventType === 'INSERT' && payload.new) {
                setBuses((prev) => [...prev, mapDbBusToBus(payload.new, drivers)]);
                getStats().then(setStats);
            } else if (payload.eventType === 'DELETE' && payload.old) {
                setBuses((prev) => prev.filter((bus) => bus.id !== payload.old?.id));
                getStats().then(setStats);
            }
        });

        return () => {
            channel.unsubscribe();
        };
    }, [drivers]);

    const loadData = async () => {
        try {
            const [statsData, busesData, driversData] = await Promise.all([
                getStats(),
                getBuses(),
                getDrivers(),
            ]);
            setStats(statsData);
            setDrivers(driversData);
            setBuses(busesData.map((b) => mapDbBusToBus(b, driversData)));
        } catch (err) {
            console.error('Failed to load dashboard data:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await loadData();
        setIsRefreshing(false);
    };

    if (isLoading) {
        return (
            <div className='flex items-center justify-center min-h-[60vh]'>
                <div className='flex flex-col items-center gap-4'>
                    <Loader2 className='w-12 h-12 text-blue-600 animate-spin' />
                    <p className='text-gray-500 font-medium'>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    const activeBuses = buses.filter((b) => b.isTracking);

    return (
        <div className='space-y-6 lg:space-y-8'>
            {/* Page Header */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                <div>
                    <h1 className='text-2xl font-bold text-gray-800'>Dashboard</h1>
                    <p className='text-gray-500 mt-1'>Real-time overview of your bus fleet</p>
                </div>
                <div className='flex items-center gap-3'>
                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className='p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50'
                        title='Refresh data'
                    >
                        <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    </button>
                    <div className='flex items-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-lg'>
                        <Radio className='w-4 h-4 animate-pulse' />
                        <span className='text-sm font-medium hidden sm:inline'>Live Updates</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6'>
                <StatCard
                    title='Total Drivers'
                    value={stats?.totalDrivers || 0}
                    icon={<Users className='w-6 h-6' />}
                    trend={{ value: 12, isPositive: true }}
                />
                <StatCard
                    title='Total Buses'
                    value={stats?.totalBuses || 0}
                    icon={<BusIcon className='w-6 h-6' />}
                />
                <StatCard
                    title='Active Now'
                    value={stats?.activeBuses || 0}
                    icon={<Activity className='w-6 h-6' />}
                    variant='primary'
                />
                <StatCard
                    title='Passengers'
                    value={stats?.totalPassengersOnboard || 0}
                    icon={<UserCheck className='w-6 h-6' />}
                    trend={{ value: 5, isPositive: true }}
                />
            </div>

            {/* Quick Stats Cards */}
            <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6'>
                <Card className='p-4 lg:p-6'>
                    <div className='flex items-center gap-3 lg:gap-4'>
                        <div className='p-2.5 lg:p-3 bg-blue-100 rounded-xl'>
                            <TrendingUp className='w-5 h-5 lg:w-6 lg:h-6 text-blue-600' />
                        </div>
                        <div>
                            <p className='text-xs lg:text-sm text-gray-500'>Avg Occupancy</p>
                            <p className='text-xl lg:text-2xl font-bold text-gray-800'>
                                {activeBuses.length > 0
                                    ? Math.round(
                                          (activeBuses.reduce(
                                              (sum, b) => sum + b.currentOccupancy,
                                              0,
                                          ) /
                                              activeBuses.reduce(
                                                  (sum, b) => sum + b.maxCapacity,
                                                  0,
                                              )) *
                                              100,
                                      )
                                    : 0}
                                %
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className='p-4 lg:p-6'>
                    <div className='flex items-center gap-3 lg:gap-4'>
                        <div className='p-2.5 lg:p-3 bg-green-100 rounded-xl'>
                            <Activity className='w-5 h-5 lg:w-6 lg:h-6 text-green-600' />
                        </div>
                        <div>
                            <p className='text-xs lg:text-sm text-gray-500'>Fleet Utilization</p>
                            <p className='text-xl lg:text-2xl font-bold text-gray-800'>
                                {stats?.totalBuses
                                    ? Math.round(
                                          ((stats?.activeBuses || 0) / stats.totalBuses) * 100,
                                      )
                                    : 0}
                                %
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className='p-4 lg:p-6'>
                    <div className='flex items-center gap-3 lg:gap-4'>
                        <div className='p-2.5 lg:p-3 bg-purple-100 rounded-xl'>
                            <Users className='w-5 h-5 lg:w-6 lg:h-6 text-purple-600' />
                        </div>
                        <div>
                            <p className='text-xs lg:text-sm text-gray-500'>Avg Passengers/Bus</p>
                            <p className='text-xl lg:text-2xl font-bold text-gray-800'>
                                {activeBuses.length > 0
                                    ? Math.round(
                                          activeBuses.reduce(
                                              (sum, b) => sum + b.currentOccupancy,
                                              0,
                                          ) / activeBuses.length,
                                      )
                                    : 0}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Active Buses Section */}
            <Card className='overflow-hidden'>
                <div className='p-4 lg:p-6 border-b border-gray-100'>
                    <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                            <div className='p-2 bg-blue-100 rounded-lg'>
                                <BusIcon className='w-5 h-5 text-blue-600' />
                            </div>
                            <div>
                                <h2 className='text-lg font-semibold text-gray-800'>
                                    Active Buses
                                </h2>
                                <p className='text-sm text-gray-500 hidden sm:block'>
                                    {activeBuses.length} buses currently tracking
                                </p>
                            </div>
                        </div>
                        <Badge variant={activeBuses.length > 0 ? 'success' : 'neutral'}>
                            {activeBuses.length > 0 ? (
                                <>
                                    <Radio className='w-3 h-3 animate-pulse mr-1' />
                                    Live
                                </>
                            ) : (
                                'No Active'
                            )}
                        </Badge>
                    </div>
                </div>

                {activeBuses.length === 0 ? (
                    <EmptyState
                        icon={AlertCircle}
                        title='No buses are currently active'
                        description='Buses will appear here when drivers start tracking'
                        className='py-12'
                    />
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className='hidden md:block overflow-x-auto'>
                            <table className='w-full'>
                                <thead>
                                    <tr className='border-b border-gray-100 bg-gray-50/50'>
                                        <th className='text-left py-3 px-4 lg:px-6 text-sm font-semibold text-gray-600'>
                                            Bus
                                        </th>
                                        <th className='text-left py-3 px-4 lg:px-6 text-sm font-semibold text-gray-600'>
                                            Driver
                                        </th>
                                        <th className='text-left py-3 px-4 lg:px-6 text-sm font-semibold text-gray-600'>
                                            Occupancy
                                        </th>
                                        <th className='text-left py-3 px-4 lg:px-6 text-sm font-semibold text-gray-600'>
                                            Status
                                        </th>
                                        <th className='text-left py-3 px-4 lg:px-6 text-sm font-semibold text-gray-600'>
                                            Location
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {activeBuses.map((bus) => {
                                        const occupancyPercent =
                                            bus.currentOccupancy / bus.maxCapacity;
                                        return (
                                            <tr
                                                key={bus.id}
                                                className='border-b border-gray-50 hover:bg-gray-50/50 transition-colors'
                                            >
                                                <td className='py-4 px-4 lg:px-6'>
                                                    <div className='flex items-center gap-3'>
                                                        <div className='w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center'>
                                                            <BusIcon className='w-5 h-5 text-blue-600' />
                                                        </div>
                                                        <span className='font-semibold text-gray-800'>
                                                            {bus.plateNo}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className='py-4 px-4 lg:px-6 text-gray-600'>
                                                    {bus.driverName || (
                                                        <span className='text-gray-400 italic'>
                                                            Unassigned
                                                        </span>
                                                    )}
                                                </td>
                                                <td className='py-4 px-4 lg:px-6'>
                                                    <div className='flex items-center gap-3'>
                                                        <div className='w-20 lg:w-24 h-2.5 bg-gray-200 rounded-full overflow-hidden'>
                                                            <div
                                                                className={`h-full rounded-full transition-all ${
                                                                    bus.isFull
                                                                        ? 'bg-red-500'
                                                                        : occupancyPercent >= 0.7
                                                                          ? 'bg-yellow-500'
                                                                          : 'bg-green-500'
                                                                }`}
                                                                style={{
                                                                    width: `${occupancyPercent * 100}%`,
                                                                }}
                                                            />
                                                        </div>
                                                        <span
                                                            className={`text-sm font-medium ${
                                                                bus.isFull
                                                                    ? 'text-red-600'
                                                                    : occupancyPercent >= 0.7
                                                                      ? 'text-yellow-600'
                                                                      : 'text-green-600'
                                                            }`}
                                                        >
                                                            {bus.currentOccupancy}/{bus.maxCapacity}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className='py-4 px-4 lg:px-6'>
                                                    <Badge
                                                        variant='success'
                                                        className='gap-1'
                                                    >
                                                        <Radio className='w-3 h-3 animate-pulse' />
                                                        Live
                                                    </Badge>
                                                </td>
                                                <td className='py-4 px-4 lg:px-6'>
                                                    <div className='flex items-center gap-1 text-gray-600'>
                                                        <MapPin className='w-4 h-4' />
                                                        <span className='text-sm'>
                                                            {bus.lastLat && bus.lastLng
                                                                ? `${bus.lastLat.toFixed(4)}, ${bus.lastLng.toFixed(4)}`
                                                                : '-'}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className='md:hidden divide-y divide-gray-100'>
                            {activeBuses.map((bus) => {
                                const occupancyPercent = bus.currentOccupancy / bus.maxCapacity;
                                return (
                                    <div
                                        key={bus.id}
                                        className='p-4 space-y-3'
                                    >
                                        <div className='flex items-center justify-between'>
                                            <div className='flex items-center gap-3'>
                                                <div className='w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center'>
                                                    <BusIcon className='w-5 h-5 text-blue-600' />
                                                </div>
                                                <div>
                                                    <h3 className='font-semibold text-gray-800'>
                                                        {bus.plateNo}
                                                    </h3>
                                                    <p className='text-sm text-gray-500'>
                                                        {bus.driverName || 'Unassigned'}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge
                                                variant='success'
                                                className='gap-1'
                                            >
                                                <Radio className='w-3 h-3 animate-pulse' />
                                                Live
                                            </Badge>
                                        </div>

                                        <div className='grid grid-cols-2 gap-3'>
                                            <div>
                                                <p className='text-xs text-gray-500 mb-1'>
                                                    Occupancy
                                                </p>
                                                <div className='flex items-center gap-2'>
                                                    <div className='flex-1 h-2 bg-gray-200 rounded-full overflow-hidden'>
                                                        <div
                                                            className={`h-full rounded-full ${
                                                                bus.isFull
                                                                    ? 'bg-red-500'
                                                                    : occupancyPercent >= 0.7
                                                                      ? 'bg-yellow-500'
                                                                      : 'bg-green-500'
                                                            }`}
                                                            style={{
                                                                width: `${occupancyPercent * 100}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span
                                                        className={`text-sm font-medium ${
                                                            bus.isFull
                                                                ? 'text-red-600'
                                                                : occupancyPercent >= 0.7
                                                                  ? 'text-yellow-600'
                                                                  : 'text-green-600'
                                                        }`}
                                                    >
                                                        {bus.currentOccupancy}/{bus.maxCapacity}
                                                    </span>
                                                </div>
                                            </div>
                                            <div>
                                                <p className='text-xs text-gray-500 mb-1'>
                                                    Location
                                                </p>
                                                <div className='flex items-center gap-1 text-gray-600 text-sm'>
                                                    <MapPin className='w-3.5 h-3.5' />
                                                    {bus.lastLat && bus.lastLng
                                                        ? `${bus.lastLat.toFixed(3)}, ${bus.lastLng.toFixed(3)}`
                                                        : '-'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </Card>
        </div>
    );
}
