import { Link, useLocation } from 'react-router-dom';
import { Bus, Map, Menu, X, Home } from 'lucide-react';
import { useState } from 'react';
import { Container } from '../ui/Container';
import { cn } from '../../lib/utils';

interface NavbarProps {
    variant?: 'default' | 'transparent';
}

export function Navbar({ variant = 'default' }: NavbarProps) {
    const location = useLocation();
    const isMapPage = location.pathname === '/map';
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <nav
            className={cn(
                'sticky top-0 z-50 transition-all duration-300',
                variant === 'transparent'
                    ? 'bg-transparent absolute top-0 left-0 right-0'
                    : 'bg-white border-b border-slate-200/50 shadow-sm',
            )}
        >
            <Container>
                <div className='h-16 flex items-center justify-between'>
                    {/* Brand - Left */}
                    <Link
                        to='/'
                        className='flex items-center gap-3 group'
                    >
                        <div className='w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary-500/25 shadow-md shadow-primary-600/20'>
                            <Bus className='w-5 h-5 text-white' />
                        </div>
                        <span className='font-bold text-lg text-slate-900'>BusTracker</span>
                    </Link>

                    {/* Right Side - Actions (Fixed width to prevent logo movement) */}
                    <div className='hidden md:flex items-center gap-4 w-80 justify-end'>
                        {/* Landing Page - View Live Map Button */}
                        {!isMapPage && (
                            <Link
                                to='/map'
                                className='inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:shadow-lg hover:shadow-primary-600/30 transition-all duration-200 hover:-translate-y-0.5'
                            >
                                <Map className='w-4 h-4' />
                                View Live Map
                            </Link>
                        )}

                        {/* Map Page - Homepage Button */}
                        {isMapPage && (
                            <Link
                                to='/'
                                className='inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:shadow-lg hover:shadow-primary-600/30 transition-all duration-200 hover:-translate-y-0.5'
                            >
                                <Home className='w-4 h-4' />
                                Homepage
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className='md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-700'
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label='Toggle menu'
                    >
                        {isMobileMenuOpen ? (
                            <X className='w-6 h-6' />
                        ) : (
                            <Menu className='w-6 h-6' />
                        )}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className='md:hidden py-4 border-t border-slate-100 bg-white/95 backdrop-blur-sm animate-slide-down'>
                        <div className='flex flex-col gap-3'>
                            {/* Landing Page - View Live Map Button */}
                            {!isMapPage && (
                                <Link
                                    to='/map'
                                    className='flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold transition-all hover:shadow-lg hover:shadow-primary-600/30'
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    <Map className='w-5 h-5' />
                                    View Live Map
                                </Link>
                            )}

                            {/* Map Page - Homepage Button */}
                            {isMapPage && (
                                <Link
                                    to='/'
                                    className='flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold transition-all hover:shadow-lg hover:shadow-primary-600/30'
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    <Home className='w-5 h-5' />
                                    Homepage
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </Container>
        </nav>
    );
}
