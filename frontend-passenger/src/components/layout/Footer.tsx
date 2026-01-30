import { Link } from 'react-router-dom';
import { Bus, Github, Mail, MapPin } from 'lucide-react';
import { Container } from '../ui/Container';
import { cn } from '../../lib/utils';

interface FooterProps {
    className?: string;
}

export function Footer({ className }: FooterProps) {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={cn('bg-slate-900 text-slate-400', className)}>
            <Container>
                <div className='py-12 md:py-16'>
                    <div className='grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12'>
                        {/* Brand Column */}
                        <div className='md:col-span-2'>
                            <Link
                                to='/'
                                className='flex items-center gap-3 mb-4'
                            >
                                <div className='w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center'>
                                    <Bus className='w-5 h-5 text-white' />
                                </div>
                                <span className='font-bold text-xl text-white'>BusTracker</span>
                            </Link>
                            <p className='text-sm leading-relaxed max-w-sm mb-6'>
                                Real-time bus tracking for QCU campus. Know exactly when your bus
                                arrives with live updates, occupancy information, and route details.
                            </p>
                            <div className='flex items-center gap-4'>
                                <a
                                    href='https://github.com/ChrstprJohn/QCU-BUS-TRACKER'
                                    target='_blank'
                                    rel='noopener noreferrer'
                                    className='w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors'
                                >
                                    <Github className='w-5 h-5' />
                                </a>
                                <a
                                    href='mailto:support@bustracker.com'
                                    className='w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors'
                                >
                                    <Mail className='w-5 h-5' />
                                </a>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className='font-semibold text-white mb-4'>Quick Links</h4>
                            <ul className='space-y-3'>
                                <li>
                                    <Link
                                        to='/'
                                        className='text-sm hover:text-white transition-colors'
                                    >
                                        Home
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to='/map'
                                        className='text-sm hover:text-white transition-colors'
                                    >
                                        Live Map
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Contact */}
                        <div>
                            <h4 className='font-semibold text-white mb-4'>Contact</h4>
                            <ul className='space-y-3'>
                                <li className='flex items-start gap-2 text-sm'>
                                    <MapPin className='w-4 h-4 mt-0.5 flex-shrink-0' />
                                    <span>QCU Campus, Quezon City, Philippines</span>
                                </li>
                                <li className='flex items-center gap-2 text-sm'>
                                    <Mail className='w-4 h-4 flex-shrink-0' />
                                    <span>support@bustracker.com</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className='border-t border-slate-800 py-6'>
                    <div className='flex flex-col md:flex-row items-center justify-between gap-4 text-sm'>
                        <p>© {currentYear} QCU Bus Tracker. All rights reserved.</p>
                        <p className='text-slate-500'>Made with ❤️ for QCU Students</p>
                    </div>
                </div>
            </Container>
        </footer>
    );
}
