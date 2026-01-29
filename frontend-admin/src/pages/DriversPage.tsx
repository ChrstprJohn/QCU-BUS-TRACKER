import { useEffect, useState } from 'react';
import {
    getDrivers,
    getBuses,
    createDriver,
    updateDriver,
    deleteDriver,
} from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { Card } from '../components/ui';
import { Modal } from '../components/ui';
import { Button } from '../components/ui';
import { Input } from '../components/ui';
import { Badge } from '../components/ui';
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
    Search,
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
    const assignedBus = buses.find(b => b.driver_id === driver.id);
    return {
        id: driver.id,
        name: driver.name,
        email: driver.email,
        createdAt: driver.created_at,
        assignedBus: assignedBus
            ? { id: assignedBus.id, plateNo: assignedBus.plate_no, isTracking: assignedBus.is_tracking }
            : null,
    };
}

export default function DriversPage() {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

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
            setDrivers(driversData.map(d => mapDbDriverToDriver(d, busesData)));
        } catch (err) {
            console.error('Failed to load drivers:', err);
        } finally {
            setIsLoading(false);
        }
    };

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

    const filteredDrivers = drivers.filter(
        (d) =>
            d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            d.email.toLowerCase().includes(searchTerm.toLowerCase()),
    );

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
        <div>
            {/* Page Header */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                <div>
                    <h1 className='text-2xl font-bold text-gray-800'>Drivers</h1>
                    <p className='text-gray-500 mt-1'>Manage your fleet drivers</p>
                </div>
                <Button
                    onClick={openCreateModal}
                    className='gap-2'
                >
                    <Plus className='w-5 h-5' />
                    Add Driver
                </Button>
            </div>

            {/* Search Bar */}
            <div className='relative max-w-md'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400' />
                <input
                    type='text'
                    placeholder='Search drivers...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all outline-none'
                />
            </div>

            {/* Drivers Table */}
            <Card>
                {filteredDrivers.length === 0 ? (
                    <div className='flex flex-col items-center justify-center py-16 text-gray-400'>
                        <UserX className='w-16 h-16 mb-4' />
                        <p className='text-lg font-medium'>
                            {searchTerm
                                ? 'No drivers match your search'
                                : 'No drivers registered yet'}
                        </p>
                        <p className='text-sm mt-1'>
                            {searchTerm
                                ? 'Try a different search term'
                                : 'Add your first driver to get started'}
                        </p>
                    </div>
                ) : (
                    <div className='overflow-x-auto'>
                        <table className='w-full'>
                            <thead>
                                <tr className='border-b border-gray-100 bg-gray-50/50'>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Driver
                                    </th>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Email
                                    </th>
                                    <th className='text-left py-4 px-6 text-sm font-semibold text-gray-600'>
                                        Assigned Bus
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
                                {filteredDrivers.map((driver) => (
                                    <tr
                                        key={driver.id}
                                        className='border-b border-gray-50 hover:bg-gray-50/50 transition-colors'
                                    >
                                        <td className='py-4 px-6'>
                                            <div className='flex items-center gap-3'>
                                                <div className='w-10 h-10 bg-blue-600/10 rounded-full flex items-center justify-center'>
                                                    <User className='w-5 h-5 text-blue-600' />
                                                </div>
                                                <span className='font-semibold text-gray-800'>
                                                    {driver.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className='py-4 px-6'>
                                            <div className='flex items-center gap-2 text-gray-600'>
                                                <Mail className='w-4 h-4' />
                                                {driver.email}
                                            </div>
                                        </td>
                                        <td className='py-4 px-6'>
                                            {driver.assignedBus ? (
                                                <div className='flex items-center gap-2'>
                                                    <Bus className='w-4 h-4 text-blue-600' />
                                                    <Badge variant='info'>
                                                        {driver.assignedBus.plateNo}
                                                    </Badge>
                                                </div>
                                            ) : (
                                                <span className='text-gray-400 text-sm'>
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
                                            <div className='flex items-center justify-end gap-2'>
                                                <button
                                                    onClick={() => openEditModal(driver)}
                                                    className='p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-600/10 rounded-lg transition-colors'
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
                                    Saving...
                                </>
                            ) : editingDriver ? (
                                'Update Driver'
                            ) : (
                                'Create Driver'
                            )}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
