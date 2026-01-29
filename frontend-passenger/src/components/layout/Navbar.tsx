import { Link, useLocation } from 'react-router-dom';

interface NavbarProps {
    variant?: 'default' | 'transparent';
}

export function Navbar({ variant = 'default' }: NavbarProps) {
    const location = useLocation();
    const isMapPage = location.pathname === '/map';

    const navClass =
        variant === 'transparent' ? 'bg-transparent absolute top-0 left-0 right-0 z-50' : 'navbar';

    return (
        <nav className={navClass}>
            <div className='navbar-container'>
                {/* Brand */}
                <Link
                    to='/'
                    className='navbar-brand'
                >
                    <div className='navbar-logo'>
                        <span className='text-xl'>🚌</span>
                    </div>
                    <span className='navbar-title'>BusTracker</span>
                </Link>

                {/* Navigation Actions */}
                <div className='flex items-center gap-4'>
                    {!isMapPage && (
                        <Link
                            to='/map'
                            className='btn-primary'
                        >
                            View Live Map
                        </Link>
                    )}
                    {isMapPage && (
                        <Link
                            to='/'
                            className='btn-secondary'
                        >
                            ← Back to Home
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
