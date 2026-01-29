import { useEffect, useState } from 'react';
import { getBuses, getDrivers, createBus, deleteBus, assignDriverToBus } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Card } from '../components/ui';
import { Modal } from '../components/ui';
import { Button } from '../components/ui';
import { Input } from '../components/ui';
import { Badge } from '../components/ui';
import {
    Bus as BusIcon,
    Plus,
    Trash2,
    Radio,
    UserPlus,
    AlertCircle,
    Loader2,
    Search,
    Users,
    Hash,
    Gauge,
} from 'lucide-react';

type DbBus = Database['public']['Tables']['buses']['Row'];
type DbDriver = Database['public']['Tables']['drivers']['Row'];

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

interface Driver {
    id: string;
    name: string;
    email: string;
    assignedBus?: { id: string; plateNo: string } | null;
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

function mapDbDriverToDriver(driver: DbDriver, buses: DbBus[]): Driver {
    const assignedBus = buses.find((b) => b.driver_id === driver.id);
    return {
        id: driver.id,
        name: driver.name,
        email: driver.email,
        assignedBus: assignedBus ? { id: assignedBus.id, plateNo: assignedBus.plate_no } : null,
    };
}

export default function BusesPage() {
    const [buses, setBuses] = useState<Bus[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Form state
    const [plateNo, setPlateNo] = useState('');
    const [maxCapacity, setMaxCapacity] = useState('50');
    const [selectedDriverId, setSelectedDriverId] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [busesData, driversData] = await Promise.all([getBuses(), getDrivers()]);
            // Map to frontend types
            const mappedBuses = busesData.map((b) => mapDbBusToBus(b, driversData));
            const mappedDrivers = driversData.map((d) => mapDbDriverToDriver(d, busesData));
            setBuses(mappedBuses);
            setDrivers(mappedDrivers);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const openCreateModal = () => {
        setPlateNo('');
        setMaxCapacity('50');
        setSelectedDriverId('');
        setError('');
        setShowModal(true);
    };

    const openAssignModal = (bus: Bus) => {
        setSelectedBus(bus);
        setSelectedDriverId(bus.driverId || '');
        setError('');
        setShowAssignModal(true);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            await createBus(plateNo, parseInt(maxCapacity) || 50, selectedDriverId || undefined);
            setShowModal(false);
            loadData();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBus) return;

        setError('');
        setIsSubmitting(true);

        try {
            await assignDriverToBus(selectedBus.id, selectedDriverId);
            setShowAssignModal(false);
            loadData();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (bus: Bus) => {
        if (!confirm(`Are you sure you want to delete bus "${bus.plateNo}"?`)) {
            return;
        }

        try {
            await deleteBus(bus.id);
            loadData();
        } catch (err) {
            console.error('Failed to delete bus:', err);
        }
    };

    // Get available drivers (not assigned to any bus, or assigned to selected bus)
    const availableDrivers = drivers.filter(
        (d) => !d.assignedBus || (selectedBus && d.assignedBus?.id === selectedBus.id),
    );

    const filteredBuses = buses.filter(
        (b) =>
            b.plateNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.driverName?.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    if (isLoading) {
        return (
            <div className='flex items-center justify-center min-h-[60vh]'>
                <div className='flex flex-col items-center gap-4'>
                    <Loader2 className='w-12 h-12 text-blue-600 animate-spin' />
                    <p className='text-gray-500 font-medium'>Loading buses...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Page Header */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                <div>
                    <h1 className='text-2xl font-bold text-gray-800'>Buses</h1>
                    <p className='text-gray-500 mt-1'>Manage your bus fleet</p>
                </div>
                <Button
                    onClick={openCreateModal}
                    className='gap-2'
                >
                    <Plus className='w-5 h-5' />
                    Add Bus
                </Button>
            </div>

            {/* Search Bar */}
            <div className='relative max-w-md'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                <input
                    type='text'
                    placeholder='Search by plate number or driver...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none'
                />
            </div>

            {/* Buses Table */}
            <Card>
                {filteredBuses.length === 0 ? (
                    <div className='flex flex-col items-center justify-center py-16 text-gray-400'>
                        <BusIcon className='w-16 h-16 mb-4' />
                        <p className='text-lg font-medium'>
                            {searchTerm ? 'No buses match your search' : 'No buses registered yet'}
                        </p>
                        <p className='text-sm mt-1'>
                            {searchTerm
                                ? 'Try a different search term'
                                : 'Add your first bus to get started'}
                        </p>
                    </div>
                ) : (
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead>
                                <tr className='border-b border-gray-100 bg-gray-50/50'>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Plate No
                                    </th>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Capacity
                                    </th>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Driver
                                    </th>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Occupancy
                                    </th>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Status
                                    </th>
                                    <th className='text-right py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBuses.map((bus) => {
                                    const occupancyPercent = bus.currentOccupancy / bus.maxCapacity;
                                    return (
                                        <tr
                                            key={bus.id}
                                            className='border-b border-gray-50 hover:bg-gray-50/50 transition-colors'
                                        >
                                            <td className='py-4 px-6'>
                                                <div className='flex items-center gap-3'>
                                                    <div className='w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center'>
                                                        <BusIcon className='w-5 h-5 text-blue-600' />
                                                    </div>
                                                    <span className='font-semibold text-gray-800'>
                                                        {bus.plateNo}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className='py-4 px-6'>
                                                <div className='flex items-center gap-2 text-gray-600'>
                                                    <Users className='w-4 h-4' />
                                                    {bus.maxCapacity} seats
                                                </div>
                                            </td>
                                            <td className='py-4 px-6'>
                                                {bus.driverName ? (
                                                    <span className='text-gray-700'>
                                                        {bus.driverName}
                                                    </span>
                                                ) : (
                                                    <span className='text-gray-400 text-sm'>
                                                        Not assigned
                                                    </span>
                                                )}
                                            </td>
                                            <td className='py-4 px-6'>
                                                <div className='flex items-center gap-2'>
                                                    <div className='w-24 h-2 bg-gray-200 rounded-full overflow-hidden'>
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
                                            <td className='py-4 px-6'>
                                                {bus.isTracking ? (
                                                    <Badge
                                                        variant='success'
                                                        className='gap-1'
                                                    >
                                                        <Radio className='w-3 h-3 animate-pulse' />
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant='neutral'>Offline</Badge>
                                                )}
                                            </td>
                                            <td className='py-4 px-6'>
                                                <div className='flex items-center justify-end gap-2'>
                                                    <button
                                                        onClick={() => openAssignModal(bus)}
                                                        className='p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-600/10 rounded-lg transition-colors'
                                                        title='Assign driver'
                                                    >
                                                        <UserPlus className='w-4 h-4' />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(bus)}
                                                        className='p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                                                        title='Delete bus'
                                                    >
                                                        <Trash2 className='w-4 h-4' />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Create Bus Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title='Add New Bus'
            >
                <form
                    onSubmit={handleCreate}
                    className='space-y-5'
                >
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            <div className='flex items-center gap-2'>
                                <Hash className='w-4 h-4' />
                                Plate Number
                            </div>
                        </label>
                        <Input
                            type='text'
                            value={plateNo}
                            onChange={(e) => setPlateNo(e.target.value)}
                            placeholder='ABC-1234'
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
                        <Input
                            type='number'
                            value={maxCapacity}
                            onChange={(e) => setMaxCapacity(e.target.value)}
                            min='1'
                            required
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            <div className='flex items-center gap-2'>
                                <UserPlus className='w-4 h-4' />
                                Assign Driver (optional)
                            </div>
                        </label>
                        <select
                            value={selectedDriverId}
                            onChange={(e) => setSelectedDriverId(e.target.value)}
                            className='w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none bg-white'
                        >
                            <option value=''>-- No driver --</option>
                            {drivers
                                .filter((d) => !d.assignedBus)
                                .map((driver) => (
                                    <option
                                        key={driver.id}
                                        value={driver.id}
                                    >
                                        {driver.name}
                                    </option>
                                ))}
                        </select>
                    </div>

                    {error && (
                        <div className='p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600'>
                            <AlertCircle className='w-5 h-5' />
                            <span className='text-sm'>{error}</span>
                        </div>
                    )}

                    <div className='flex items-center justify-end gap-3 pt-4'>
                        <Button
                            type='button'
                            variant='secondary'
                            onClick={() => setShowModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type='submit'
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                    Creating...
                                </>
                            ) : (
                                'Create Bus'
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Assign Driver Modal */}
            <Modal
                isOpen={showAssignModal}
                onClose={() => setShowAssignModal(false)}
                title={`Assign Driver to ${selectedBus?.plateNo || ''}`}
            >
                <form
                    onSubmit={handleAssign}
                    className='space-y-5'
                >
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            <div className='flex items-center gap-2'>
                                <UserPlus className='w-4 h-4' />
                                Select Driver
                            </div>
                        </label>
                        <select
                            value={selectedDriverId}
                            onChange={(e) => setSelectedDriverId(e.target.value)}
                            className='w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none bg-white'
                        >
                            <option value=''>-- Unassign --</option>
                            {availableDrivers.map((driver) => (
                                <option
                                    key={driver.id}
                                    value={driver.id}
                                >
                                    {driver.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {error && (
                        <div className='p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600'>
                            <AlertCircle className='w-5 h-5' />
                            <span className='text-sm'>{error}</span>
                        </div>
                    )}

                    <div className='flex items-center justify-end gap-3 pt-4'>
                        <Button
                            type='button'
                            variant='secondary'
                            onClick={() => setShowAssignModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type='submit'
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                    Saving...
                                </>
                            ) : (
                                'Save Assignment'
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
