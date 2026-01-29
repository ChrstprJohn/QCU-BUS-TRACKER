import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getBuses, getRoutes } from '../lib/supabase';
import { useGeolocation, useNearbyRoutes, useFavorites } from '../hooks';
import { Navbar } from '../components/layout';
import { StatCard, RouteCard, SearchResults, NearbyRoutes, FavoriteRoutes } from '../components/ui';
import type { Route } from '../types';

export default function LandingPage() {
    const [stats, setStats] = useState({ activeBuses: 0, activeRoutes: 0 });
    const [routes, setRoutes] = useState<Route[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Geolocation hook
    const {
        latitude,
        longitude,
        error: locationError,
        isLoading: isLocationLoading,
        requestLocation,
        hasLocation,
    } = useGeolocation();

    // Nearby routes based on user location
    const { nearbyRoutes } = useNearbyRoutes(routes, latitude, longitude, {
        maxDistance: 2000, // 2km
        maxResults: 5,
    });

    // Favorites hook
    const { favoriteRoutes, isRouteFavorite, toggleRouteFavorite } = useFavorites();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [buses, routeList] = await Promise.all([getBuses(), getRoutes()]);
                const activeBuses = buses.filter((bus) => bus.is_tracking);
                setStats({ activeBuses: activeBuses.length, activeRoutes: routeList.length });
                // Map routes to match Route type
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

    // Filter routes based on search
    const filteredRoutes = routes.filter(
        (route) =>
            route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            route.code.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
        <div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100'>
            <Navbar />

            {/* Hero Section */}
            <section className='section-lg'>
                <div className='container mx-auto px-4'>
                    <div className='text-center max-w-3xl mx-auto'>
                        <h1 className='heading-hero mb-6'>
                            Track Your Bus in <span className='text-highlight'>Real-Time</span>
                        </h1>
                        <p className='text-lead mb-10'>
                            Know exactly when your bus arrives. Live tracking, occupancy updates,
                            and route information at your fingertips.
                        </p>

                        {/* Search Box */}
                        <div className='max-w-xl mx-auto relative'>
                            <div className='relative'>
                                <input
                                    type='text'
                                    placeholder='Search for a route (e.g., Route 1, Downtown Express)...'
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className='input-search'
                                />
                                <span className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg'>
                                    🔍
                                </span>
                            </div>

                            <SearchResults
                                routes={filteredRoutes}
                                searchQuery={searchQuery}
                                isVisible={!!searchQuery}
                                onClose={() => setSearchQuery('')}
                            />
                        </div>

                        {/* Quick Action */}
                        <div className='mt-8'>
                            <Link
                                to='/map'
                                className='link-arrow'
                            >
                                Or view all buses on the map
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className='section-sm'>
                <div className='container mx-auto px-4'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto'>
                        <StatCard
                            icon='🚌'
                            label='Active Buses'
                            value={stats.activeBuses}
                            iconBgClass='bg-emerald-100 text-emerald-600'
                            isLoading={isLoading}
                        />
                        <StatCard
                            icon='🗺️'
                            label='Active Routes'
                            value={stats.activeRoutes}
                            iconBgClass='bg-blue-100 text-blue-600'
                            isLoading={isLoading}
                        />
                    </div>
                </div>
            </section>

            {/* Nearby Routes Section */}
            <section className='section-sm'>
                <div className='container mx-auto px-4'>
                    <div className='max-w-xl mx-auto'>
                        <NearbyRoutes
                            routes={nearbyRoutes}
                            isLoading={isLocationLoading}
                            onRequestLocation={requestLocation}
                            locationError={locationError}
                            hasLocation={hasLocation}
                        />
                    </div>
                </div>
            </section>

            {/* Favorite Routes Section */}
            {favoriteRoutes.length > 0 && (
                <section className='section-sm'>
                    <div className='container mx-auto px-4'>
                        <div className='max-w-xl mx-auto'>
                            <FavoriteRoutes
                                favoriteRoutes={favoriteRoutes}
                                routes={routes}
                                onRemoveFavorite={toggleRouteFavorite}
                            />
                        </div>
                    </div>
                </section>
            )}

            {/* Routes Preview Section */}
            {routes.length > 0 && (
                <section className='section'>
                    <div className='container mx-auto px-4'>
                        <div className='section-header'>
                            <h2 className='section-title'>Available Routes</h2>
                            <p className='section-subtitle'>
                                Select a route to see live bus locations
                            </p>
                        </div>
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto'>
                            {routes.map((route) => (
                                <RouteCard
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
                </section>
            )}

            {/* Footer */}
            <footer className='footer mt-16'>
                <div className='footer-container'>
                    <p className='footer-text'>
                        © 2026 BusTracker. Real-time public transit tracking.
                    </p>
                </div>
            </footer>
        </div>
    );
}
