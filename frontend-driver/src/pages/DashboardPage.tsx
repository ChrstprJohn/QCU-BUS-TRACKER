import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    getDriverBus,
    createBusForDriver,
    startTracking,
    stopTracking,
    updateBusLocation,
    updateOccupancy,
} from '../lib/supabase';
import type { Database } from '../lib/database.types';
import {
    Bus as BusIcon,
    Radio,
    LogOut,
    Plus,
    Minus,
    Play,
    Square,
    AlertCircle,
    Loader2,
    MapPin,
    Users,
    Gauge,
    Hash,
    CheckCircle,
} from 'lucide-react';

type Bus = Database['public']['Tables']['buses']['Row'];

export default function DashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [bus, setBus] = useState<Bus | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isTracking, setIsTracking] = useState(false);
    const [occupancy, setOccupancy] = useState(0);
    const [maxCapacity, setMaxCapacity] = useState(50);
    const [error, setError] = useState('');
    const [locationStatus, setLocationStatus] = useState<'idle' | 'sending' | 'success' | 'error'>(
        'idle',
    );

    // For bus creation
    const [showCreateBus, setShowCreateBus] = useState(false);
    const [newPlateNo, setNewPlateNo] = useState('');
    const [newMaxCapacity, setNewMaxCapacity] = useState('50');
    const [isCreating, setIsCreating] = useState(false);

    // Load bus assigned to this driver
    useEffect(() => {
        const loadBus = async () => {
            if (!user?.id) return;
            try {
                const myBus = await getDriverBus(user.id);
                if (myBus) {
                    setBus(myBus);
                    setIsTracking(myBus.is_tracking || false);
                    setOccupancy(myBus.current_occupancy || 0);
                    setMaxCapacity(myBus.max_capacity || 50);
                } else {
                    setBus(null);
                }
            } catch {
                // No bus assigned
                setBus(null);
            } finally {
                setIsLoading(false);
            }
        };
        loadBus();
    }, [user?.id]);

    // Location tracking - now uses Supabase
    const sendLocation = useCallback(() => {
        if (!bus || !isTracking) return;

        if ('geolocation' in navigator) {
            setLocationStatus('sending');
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    try {
                        // Get GPS speed in m/s and convert to km/h
                        const gpsSpeedMs = position.coords.speed;
                        const speedKmh = gpsSpeedMs ? Math.round(gpsSpeedMs * 3.6 * 10) / 10 : 0; // Convert m/s to km/h, round to 1 decimal

                        // Get GPS heading/bearing (0-360 degrees, 0 = North)
                        const heading = position.coords.heading;

                        await updateBusLocation(
                            bus.id,
                            position.coords.latitude,
                            position.coords.longitude,
                            speedKmh, // Send actual GPS speed in km/h
                            heading ?? undefined, // Send GPS heading if available
                        );
                        setLocationStatus('success');
                        setTimeout(() => setLocationStatus('idle'), 1000);
                    } catch (err) {
                        console.error('Location update error:', err);
                        setLocationStatus('error');
                    }
                },
                (err) => {
                    console.error('Geolocation error:', err);
                    setLocationStatus('error');
                },
                { enableHighAccuracy: true },
            );
        }
    }, [bus, isTracking]);

    // Send location every 5 seconds when tracking
    useEffect(() => {
        if (!isTracking) return;

        sendLocation(); // Send immediately
        const interval = setInterval(sendLocation, 5000);

        return () => clearInterval(interval);
    }, [isTracking, sendLocation]);

    const handleStartTracking = async () => {
        if (!bus) return;
        try {
            await startTracking(bus.id);
            setIsTracking(true);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to start tracking');
        }
    };

    const handleStopTracking = async () => {
        if (!bus) return;
        try {
            await stopTracking(bus.id);
            setIsTracking(false);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to stop tracking');
        }
    };

    const handleOccupancyChange = async (delta: number) => {
        if (!bus) return;
        const newOccupancy = Math.max(0, Math.min(maxCapacity, occupancy + delta));
        setOccupancy(newOccupancy);

        try {
            await updateOccupancy(bus.id, newOccupancy);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to update occupancy');
        }
    };

    const handleCreateBus = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.id) return;
        setIsCreating(true);
        try {
            const newBus = await createBusForDriver(user.id, newPlateNo, parseInt(newMaxCapacity));
            setBus(newBus);
            setMaxCapacity(newBus.max_capacity || 50);
            setShowCreateBus(false);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to create bus');
        } finally {
            setIsCreating(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getOccupancyColor = () => {
        const percentage = (occupancy / maxCapacity) * 100;
        if (percentage >= 90) return 'text-red-600';
        if (percentage >= 70) return 'text-yellow-600';
        return 'text-green-600';
    };

    const getOccupancyBg = () => {
        const percentage = (occupancy / maxCapacity) * 100;
        if (percentage >= 90) return 'bg-red-500';
        if (percentage >= 70) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    if (isLoading) {
        return (
            <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
                <div className='flex flex-col items-center gap-4'>
                    <Loader2 className='w-12 h-12 text-driver-primary animate-spin' />
                    <p className='text-gray-500 font-medium'>Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-gray-50'>
            {/* Header */}
            <header className='bg-white border-b border-gray-200 sticky top-0 z-10'>
                <div className='max-w-lg mx-auto px-4 py-4 flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 bg-driver-primary/10 rounded-full flex items-center justify-center'>
                            <BusIcon className='w-5 h-5 text-driver-primary' />
                        </div>
                        <div>
                            <p className='font-semibold text-gray-800'>{user?.name}</p>
                            <p className='text-xs text-gray-500'>{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className='p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                    >
                        <LogOut className='w-5 h-5' />
                    </button>
                </div>
            </header>

            <main className='max-w-lg mx-auto px-4 py-6 space-y-4'>
                {/* Error Alert */}
                {error && (
                    <div className='p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3'>
                        <AlertCircle className='w-5 h-5 text-red-500 flex-shrink-0 mt-0.5' />
                        <div className='flex-1'>
                            <p className='text-sm text-red-600'>{error}</p>
                        </div>
                        <button
                            onClick={() => setError('')}
                            className='text-red-400 hover:text-red-600'
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* No bus assigned */}
                {!bus && !showCreateBus && (
                    <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center'>
                        <div className='w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                            <BusIcon className='w-8 h-8 text-gray-400' />
                        </div>
                        <h2 className='text-lg font-semibold text-gray-800 mb-2'>
                            No Bus Assigned
                        </h2>
                        <p className='text-gray-500 text-sm mb-6'>
                            You don't have a bus assigned to your account yet.
                        </p>
                        <button
                            onClick={() => setShowCreateBus(true)}
                            className='w-full py-3 px-4 bg-driver-primary hover:bg-driver-secondary text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2'
                        >
                            <Plus className='w-5 h-5' />
                            Register a Bus
                        </button>
                    </div>
                )}

                {/* Create bus form */}
                {showCreateBus && (
                    <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                        <h2 className='text-lg font-semibold text-gray-800 mb-4'>
                            Register New Bus
                        </h2>
                        <form
                            onSubmit={handleCreateBus}
                            className='space-y-4'
                        >
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>
                                    <div className='flex items-center gap-2'>
                                        <Hash className='w-4 h-4' />
                                        Plate Number
                                    </div>
                                </label>
                                <input
                                    type='text'
                                    className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-driver-primary focus:border-driver-primary transition-all outline-none'
                                    placeholder='ABC-1234'
                                    value={newPlateNo}
                                    onChange={(e) => setNewPlateNo(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>
                                    <div className='flex items-center gap-2'>
                                        <Gauge className='w-4 h-4' />
                                        Max Capacity
                                    </div>
                                </label>
                                <input
                                    type='number'
                                    className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-driver-primary focus:border-driver-primary transition-all outline-none'
                                    value={newMaxCapacity}
                                    onChange={(e) => setNewMaxCapacity(e.target.value)}
                                    min='1'
                                    required
                                />
                            </div>

                            <div className='flex gap-3 pt-2'>
                                <button
                                    type='button'
                                    onClick={() => setShowCreateBus(false)}
                                    className='flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors'
                                >
                                    Cancel
                                </button>
                                <button
                                    type='submit'
                                    disabled={isCreating}
                                    className='flex-1 py-3 px-4 bg-driver-primary hover:bg-driver-secondary text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70'
                                >
                                    {isCreating ? (
                                        <Loader2 className='w-5 h-5 animate-spin' />
                                    ) : (
                                        'Create Bus'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Bus dashboard */}
                {bus && (
                    <>
                        {/* Status card */}
                        <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                            <div className='flex items-center justify-between mb-4'>
                                <div className='flex items-center gap-3'>
                                    <div
                                        className={`w-12 h-12 rounded-xl flex items-center justify-center ${isTracking ? 'bg-green-100' : 'bg-gray-100'}`}
                                    >
                                        <BusIcon
                                            className={`w-6 h-6 ${isTracking ? 'text-green-600' : 'text-gray-500'}`}
                                        />
                                    </div>
                                    <div>
                                        <h2 className='font-bold text-gray-800 text-lg'>
                                            {bus.plate_no}
                                        </h2>
                                        <div className='flex items-center gap-2'>
                                            {isTracking ? (
                                                <span className='inline-flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full'>
                                                    <Radio className='w-3 h-3 animate-pulse' />
                                                    Live Tracking
                                                </span>
                                            ) : (
                                                <span className='inline-flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full'>
                                                    <Square className='w-3 h-3' />
                                                    Idle
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Location Status */}
                            {isTracking && (
                                <div className='mb-4 p-3 bg-gray-50 rounded-xl flex items-center gap-3'>
                                    <MapPin
                                        className={`w-5 h-5 ${
                                            locationStatus === 'success'
                                                ? 'text-green-500'
                                                : locationStatus === 'error'
                                                  ? 'text-red-500'
                                                  : locationStatus === 'sending'
                                                    ? 'text-yellow-500'
                                                    : 'text-gray-400'
                                        }`}
                                    />
                                    <span className='text-sm text-gray-600'>
                                        {locationStatus === 'sending' && 'Sending location...'}
                                        {locationStatus === 'success' && 'Location updated'}
                                        {locationStatus === 'error' && 'Location error'}
                                        {locationStatus === 'idle' && 'GPS Active'}
                                    </span>
                                    {locationStatus === 'success' && (
                                        <CheckCircle className='w-4 h-4 text-green-500 ml-auto' />
                                    )}
                                </div>
                            )}

                            {isTracking ? (
                                <button
                                    onClick={handleStopTracking}
                                    className='w-full py-3 px-4 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2'
                                >
                                    <Square className='w-5 h-5' />
                                    Stop Tracking
                                </button>
                            ) : (
                                <button
                                    onClick={handleStartTracking}
                                    className='w-full py-3 px-4 bg-green-500 hover:bg-green-600 text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2'
                                >
                                    <Play className='w-5 h-5' />
                                    Start Tracking
                                </button>
                            )}
                        </div>

                        {/* Occupancy card */}
                        <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
                            <div className='flex items-center gap-3 mb-6'>
                                <div className='w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center'>
                                    <Users className='w-5 h-5 text-blue-600' />
                                </div>
                                <h2 className='font-semibold text-gray-800'>Passengers Onboard</h2>
                            </div>

                            {/* Occupancy Display */}
                            <div className='text-center mb-6'>
                                <div className={`text-5xl font-bold ${getOccupancyColor()}`}>
                                    {occupancy}
                                </div>
                                <div className='text-gray-500 text-sm mt-1'>
                                    of {maxCapacity} seats
                                </div>

                                {/* Progress Bar */}
                                <div className='mt-4 h-3 bg-gray-200 rounded-full overflow-hidden'>
                                    <div
                                        className={`h-full rounded-full transition-all duration-300 ${getOccupancyBg()}`}
                                        style={{ width: `${(occupancy / maxCapacity) * 100}%` }}
                                    />
                                </div>
                            </div>

                            {/* Quick Controls */}
                            <div className='grid grid-cols-3 gap-3 mb-4'>
                                <button
                                    onClick={() => handleOccupancyChange(-5)}
                                    disabled={occupancy < 5}
                                    className='py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                                >
                                    -5
                                </button>
                                <button
                                    onClick={() => handleOccupancyChange(-1)}
                                    disabled={occupancy <= 0}
                                    className='py-3 bg-red-100 hover:bg-red-200 text-red-600 font-medium rounded-xl transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed'
                                >
                                    <Minus className='w-5 h-5' />
                                </button>
                                <button
                                    onClick={() => handleOccupancyChange(1)}
                                    disabled={occupancy >= maxCapacity}
                                    className='py-3 bg-green-100 hover:bg-green-200 text-green-600 font-medium rounded-xl transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed'
                                >
                                    <Plus className='w-5 h-5' />
                                </button>
                            </div>

                            <button
                                onClick={() => handleOccupancyChange(5)}
                                disabled={occupancy + 5 > maxCapacity}
                                className='w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                            >
                                +5 Passengers
                            </button>

                            {/* Full Warning */}
                            {occupancy >= maxCapacity && (
                                <div className='mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-center'>
                                    <div className='flex items-center justify-center gap-2 text-red-600 font-bold'>
                                        <AlertCircle className='w-5 h-5' />
                                        BUS IS FULL
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
