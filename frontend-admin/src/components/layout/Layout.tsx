import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Menu } from 'lucide-react';

export function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className='flex min-h-screen bg-gray-50'>
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className='fixed inset-0 bg-black/50 z-40 lg:hidden'
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* Main content */}
            <div className='flex-1 lg:ml-64'>
                {/* Mobile header */}
                <header className='lg:hidden sticky top-0 z-30 bg-white border-b border-gray-100 px-4 py-3'>
                    <div className='flex items-center gap-3'>
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className='p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors'
                        >
                            <Menu className='w-6 h-6 text-gray-700' />
                        </button>
                        <h1 className='text-lg font-bold text-gray-800'>Bus Tracker</h1>
                    </div>
                </header>

                <main className='p-4 lg:p-8 min-h-screen'>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default Layout;
