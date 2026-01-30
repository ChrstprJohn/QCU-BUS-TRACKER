import { useEffect, useState, useMemo } from 'react';
import { getDrivers, getBuses, createDriver, updateDriver, deleteDriver } from '../lib/supabase';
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
    Plus,
    Edit,
    Trash2,
    Radio,
    UserX,
    AlertCircle,
    Loader2,
    Mail,
    User,
    Lock,
    Bus,
    Check,
    Users,
} from 'lucide-react';

type DbDriver = Database['public']['Tables']['drivers']['Row'];
type DbBus = Database['public']['Tables']['buses']['Row'];

interface Driver {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    assignedBus?: { id: string; plateNo: string; isTracking: boolean } | null;
}

function mapDbDriverToDriver(driver: DbDriver, buses: DbBus[]): Driver {
    const assignedBus = buses.find((b) => b.driver_id === driver.id);
    return {
        id: driver.id,
        name: driver.name,
        email: driver.email,
        createdAt: driver.created_at,
        assignedBus: assignedBus
            ? {
                  id: assignedBus.id,
                  plateNo: assignedBus.plate_no,
                  isTracking: assignedBus.is_tracking,
              }
            : null,
    };
}

export default function DriversPage() {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Form state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadDrivers();
    }, []);

    const loadDrivers = async () => {
        try {
            const [driversData, busesData] = await Promise.all([getDrivers(), getBuses()]);
            setDrivers(driversData.map((d) => mapDbDriverToDriver(d, busesData)));
        } catch (err) {
            console.error('Failed to load drivers:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Filter and pagination logic
    const filteredDrivers = useMemo(() => {
        return drivers.filter(
            (d) =>
                d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                d.email.toLowerCase().includes(searchTerm.toLowerCase()),
        );
    }, [drivers, searchTerm]);

    const totalPages = Math.ceil(filteredDrivers.length / itemsPerPage);
    const paginatedDrivers = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredDrivers.slice(start, start + itemsPerPage);
    }, [filteredDrivers, currentPage, itemsPerPage]);

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const openCreateModal = () => {
        setEditingDriver(null);
        setName('');
        setEmail('');
        setPassword('');
        setError('');
        setShowModal(true);
    };

    const openEditModal = (driver: Driver) => {
        setEditingDriver(driver);
        setName(driver.name);
        setEmail(driver.email);
        setPassword('');
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            if (editingDriver) {
                await updateDriver(editingDriver.id, {
                    name: name !== editingDriver.name ? name : undefined,
                    email: email !== editingDriver.email ? email : undefined,
                    password: password || undefined,
                });
            } else {
                if (!password) {
                    setError('Password is required for new drivers');
                    setIsSubmitting(false);
                    return;
                }
                await createDriver(name, email, password);
            }
            setShowModal(false);
            loadDrivers();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (driver: Driver) => {
        if (!confirm(`Are you sure you want to delete driver "${driver.name}"?`)) {
            return;
        }

        try {
            await deleteDriver(driver.id);
            loadDrivers();
        } catch (err) {
            console.error('Failed to delete driver:', err);
        }
    };

    // Stats
    const activeDrivers = drivers.filter((d) => d.assignedBus?.isTracking).length;
    const assignedDrivers = drivers.filter((d) => d.assignedBus).length;

    if (isLoading) {
        return (
            <div className='flex items-center justify-center min-h-[60vh]'>
                <div className='flex flex-col items-center gap-4'>
                    <Loader2 className='w-12 h-12 text-blue-600 animate-spin' />
                    <p className='text-gray-500 font-medium'>Loading drivers...</p>
                </div>
            </div>
        );
    }

    return (
        <div className='space-y-6'>
            {/* Page Header */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                <div>
                    <h1 className='text-2xl font-bold text-gray-800'>Drivers</h1>
                    <p className='text-gray-500 mt-1'>
                        Manage your fleet drivers ({drivers.length} total)
                    </p>
                </div>
                <Button
                    onClick={openCreateModal}
                    className='gap-2 w-full sm:w-auto'
                >
                    <Plus className='w-5 h-5' />
                    Add Driver
                </Button>
            </div>

            {/* Stats Cards */}
            <div className='grid grid-cols-2 sm:grid-cols-3 gap-4'>
                <div className='bg-white rounded-xl p-4 border border-gray-100 shadow-sm'>
                    <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center'>
                            <Users className='w-5 h-5 text-blue-600' />
                        </div>
                        <div>
                            <p className='text-2xl font-bold text-gray-800'>{drivers.length}</p>
                            <p className='text-sm text-gray-500'>Total Drivers</p>
                        </div>
                    </div>
                </div>
                <div className='bg-white rounded-xl p-4 border border-gray-100 shadow-sm'>
                    <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center'>
                            <Radio className='w-5 h-5 text-green-600' />
                        </div>
                        <div>
                            <p className='text-2xl font-bold text-gray-800'>{activeDrivers}</p>
                            <p className='text-sm text-gray-500'>Active Now</p>
                        </div>
                    </div>
                </div>
                <div className='bg-white rounded-xl p-4 border border-gray-100 shadow-sm col-span-2 sm:col-span-1'>
                    <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center'>
                            <Bus className='w-5 h-5 text-purple-600' />
                        </div>
                        <div>
                            <p className='text-2xl font-bold text-gray-800'>{assignedDrivers}</p>
                            <p className='text-sm text-gray-500'>Assigned to Bus</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder='Search by name or email...'
                className='max-w-md'
            />

            {/* Drivers Table */}
            <Card className='overflow-hidden'>
                {filteredDrivers.length === 0 ? (
                    <EmptyState
                        icon={UserX}
                        title={
                            searchTerm
                                ? 'No drivers match your search'
                                : 'No drivers registered yet'
                        }
                        description={
                            searchTerm
                                ? 'Try a different search term'
                                : 'Add your first driver to get started'
                        }
                        action={
                            !searchTerm && (
                                <Button
                                    onClick={openCreateModal}
                                    className='gap-2'
                                >
                                    <Plus className='w-4 h-4' />
                                    Add Driver
                                </Button>
                            )
                        }
                    />
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className='hidden md:block overflow-x-auto'>
                            <table className='w-full'>
                                <thead>
                                    <tr className='border-b border-gray-100'>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Driver
                                        </th>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Email
                                        </th>
                                        <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600 bg-gray-50/50'>
                                            Assigned Bus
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
                                    {paginatedDrivers.map((driver) => (
                                        <tr
                                            key={driver.id}
                                            className='border-b border-gray-50 hover:bg-gray-50/50 transition-colors'
                                        >
                                            <td className='py-4 px-6'>
                                                <div className='flex items-center gap-3'>
                                                    <div className='w-10 h-10 bg-blue-600/10 rounded-full flex items-center justify-center'>
                                                        <User className='w-5 h-5 text-blue-600' />
                                                    </div>
                                                    <div>
                                                        <span className='font-semibold text-gray-800 block'>
                                                            {driver.name}
                                                        </span>
                                                        <span className='text-xs text-gray-400'>
                                                            Joined{' '}
                                                            {new Date(
                                                                driver.createdAt,
                                                            ).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className='py-4 px-6'>
                                                <div className='flex items-center gap-2 text-gray-600'>
                                                    <Mail className='w-4 h-4 flex-shrink-0' />
                                                    <span className='truncate max-w-[200px]'>
                                                        {driver.email}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className='py-4 px-6'>
                                                {driver.assignedBus ? (
                                                    <div className='flex items-center gap-2'>
                                                        <div className='w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center'>
                                                            <Bus className='w-3.5 h-3.5 text-blue-600' />
                                                        </div>
                                                        <Badge variant='info'>
                                                            {driver.assignedBus.plateNo}
                                                        </Badge>
                                                    </div>
                                                ) : (
                                                    <span className='text-gray-400 text-sm italic'>
                                                        Not assigned
                                                    </span>
                                                )}
                                            </td>
                                            <td className='py-4 px-6'>
                                                {driver.assignedBus?.isTracking ? (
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
                                                        onClick={() => openEditModal(driver)}
                                                        className='p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                                                        title='Edit driver'
                                                    >
                                                        <Edit className='w-4 h-4' />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(driver)}
                                                        className='p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                                                        title='Delete driver'
                                                    >
                                                        <Trash2 className='w-4 h-4' />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className='md:hidden divide-y divide-gray-100'>
                            {paginatedDrivers.map((driver) => (
                                <div
                                    key={driver.id}
                                    className='p-4 space-y-3'
                                >
                                    <div className='flex items-start justify-between'>
                                        <div className='flex items-center gap-3'>
                                            <div className='w-12 h-12 bg-blue-600/10 rounded-full flex items-center justify-center'>
                                                <User className='w-6 h-6 text-blue-600' />
                                            </div>
                                            <div>
                                                <h3 className='font-semibold text-gray-800'>
                                                    {driver.name}
                                                </h3>
                                                <p className='text-sm text-gray-500 truncate max-w-[180px]'>
                                                    {driver.email}
                                                </p>
                                            </div>
                                        </div>
                                        {driver.assignedBus?.isTracking ? (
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

                                    <div className='flex items-center justify-between text-sm'>
                                        <div>
                                            <span className='text-gray-500'>Assigned Bus:</span>
                                            {driver.assignedBus ? (
                                                <Badge
                                                    variant='info'
                                                    className='ml-2'
                                                >
                                                    {driver.assignedBus.plateNo}
                                                </Badge>
                                            ) : (
                                                <span className='ml-2 text-gray-400 italic'>
                                                    None
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className='flex items-center justify-end gap-2 pt-2 border-t border-gray-100'>
                                        <button
                                            onClick={() => openEditModal(driver)}
                                            className='flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors'
                                        >
                                            <Edit className='w-4 h-4' />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(driver)}
                                            className='flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors'
                                        >
                                            <Trash2 className='w-4 h-4' />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            totalItems={filteredDrivers.length}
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

            {/* Add/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingDriver ? 'Edit Driver' : 'Add New Driver'}
            >
                <form
                    onSubmit={handleSubmit}
                    className='space-y-5'
                >
                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            <div className='flex items-center gap-2'>
                                <User className='w-4 h-4' />
                                Full Name
                            </div>
                        </label>
                        <Input
                            type='text'
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter driver's full name"
                            required
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            <div className='flex items-center gap-2'>
                                <Mail className='w-4 h-4' />
                                Email Address
                            </div>
                        </label>
                        <Input
                            type='email'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder='driver@example.com'
                            required
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            <div className='flex items-center gap-2'>
                                <Lock className='w-4 h-4' />
                                {editingDriver ? 'New Password (optional)' : 'Password'}
                            </div>
                        </label>
                        <Input
                            type='password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={
                                editingDriver ? 'Leave blank to keep current' : 'Enter password'
                            }
                            required={!editingDriver}
                        />
                        {!editingDriver && (
                            <p className='text-xs text-gray-500 mt-1'>
                                Driver will use this password to log in to the driver app
                            </p>
                        )}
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
                                    Saving...
                                </>
                            ) : editingDriver ? (
                                <>
                                    <Check className='w-4 h-4 mr-2' />
                                    Update Driver
                                </>
                            ) : (
                                <>
                                    <Plus className='w-4 h-4 mr-2' />
                                    Create Driver
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
