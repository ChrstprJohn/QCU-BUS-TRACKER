import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Bus, Users, Route, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
    className?: string;
}

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/buses', icon: Bus, label: 'Buses' },
    { path: '/drivers', icon: Users, label: 'Drivers' },
    { path: '/routes', icon: Route, label: 'Routes' },
];

export function Sidebar({ className = '' }: SidebarProps) {
    const location = useLocation();
    const { user, logout } = useAuth();

    return (
        <aside className={`sidebar z-10 ${className}`}>
            {/* Header */}
            <div className='sidebar-header'>
                <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 bg-amber-400 rounded-lg flex items-center justify-center'>
                        <Bus className='w-6 h-6 text-blue-900' />
                    </div>
                    <div>
                        <h1 className='text-lg font-bold text-white'>Bus Tracker</h1>
                        <p className='text-xs text-white/60'>Admin Panel</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className='sidebar-nav'>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`sidebar-link ${isActive ? 'active' : ''}`}
                        >
                            <Icon className='w-5 h-5' />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* User section */}
            <div className='mt-auto border-t border-white/10'>
                <div className='px-6 py-4'>
                    <div className='flex items-center gap-3 mb-3'>
                        <div className='w-10 h-10 bg-white/10 rounded-full flex items-center justify-center'>
                            <span className='text-sm font-medium'>
                                {user?.name?.charAt(0).toUpperCase() || 'A'}
                            </span>
                        </div>
                        <div className='flex-1 min-w-0'>
                            <p className='text-sm font-medium truncate'>{user?.name || 'Admin'}</p>
                            <p className='text-xs text-white/60 truncate'>{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className='flex items-center gap-2 w-full px-3 py-2 text-sm text-white/70 
                                   hover:text-white hover:bg-white/10 rounded-lg transition-colors'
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
