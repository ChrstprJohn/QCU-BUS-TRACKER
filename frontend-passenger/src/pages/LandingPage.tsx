import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Clock, Users, ArrowRight, Bus, Route, Zap, Pin } from 'lucide-react';
import { getBuses, getRoutes } from '../lib/supabase';
import { useFavorites } from '../hooks';
import { Navbar, Footer } from '../components/layout';
import {
    Container,
    Hero,
    HeroContent,
    HeroTitle,
    HeroSubtitle,
    Section,
    SectionHeader,
    StatCard,
    MinimalRouteCard,
    SearchResults,
    FeatureCard,
} from '../components/ui';
import type { Route as RouteType } from '../types';

export default function LandingPage() {
    const [stats, setStats] = useState({ activeBuses: 0, activeRoutes: 0 });
    const [routes, setRoutes] = useState<RouteType[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [pinnedCurrentPage, setPinnedCurrentPage] = useState(1);
    const ROUTES_PER_PAGE = 4;

    // Favorites hook
    const { favoriteRoutes, isRouteFavorite, toggleRouteFavorite } = useFavorites();

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
            setCurrentPage(1); // Reset to first page on new search
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [buses, routeList] = await Promise.all([getBuses(), getRoutes()]);
                const activeBuses = buses.filter((bus) => bus.is_tracking);
                setStats({ activeBuses: activeBuses.length, activeRoutes: routeList.length });
                setRoutes(
                    routeList.map((r) => ({
                        id: r.id,
                        name: r.name,
                        code: r.code,
                        color: r.color,
                        description: r.description ?? '',
                        path: r.path,
                        isActive: r.is_active,
                    })),
                );
            } catch (error) {
                console.error('Failed to load stats:', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    // Filter routes based on debounced search
    const filteredRoutes = routes.filter(
        (route) =>
            route.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
            route.code.toLowerCase().includes(debouncedSearchQuery.toLowerCase()),
    );

    // Pagination logic for all routes
    const totalPages = Math.ceil(filteredRoutes.length / ROUTES_PER_PAGE);
    const paginatedRoutes = filteredRoutes.slice(
        (currentPage - 1) * ROUTES_PER_PAGE,
        currentPage * ROUTES_PER_PAGE,
    );

    // Pagination logic for pinned routes
    const pinnedRoutesList = routes.filter((r) => favoriteRoutes.some((f) => f.id === r.id));
    const pinnedTotalPages = Math.ceil(pinnedRoutesList.length / ROUTES_PER_PAGE);
    const paginatedPinnedRoutes = pinnedRoutesList.slice(
        (pinnedCurrentPage - 1) * ROUTES_PER_PAGE,
        pinnedCurrentPage * ROUTES_PER_PAGE,
    );

    return (
        <div className='min-h-screen flex flex-col bg-slate-50'>
            <Navbar />

            {/* Scrollable Content Container */}
            <div className='flex-1 overflow-y-scroll scrollbar-hide'>
                {/* Hero Section */}
                <Hero variant='gradient'>
                    <HeroContent>
                        <Container size='lg'>
                            <div className='text-center max-w-4xl mx-auto'>
                                {/* Animated Background Elements */}
                                <div className='absolute inset-0 overflow-hidden pointer-events-none'>
                                    <div className='absolute top-20 left-10 w-72 h-72 bg-primary-300/10 rounded-full blur-3xl animate-pulse'></div>
                                    <div
                                        className='absolute bottom-20 right-10 w-72 h-72 bg-emerald-300/10 rounded-full blur-3xl animate-pulse'
                                        style={{ animationDelay: '1s' }}
                                    ></div>
                                </div>

                                {/* Title with Gradient - No Badge */}
                                <HeroTitle className='mb-6 bg-gradient-to-r from-slate-900 via-primary-600 to-slate-900 bg-clip-text text-transparent'>
                                    Real-Time Bus Tracking,{' '}
                                    <span className='block text-4xl md:text-5xl mt-2'>
                                        Made Simple
                                    </span>
                                </HeroTitle>

                                <HeroSubtitle className='mb-10 max-w-2xl mx-auto text-lg text-slate-600'>
                                    Track your bus in real-time, check occupancy, get accurate ETAs,
                                    and never miss your commute again. All powered by live GPS
                                    tracking.
                                </HeroSubtitle>

                                {/* CTA Buttons with Enhanced Styling */}
                                <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
                                    <Link
                                        to='/map'
                                        className='inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:shadow-2xl hover:shadow-primary-600/40 hover:-translate-y-1 transition-all duration-200 group'
                                    >
                                        <MapPin className='w-5 h-5 group-hover:scale-110 transition-transform' />
                                        View Live Map
                                        <ArrowRight className='w-4 h-4 group-hover:translate-x-1 transition-transform' />
                                    </Link>
                                    <a
                                        href='#routes'
                                        className='inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-slate-700 bg-white/50 backdrop-blur-sm border border-slate-200 hover:bg-white hover:border-slate-300 hover:shadow-lg transition-all duration-200'
                                    >
                                        <Route className='w-5 h-5' />
                                        Explore Routes
                                    </a>
                                </div>
                            </div>
                        </Container>
                    </HeroContent>
                </Hero>

                {/* Stats Section */}
                <Section
                    size='sm'
                    className='-mt-16 relative z-10'
                >
                    <Container size='md'>
                        <div className='flex justify-center items-center'>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8 w-full max-w-2xl'>
                                <div
                                    className='animate-wave'
                                    style={{ animationDelay: '0s' }}
                                >
                                    <StatCard
                                        icon={Bus}
                                        label='Active Buses'
                                        value={stats.activeBuses}
                                        iconBgClass='bg-emerald-100 text-emerald-600'
                                        isLoading={isLoading}
                                    />
                                </div>
                                <div
                                    className='animate-wave'
                                    style={{ animationDelay: '0.1s' }}
                                >
                                    <StatCard
                                        icon={Route}
                                        label='Active Routes'
                                        value={stats.activeRoutes}
                                        iconBgClass='bg-blue-100 text-blue-600'
                                        isLoading={isLoading}
                                    />
                                </div>
                            </div>
                        </div>
                    </Container>
                </Section>

                {/* Features Section */}
                <Section>
                    <Container size='lg'>
                        <SectionHeader
                            title='Why Use BusTracker?'
                            subtitle='Everything you need to make your commute easier'
                        />
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                            <FeatureCard
                                icon={MapPin}
                                title='Live Location'
                                description='See exactly where your bus is on the map with real-time GPS tracking.'
                                iconColor='bg-blue-100 text-blue-600'
                            />
                            <FeatureCard
                                icon={Clock}
                                title='Accurate ETAs'
                                description='Get estimated arrival times based on current traffic and bus speed.'
                                iconColor='bg-emerald-100 text-emerald-600'
                            />
                            <FeatureCard
                                icon={Users}
                                title='Occupancy Info'
                                description='Know how crowded the bus is before it arrives at your stop.'
                                iconColor='bg-amber-100 text-amber-600'
                            />
                        </div>
                    </Container>
                </Section>

                {/* Combined Routes Section - Side by Side Layout */}
                {routes.length > 0 && (
                    <Section
                        id='routes'
                        className='bg-white'
                    >
                        <Container size='lg'>
                            {/* Routes Header with Integrated Search */}
                            <div className='mb-8'>
                                <h2 className='text-3xl md:text-4xl font-bold text-slate-900 mb-6'>
                                    Routes
                                </h2>

                                {/* Search Bar Integrated */}
                                <div className='max-w-2xl relative mb-8'>
                                    <div className='relative group'>
                                        <div className='absolute inset-0 bg-gradient-to-r from-primary-600/30 to-emerald-600/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300'></div>
                                        <div className='relative'>
                                            <input
                                                type='text'
                                                placeholder='Search routes by name or number...'
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className='w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm text-slate-900 text-sm placeholder:text-slate-400 shadow-xl shadow-slate-300/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 hover:border-primary-300'
                                            />
                                            <Search className='absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-500' />
                                        </div>
                                    </div>

                                    <SearchResults
                                        routes={filteredRoutes}
                                        searchQuery={searchQuery}
                                        isVisible={!!searchQuery}
                                        onClose={() => setSearchQuery('')}
                                    />
                                </div>

                                <p className='text-lg text-slate-600 mb-2'>
                                    Easily track any bus in real-time with live GPS updates. Search
                                    by route name or number, view bus locations on the interactive
                                    map, and get accurate arrival times to plan your commute
                                    perfectly.
                                </p>
                            </div>

                            {/* Side by Side Layout */}
                            <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-96'>
                                {/* Pinned Routes (Left) */}
                                {favoriteRoutes.length > 0 && (
                                    <div className='flex flex-col justify-between h-full'>
                                        <div>
                                            <div className='flex items-center gap-3 mb-5'>
                                                <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100'>
                                                    <Pin className='w-4 h-4 text-blue-600' />
                                                </div>
                                                <h3 className='text-lg font-bold text-slate-900'>
                                                    Pinned Routes
                                                </h3>
                                                <span className='text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full'>
                                                    {pinnedRoutesList.length}
                                                </span>
                                            </div>

                                            {/* Pinned Routes Grid */}
                                            <div className='space-y-3'>
                                                {paginatedPinnedRoutes.map((route) => (
                                                    <MinimalRouteCard
                                                        key={route.id}
                                                        id={route.id}
                                                        code={route.code}
                                                        name={route.name}
                                                        color={route.color}
                                                        isFavorite={true}
                                                        onToggleFavorite={toggleRouteFavorite}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        {/* Pagination Controls for Pinned Routes */}
                                        {pinnedTotalPages > 1 && (
                                            <div className='flex items-center justify-between pt-4 mt-4 border-t border-slate-200'>
                                                <button
                                                    onClick={() =>
                                                        setPinnedCurrentPage((prev) =>
                                                            Math.max(1, prev - 1),
                                                        )
                                                    }
                                                    disabled={pinnedCurrentPage === 1}
                                                    className='px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                                                >
                                                    ← Previous
                                                </button>

                                                <div className='flex items-center gap-2'>
                                                    {Array.from(
                                                        { length: pinnedTotalPages },
                                                        (_, i) => i + 1,
                                                    ).map((page) => (
                                                        <button
                                                            key={page}
                                                            onClick={() =>
                                                                setPinnedCurrentPage(page)
                                                            }
                                                            className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                                                pinnedCurrentPage === page
                                                                    ? 'bg-primary-600 text-white'
                                                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                            }`}
                                                        >
                                                            {page}
                                                        </button>
                                                    ))}
                                                </div>

                                                <button
                                                    onClick={() =>
                                                        setPinnedCurrentPage((prev) =>
                                                            Math.min(pinnedTotalPages, prev + 1),
                                                        )
                                                    }
                                                    disabled={
                                                        pinnedCurrentPage === pinnedTotalPages
                                                    }
                                                    className='px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                                                >
                                                    Next →
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Available Routes (Right) */}
                                <div className='flex flex-col justify-between h-full'>
                                    <div>
                                        <div className='flex items-center gap-3 mb-5'>
                                            <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100'>
                                                <MapPin className='w-4 h-4 text-slate-600' />
                                            </div>
                                            <h3 className='text-lg font-bold text-slate-900'>
                                                All Routes
                                            </h3>
                                            <span className='text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full'>
                                                {filteredRoutes.length}
                                            </span>
                                        </div>

                                        {/* Available Routes Grid */}
                                        <div className='space-y-3'>
                                            {paginatedRoutes.map((route) => (
                                                <MinimalRouteCard
                                                    key={route.id}
                                                    id={route.id}
                                                    code={route.code}
                                                    name={route.name}
                                                    color={route.color}
                                                    isFavorite={isRouteFavorite(route.id)}
                                                    onToggleFavorite={toggleRouteFavorite}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    {/* Pagination Controls */}
                                    {totalPages > 1 && (
                                        <div className='flex items-center justify-between pt-4 mt-4 border-t border-slate-200'>
                                            <button
                                                onClick={() =>
                                                    setCurrentPage((prev) => Math.max(1, prev - 1))
                                                }
                                                disabled={currentPage === 1}
                                                className='px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                                            >
                                                ← Previous
                                            </button>

                                            <div className='flex items-center gap-2'>
                                                {Array.from(
                                                    { length: totalPages },
                                                    (_, i) => i + 1,
                                                ).map((page) => (
                                                    <button
                                                        key={page}
                                                        onClick={() => setCurrentPage(page)}
                                                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                                            currentPage === page
                                                                ? 'bg-primary-600 text-white'
                                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                        }`}
                                                    >
                                                        {page}
                                                    </button>
                                                ))}
                                            </div>

                                            <button
                                                onClick={() =>
                                                    setCurrentPage((prev) =>
                                                        Math.min(totalPages, prev + 1),
                                                    )
                                                }
                                                disabled={currentPage === totalPages}
                                                className='px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                                            >
                                                Next →
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Container>
                    </Section>
                )}

                {/* How It Works Section */}
                <Section className='bg-gradient-to-b from-slate-50 via-white to-slate-50'>
                    <Container size='lg'>
                        <SectionHeader
                            title='Get Started in Three Simple Steps'
                            subtitle='Real-time bus tracking, occupancy updates, and accurate ETAs — all in seconds'
                        />
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-8 relative'>
                            {/* Connection Lines */}
                            <div className='hidden md:block absolute top-16 left-1/4 right-1/4 h-1 bg-gradient-to-r from-primary-200 via-emerald-200 to-transparent'></div>

                            {[
                                {
                                    step: '01',
                                    title: 'Find Your Route',
                                    description:
                                        'Search for your route or browse available options. See all buses with live occupancy rates.',
                                    icon: Route,
                                    color: 'from-primary-500 to-primary-600',
                                    badge: 'Search',
                                },
                                {
                                    step: '02',
                                    title: 'Check Real-Time Occupancy',
                                    description:
                                        'View live bus locations on the map with real-time passenger capacity. Know if seats are available before boarding.',
                                    icon: Users,
                                    color: 'from-emerald-500 to-emerald-600',
                                    badge: 'Live Data',
                                },
                                {
                                    step: '03',
                                    title: 'Plan with Confidence',
                                    description:
                                        'Get accurate ETAs, stay informed with real-time updates, and never miss your bus again.',
                                    icon: Clock,
                                    color: 'from-blue-500 to-blue-600',
                                    badge: 'Smart Planning',
                                },
                            ].map((item, index) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.step}
                                        className='relative group'
                                    >
                                        <div className='relative bg-white border border-slate-200 rounded-2xl p-8 hover:border-slate-300 hover:shadow-md transition-all duration-300 group-hover:-translate-y-0.5'>
                                            {/* Step Number - Minimal */}
                                            <div className='flex items-start justify-between mb-6'>
                                                <div className='text-4xl font-bold text-slate-300 group-hover:text-slate-400 transition-colors'>
                                                    {item.step}
                                                </div>
                                            </div>

                                            {/* Icon - Minimal */}
                                            <div className='w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center mb-4'>
                                                <Icon className='w-5 h-5' />
                                            </div>

                                            <h3 className='font-semibold text-lg text-slate-900 mb-2'>
                                                {item.title}
                                            </h3>
                                            <p className='text-sm text-slate-600 leading-relaxed'>
                                                {item.description}
                                            </p>

                                            {/* Highlight Real-Time Feature - Subtle */}
                                            {index === 1 && (
                                                <div className='mt-4 pt-4 border-t border-slate-100'>
                                                    <p className='text-xs text-slate-600'>
                                                        ✨ Real-time updates every 5 seconds
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </Container>
                </Section>

                {/* CTA Section */}
                <Section
                    size='lg'
                    className='bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden'
                >
                    {/* Background Decorations */}
                    <div className='absolute inset-0 opacity-20 pointer-events-none'>
                        <div className='absolute top-20 left-20 w-40 h-40 bg-white rounded-full blur-3xl'></div>
                        <div className='absolute bottom-20 right-20 w-60 h-60 bg-primary-400 rounded-full blur-3xl'></div>
                    </div>

                    <Container size='md'>
                        <div className='relative text-center z-10'>
                            <div className='inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 mb-6 group'>
                                <Zap className='w-8 h-8 text-white group-hover:scale-110 transition-transform' />
                            </div>

                            <h2 className='text-3xl md:text-5xl font-bold text-white mb-6 leading-tight'>
                                Ready to Transform Your Commute?
                            </h2>
                            <p className='text-lg text-primary-100 mb-10 max-w-lg mx-auto leading-relaxed'>
                                Join thousands of commuters using BusTracker. Get real-time updates,
                                accurate ETAs, and never miss your bus again.
                            </p>

                            <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
                                <Link
                                    to='/map'
                                    className='inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold bg-white text-primary-600 hover:bg-primary-50 hover:shadow-2xl hover:shadow-primary-900/30 transition-all duration-200 hover:-translate-y-1 group'
                                >
                                    <Bus className='w-5 h-5 group-hover:scale-110 transition-transform' />
                                    Open Live Map
                                    <ArrowRight className='w-5 h-5 group-hover:translate-x-1 transition-transform' />
                                </Link>
                                <a
                                    href='#routes'
                                    className='inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white border-2 border-white/50 hover:border-white hover:bg-white/10 transition-all duration-200'
                                >
                                    <Route className='w-5 h-5' />
                                    Browse Routes
                                </a>
                            </div>
                        </div>
                    </Container>
                </Section>

                {/* Footer */}
                <Footer />
            </div>
        </div>
    );
}
