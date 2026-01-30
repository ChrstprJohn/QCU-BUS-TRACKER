import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Bus, Users, Route, LogOut, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/buses', icon: Bus, label: 'Buses' },
    { path: '/drivers', icon: Users, label: 'Drivers' },
    { path: '/routes', icon: Route, label: 'Routes' },
];

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
    const location = useLocation();
    const { user, logout } = useAuth();

    const handleNavClick = () => {
        if (onClose) onClose();
    };

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
            {/* Header */}
            <div className='flex items-center justify-between p-4 border-b border-white/10'>
                <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 bg-amber-400 rounded-lg flex items-center justify-center'>
                        <Bus className='w-6 h-6 text-blue-900' />
                    </div>
                    <div>
                        <h1 className='text-lg font-bold text-white'>Bus Tracker</h1>
                        <p className='text-xs text-white/60'>Admin Panel</p>
                    </div>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className='lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors'
                    >
                        <X className='w-5 h-5 text-white/70' />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className='flex-1 py-4 px-3 space-y-1 overflow-y-auto'>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={handleNavClick}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                                isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                                    : 'text-white/70 hover:text-white hover:bg-white/10'
                            }`}
                        >
                            <Icon className='w-5 h-5' />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* User section */}
            <div className='border-t border-white/10'>
                <div className='p-4'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center'>
                            <span className='text-sm font-medium text-white'>
                                {user?.name?.charAt(0).toUpperCase() || 'A'}
                            </span>
                        </div>
                        <div className='flex-1 min-w-0'>
                            <p className='text-sm font-medium text-white truncate'>
                                {user?.name || 'Admin'}
                            </p>
                            <p className='text-xs text-white/60 truncate'>{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className='flex items-center justify-center gap-2 w-full px-3 py-2.5 text-sm text-white/70 
                                   hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors'
                    >
                        <LogOut className='w-4 h-4' />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
