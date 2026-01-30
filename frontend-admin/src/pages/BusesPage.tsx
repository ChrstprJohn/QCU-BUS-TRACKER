import { useEffect, useState, useMemo } from 'react';
import {
    getBuses,
    getDrivers,
    createBus,
    deleteBus,
    assignDriverToBus,
    getRoutes,
    assignBusToRoute,
    unassignBusFromRoute,
} from '../lib/supabase';
import type { Database } from '../lib/database.types';
import {
    Card,
    Modal,
    Button,
    Input,
    Badge,
    Pagination,
    EmptyState,
    SearchInput,
} from '../components/ui';
import {
    Bus as BusIcon,
    Plus,
    Trash2,
    Radio,
    UserPlus,
    AlertCircle,
    Loader2,
    Users,
    Hash,
    Gauge,
    MapPin,
    X,
    Check,
    User,
    Route,
} from 'lucide-react';

type DbBus = Database['public']['Tables']['buses']['Row'];
type DbDriver = Database['public']['Tables']['drivers']['Row'];
type DbRoute = Database['public']['Tables']['routes']['Row'];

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

interface RouteData {
    id: string;
    name: string;
    code: string;
    color: string;
    isActive: boolean;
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

function mapDbRouteToRoute(route: DbRoute): RouteData {
    return {
        id: route.id,
        name: route.name,
        code: route.code,
        color: route.color,
        isActive: route.is_active,
    };
}

export default function BusesPage() {
    const [buses, setBuses] = useState<Bus[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [routes, setRoutes] = useState<RouteData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showRouteModal, setShowRouteModal] = useState(false);
    const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [routeSearchTerm, setRouteSearchTerm] = useState('');
    const [driverSearchTerm, setDriverSearchTerm] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Form state
    const [plateNo, setPlateNo] = useState('');
    const [maxCapacity, setMaxCapacity] = useState('50');
    const [selectedDriverId, setSelectedDriverId] = useState('');
    const [selectedRouteId, setSelectedRouteId] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [busesData, driversData, routesData] = await Promise.all([
                getBuses(),
                getDrivers(),
                getRoutes(),
            ]);
            const mappedBuses = busesData.map((b) => mapDbBusToBus(b, driversData));
            const mappedDrivers = driversData.map((d) => mapDbDriverToDriver(d, busesData));
            const mappedRoutes = routesData.map((r) => mapDbRouteToRoute(r));
            setBuses(mappedBuses);
            setDrivers(mappedDrivers);
            setRoutes(mappedRoutes);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Filter and pagination logic
    const filteredBuses = useMemo(() => {
        return buses.filter(
            (b) =>
                b.plateNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.driverName?.toLowerCase().includes(searchTerm.toLowerCase()),
        );
    }, [buses, searchTerm]);

    const totalPages = Math.ceil(filteredBuses.length / itemsPerPage);
    const paginatedBuses = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredBuses.slice(start, start + itemsPerPage);
    }, [filteredBuses, currentPage, itemsPerPage]);

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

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
        setDriverSearchTerm('');
        setError('');
        setShowAssignModal(true);
    };

    const openRouteModal = (bus: Bus) => {
        setSelectedBus(bus);
        setSelectedRouteId(bus.routeId || '');
        setRouteSearchTerm('');
        setError('');
        setShowRouteModal(true);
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

    const handleAssignRoute = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBus) return;

        setError('');
        setIsSubmitting(true);

        try {
            if (selectedRouteId) {
                await assignBusToRoute(selectedRouteId, selectedBus.id);
            } else {
                await unassignBusFromRoute(selectedBus.id);
            }
            setShowRouteModal(false);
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
    const availableDrivers = useMemo(() => {
        return drivers.filter(
            (d) => !d.assignedBus || (selectedBus && d.assignedBus?.id === selectedBus.id),
        );
    }, [drivers, selectedBus]);

    const filteredDriversForModal = useMemo(() => {
        return availableDrivers.filter(
            (d) =>
                d.name.toLowerCase().includes(driverSearchTerm.toLowerCase()) ||
                d.email.toLowerCase().includes(driverSearchTerm.toLowerCase()),
        );
    }, [availableDrivers, driverSearchTerm]);

    const filteredRoutes = useMemo(() => {
        return routes.filter(
            (r) =>
                r.name.toLowerCase().includes(routeSearchTerm.toLowerCase()) ||
                r.code.toLowerCase().includes(routeSearchTerm.toLowerCase()),
        );
    }, [routes, routeSearchTerm]);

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
        <div className='space-y-6'>
            {/* Page Header */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                <div>
                    <h1 className='text-2xl font-bold text-gray-800'>Buses</h1>
                    <p className='text-gray-500 mt-1'>
                        Manage your bus fleet ({buses.length} total)
                    </p>
                </div>
                <Button
                    onClick={openCreateModal}
                    className='gap-2 w-full sm:w-auto'
                >
                    <Plus className='w-5 h-5' />
                    Add Bus
                </Button>
            </div>

            {/* Search Bar */}
            <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder='Search by plate number or driver name...'
                className='max-w-md'
            />

            {/* Buses Table */}
            <Card className='overflow-hidden'>
                {filteredBuses.length === 0 ? (
                    <EmptyState
                        icon={BusIcon}
                        title={
                            searchTerm ? 'No buses match your search' : 'No buses registered yet'
                        }
                        description={
                            searchTerm
                                ? 'Try a different search term'
                                : 'Add your first bus to get started'
                        }
                        action={
                            !searchTerm && (
                                <Button
                                    onClick={openCreateModal}
                                    className='gap-2'
                                >
                                    <Plus className='w-4 h-4' />
                                    Add Bus
                                </Button>
                            )
                        }
                    />
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className='hidden lg:block overflow-x-auto'>
                            <table className='w-full'>
                                <thead>
                                    <tr className='border-b border-gray-100'>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Bus
                                        </th>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Capacity
                                        </th>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Driver
                                        </th>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Route
                                        </th>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Occupancy
                                        </th>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Status
                                        </th>
                                        <th className='text-right py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedBuses.map((bus) => {
                                        const occupancyPercent =
                                            bus.currentOccupancy / bus.maxCapacity;
                                        const route = routes.find((r) => r.id === bus.routeId);
                                        return (
                                            <tr
                                                key={bus.id}
                                                className='border-b border-gray-50 hover:bg-gray-50/50 transition-colors'
                                            >
                                                <td className='py-4 px-6'>
                                                    <div className='flex items-center gap-3'>
                                                        <div className='w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center flex-shrink-0'>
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
                                                        <div className='flex items-center gap-2'>
                                                            <div className='w-7 h-7 bg-green-100 rounded-full flex items-center justify-center'>
                                                                <User className='w-3.5 h-3.5 text-green-600' />
                                                            </div>
                                                            <span className='text-gray-700'>
                                                                {bus.driverName}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className='text-gray-400 text-sm italic'>
                                                            Not assigned
                                                        </span>
                                                    )}
                                                </td>
                                                <td className='py-4 px-6'>
                                                    {route ? (
                                                        <div
                                                            className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium'
                                                            style={{
                                                                backgroundColor: `${route.color}15`,
                                                                color: route.color,
                                                            }}
                                                        >
                                                            <div
                                                                className='w-2 h-2 rounded-full'
                                                                style={{
                                                                    backgroundColor: route.color,
                                                                }}
                                                            />
                                                            {route.code}
                                                        </div>
                                                    ) : (
                                                        <span className='text-gray-400 text-sm italic'>
                                                            No route
                                                        </span>
                                                    )}
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <div className='flex items-center gap-3'>
                                                        <div className='w-24 h-2.5 bg-gray-200 rounded-full overflow-hidden'>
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
                                                    <div className='flex items-center justify-end gap-1'>
                                                        <button
                                                            onClick={() => openRouteModal(bus)}
                                                            className='p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors'
                                                            title='Assign route'
                                                        >
                                                            <MapPin className='w-4 h-4' />
                                                        </button>
                                                        <button
                                                            onClick={() => openAssignModal(bus)}
                                                            className='p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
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

                        {/* Mobile Card View */}
                        <div className='lg:hidden divide-y divide-gray-100'>
                            {paginatedBuses.map((bus) => {
                                const occupancyPercent = bus.currentOccupancy / bus.maxCapacity;
                                const route = routes.find((r) => r.id === bus.routeId);
                                return (
                                    <div
                                        key={bus.id}
                                        className='p-4 space-y-3'
                                    >
                                        <div className='flex items-start justify-between'>
                                            <div className='flex items-center gap-3'>
                                                <div className='w-12 h-12 bg-blue-600/10 rounded-xl flex items-center justify-center'>
                                                    <BusIcon className='w-6 h-6 text-blue-600' />
                                                </div>
                                                <div>
                                                    <h3 className='font-semibold text-gray-800'>
                                                        {bus.plateNo}
                                                    </h3>
                                                    <p className='text-sm text-gray-500'>
                                                        {bus.maxCapacity} seats
                                                    </p>
                                                </div>
                                            </div>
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
                                        </div>

                                        <div className='grid grid-cols-2 gap-3 text-sm'>
                                            <div>
                                                <span className='text-gray-500'>Driver:</span>
                                                <p className='font-medium text-gray-800'>
                                                    {bus.driverName || (
                                                        <span className='text-gray-400 italic'>
                                                            Not assigned
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                            <div>
                                                <span className='text-gray-500'>Route:</span>
                                                {route ? (
                                                    <div
                                                        className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-0.5'
                                                        style={{
                                                            backgroundColor: `${route.color}15`,
                                                            color: route.color,
                                                        }}
                                                    >
                                                        <div
                                                            className='w-1.5 h-1.5 rounded-full'
                                                            style={{ backgroundColor: route.color }}
                                                        />
                                                        {route.code}
                                                    </div>
                                                ) : (
                                                    <p className='text-gray-400 italic'>No route</p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <div className='flex items-center justify-between text-sm mb-1'>
                                                <span className='text-gray-500'>Occupancy</span>
                                                <span
                                                    className={`font-medium ${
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
                                            <div className='w-full h-2 bg-gray-200 rounded-full overflow-hidden'>
                                                <div
                                                    className={`h-full rounded-full transition-all ${
                                                        bus.isFull
                                                            ? 'bg-red-500'
                                                            : occupancyPercent >= 0.7
                                                              ? 'bg-yellow-500'
                                                              : 'bg-green-500'
                                                    }`}
                                                    style={{ width: `${occupancyPercent * 100}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className='flex items-center justify-end gap-2 pt-2 border-t border-gray-100'>
                                            <button
                                                onClick={() => openRouteModal(bus)}
                                                className='flex items-center gap-1.5 px-3 py-1.5 text-sm text-purple-600 hover:bg-purple-50 rounded-lg transition-colors'
                                            >
                                                <MapPin className='w-4 h-4' />
                                                Route
                                            </button>
                                            <button
                                                onClick={() => openAssignModal(bus)}
                                                className='flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                                            >
                                                <UserPlus className='w-4 h-4' />
                                                Driver
                                            </button>
                                            <button
                                                onClick={() => handleDelete(bus)}
                                                className='flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                                            >
                                                <Trash2 className='w-4 h-4' />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            totalItems={filteredBuses.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={setCurrentPage}
                            onItemsPerPageChange={(items) => {
                                setItemsPerPage(items);
                                setCurrentPage(1);
                            }}
                        />
                    </>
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
                            className='w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none bg-white'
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
                            <AlertCircle className='w-5 h-5 flex-shrink-0' />
                            <span className='text-sm'>{error}</span>
                        </div>
                    )}

                    <div className='flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4'>
                        <Button
                            type='button'
                            variant='secondary'
                            onClick={() => setShowModal(false)}
                            className='w-full sm:w-auto'
                        >
                            Cancel
                        </Button>
                        <Button
                            type='submit'
                            disabled={isSubmitting}
                            className='w-full sm:w-auto'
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

            {/* Assign Driver Modal - Improved UI */}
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
                                <User className='w-4 h-4' />
                                Search Drivers
                            </div>
                        </label>
                        <SearchInput
                            value={driverSearchTerm}
                            onChange={setDriverSearchTerm}
                            placeholder='Search by name or email...'
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-3'>
                            <div className='flex items-center gap-2'>
                                <UserPlus className='w-4 h-4' />
                                Available Drivers ({filteredDriversForModal.length})
                            </div>
                        </label>
                        <div className='space-y-2 max-h-72 overflow-y-auto rounded-lg border border-gray-200 p-2'>
                            {/* Unassign option */}
                            <div
                                onClick={() => setSelectedDriverId('')}
                                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                                    selectedDriverId === ''
                                        ? 'bg-blue-50 border-2 border-blue-500 shadow-sm'
                                        : 'border-2 border-transparent hover:bg-gray-50'
                                }`}
                            >
                                <div className='w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center'>
                                    <X className='w-5 h-5 text-gray-400' />
                                </div>
                                <div className='flex-1'>
                                    <p className='font-medium text-gray-700'>Unassign Driver</p>
                                    <p className='text-sm text-gray-500'>
                                        Remove current driver assignment
                                    </p>
                                </div>
                                {selectedDriverId === '' && (
                                    <Check className='w-5 h-5 text-blue-600' />
                                )}
                            </div>

                            {filteredDriversForModal.length === 0 ? (
                                <div className='text-center py-8 text-gray-400'>
                                    <User className='w-8 h-8 mx-auto mb-2 opacity-50' />
                                    <p className='text-sm'>
                                        {driverSearchTerm
                                            ? 'No drivers match your search'
                                            : 'No available drivers'}
                                    </p>
                                </div>
                            ) : (
                                filteredDriversForModal.map((driver) => (
                                    <div
                                        key={driver.id}
                                        onClick={() => setSelectedDriverId(driver.id)}
                                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                                            selectedDriverId === driver.id
                                                ? 'bg-blue-50 border-2 border-blue-500 shadow-sm'
                                                : 'border-2 border-transparent hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className='w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center'>
                                            <User className='w-5 h-5 text-blue-600' />
                                        </div>
                                        <div className='flex-1 min-w-0'>
                                            <p className='font-medium text-gray-800 truncate'>
                                                {driver.name}
                                            </p>
                                            <p className='text-sm text-gray-500 truncate'>
                                                {driver.email}
                                            </p>
                                        </div>
                                        {selectedDriverId === driver.id && (
                                            <Check className='w-5 h-5 text-blue-600 flex-shrink-0' />
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className='p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600'>
                            <AlertCircle className='w-5 h-5 flex-shrink-0' />
                            <span className='text-sm'>{error}</span>
                        </div>
                    )}

                    <div className='flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4'>
                        <Button
                            type='button'
                            variant='secondary'
                            onClick={() => setShowAssignModal(false)}
                            className='w-full sm:w-auto'
                        >
                            Cancel
                        </Button>
                        <Button
                            type='submit'
                            disabled={isSubmitting}
                            className='w-full sm:w-auto'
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

            {/* Assign Route Modal - Improved UI */}
            <Modal
                isOpen={showRouteModal}
                onClose={() => setShowRouteModal(false)}
                title={`Assign Route to ${selectedBus?.plateNo || ''}`}
            >
                <form
                    onSubmit={handleAssignRoute}
                    className='space-y-5'
                >
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            <div className='flex items-center gap-2'>
                                <MapPin className='w-4 h-4' />
                                Search Routes
                            </div>
                        </label>
                        <SearchInput
                            value={routeSearchTerm}
                            onChange={setRouteSearchTerm}
                            placeholder='Search by route name or code...'
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-3'>
                            <div className='flex items-center gap-2'>
                                <Route className='w-4 h-4' />
                                Available Routes ({filteredRoutes.length})
                            </div>
                        </label>
                        <div className='space-y-2 max-h-72 overflow-y-auto rounded-lg border border-gray-200 p-2'>
                            {/* Unassign option */}
                            <div
                                onClick={() => setSelectedRouteId('')}
                                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                                    selectedRouteId === ''
                                        ? 'bg-blue-50 border-2 border-blue-500 shadow-sm'
                                        : 'border-2 border-transparent hover:bg-gray-50'
                                }`}
                            >
                                <div className='w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center'>
                                    <X className='w-5 h-5 text-gray-400' />
                                </div>
                                <div className='flex-1'>
                                    <p className='font-medium text-gray-700'>Unassign Route</p>
                                    <p className='text-sm text-gray-500'>
                                        Remove current route assignment
                                    </p>
                                </div>
                                {selectedRouteId === '' && (
                                    <Check className='w-5 h-5 text-blue-600' />
                                )}
                            </div>

                            {filteredRoutes.length === 0 ? (
                                <div className='text-center py-8 text-gray-400'>
                                    <MapPin className='w-8 h-8 mx-auto mb-2 opacity-50' />
                                    <p className='text-sm'>
                                        {routeSearchTerm
                                            ? 'No routes match your search'
                                            : 'No routes available'}
                                    </p>
                                </div>
                            ) : (
                                filteredRoutes.map((route) => (
                                    <div
                                        key={route.id}
                                        onClick={() => setSelectedRouteId(route.id)}
                                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                                            selectedRouteId === route.id
                                                ? 'bg-blue-50 border-2 border-blue-500 shadow-sm'
                                                : 'border-2 border-transparent hover:bg-gray-50'
                                        }`}
                                    >
                                        <div
                                            className='w-10 h-10 rounded-full flex items-center justify-center'
                                            style={{ backgroundColor: `${route.color}20` }}
                                        >
                                            <MapPin
                                                className='w-5 h-5'
                                                style={{ color: route.color }}
                                            />
                                        </div>
                                        <div className='flex-1 min-w-0'>
                                            <div className='flex items-center gap-2'>
                                                <p className='font-medium text-gray-800'>
                                                    {route.code}
                                                </p>
                                                {!route.isActive && (
                                                    <Badge
                                                        variant='neutral'
                                                        className='text-xs'
                                                    >
                                                        Inactive
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className='text-sm text-gray-500 truncate'>
                                                {route.name}
                                            </p>
                                        </div>
                                        <div
                                            className='w-4 h-4 rounded-full flex-shrink-0'
                                            style={{ backgroundColor: route.color }}
                                        />
                                        {selectedRouteId === route.id && (
                                            <Check className='w-5 h-5 text-blue-600 flex-shrink-0' />
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className='p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600'>
                            <AlertCircle className='w-5 h-5 flex-shrink-0' />
                            <span className='text-sm'>{error}</span>
                        </div>
                    )}

                    <div className='flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4'>
                        <Button
                            type='button'
                            variant='secondary'
                            onClick={() => setShowRouteModal(false)}
                            className='w-full sm:w-auto'
                        >
                            Cancel
                        </Button>
                        <Button
                            type='submit'
                            disabled={isSubmitting}
                            className='w-full sm:w-auto'
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className='w-4 h-4 animate-spin mr-2' />
                                    Saving...
                                </>
                            ) : (
                                'Assign Route'
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
