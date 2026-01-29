import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { useSupabaseTracking, useRouteFilter, useGeolocation, useETA, useBusSimulator } from '../hooks';
import { Header, BusSidebar } from '../components';
import {
    BusMarker,
    RoutePolyline,
    MapLegend,
    MapEmptyState,
    MapController,
    MobileMenuButton,
    RouteFilterBar,
    UserLocationMarker,
    LocationButton,
} from '../components/map';
import type { Route } from '../types';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issue with bundlers
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Default map center (Manila)
const DEFAULT_CENTER: [number, number] = [14.5995, 120.9842];

export default function MapPage() {
    // 🔄 Using Supabase for real-time data instead of local backend
    const { activeBuses, routes, isConnected, buses } = useSupabaseTracking();
    const [selectedBus, setSelectedBus] = useState<string | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showRoutes, setShowRoutes] = useState(true);
    const [centerOnUser, setCenterOnUser] = useState(false);
    const [focusedRoute, setFocusedRoute] = useState<Route | null>(null);

    // 🚌 SIMULATOR - Remove in production
    const { simulatedBuses, isEnabled: isSimulatorEnabled } = useBusSimulator(routes);

    // Merge real buses with simulated buses
    const allBuses = useMemo(() => {
        if (!isSimulatorEnabled) return activeBuses;
        const simBusArray = Array.from(simulatedBuses.values());
        return [...activeBuses, ...simBusArray];
    }, [activeBuses, simulatedBuses, isSimulatorEnabled]);

    // User location
    const {
        latitude: userLat,
        longitude: userLng,
        accuracy: userAccuracy,
        isLoading: isLocationLoading,
        requestLocation,
        hasLocation,
    } = useGeolocation({ watch: true });

    // Route filtering from URL params (use allBuses instead of activeBuses)
    const { selectedRoute, filteredBuses, isFiltered, clearFilter } = useRouteFilter(
        routes,
        allBuses,
    );

    // Sync focusedRoute with selectedRoute from URL on initial load
    useEffect(() => {
        if (selectedRoute && !focusedRoute) {
            setFocusedRoute(selectedRoute);
        }
    }, [selectedRoute, focusedRoute]);

    // ETA calculations
    const { calculateETAs } = useETA({
        userLat,
        userLng,
        alertDistance: 0.5,
    });

    // Calculate ETAs for all filtered buses
    const busETAs = useMemo(() => {
        return calculateETAs(filteredBuses);
    }, [calculateETAs, filteredBuses]);

    // Fix Leaflet default marker icons on mount
    useEffect(() => {
        delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: markerIcon2x,
            iconUrl: markerIcon,
            shadowUrl: markerShadow,
        });
    }, []);

    // Calculate map center based on user request, selected bus, or first filtered bus
    const selectedBusData = selectedBus ? buses.get(selectedBus) : null;
    const mapCenter: [number, number] | null =
        centerOnUser && hasLocation && userLat && userLng
            ? [userLat, userLng]
            : selectedBusData?.lat && selectedBusData?.lng
              ? [selectedBusData.lat, selectedBusData.lng]
              : filteredBuses.length > 0 && filteredBuses[0].lat && filteredBuses[0].lng
                ? [filteredBuses[0].lat, filteredBuses[0].lng]
                : null;

    // Handle location button click
    const handleLocationClick = () => {
        if (hasLocation) {
            setCenterOnUser(true);
            // Reset after centering
            setTimeout(() => setCenterOnUser(false), 100);
        } else {
            requestLocation();
        }
    };

    return (
        <div className='h-screen flex flex-col bg-slate-100'>
            {/* Simulator indicator - Remove in production */}
            {isSimulatorEnabled && (
                <div className='bg-amber-500 text-amber-950 text-xs text-center py-1 font-medium'>
                    🧪 Simulator Mode - {simulatedBuses.size} simulated buses
                </div>
            )}

            {/* Header */}
            <Header
                isConnected={isConnected}
                activeBusCount={isFiltered ? filteredBuses.length : allBuses.length}
            />

            {/* Main Content */}
            <div className='flex-1 flex overflow-hidden'>
                {/* Sidebar - Hidden on mobile by default */}
                <div
                    className={`
                        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                        lg:translate-x-0 transition-transform duration-300
                        fixed lg:relative z-20 h-[calc(100vh-4rem)] lg:h-auto
                    `}
                >
                    <BusSidebar
                        buses={filteredBuses}
                        selectedBusId={selectedBus}
                        onSelectBus={setSelectedBus}
                        isConnected={isConnected}
                    />
                </div>

                {/* Mobile sidebar overlay */}
                {isSidebarOpen && (
                    <div
                        className='fixed inset-0 bg-black/50 z-10 lg:hidden'
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Map Container */}
                <div className='flex-1 relative h-[calc(100vh-4rem)]'>
                    {/* Mobile Menu Button */}
                    <MobileMenuButton
                        isOpen={isSidebarOpen}
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    />

                    {/* Route Filter Bar - shows when filtering by route */}
                    <RouteFilterBar
                        selectedRoute={selectedRoute}
                        busCount={filteredBuses.length}
                        onClear={clearFilter}
                    />

                    {/* Route Legend */}
                    <MapLegend
                        routes={routes}
                        showRoutes={showRoutes}
                        onToggleRoutes={() => setShowRoutes(!showRoutes)}
                        selectedRouteId={focusedRoute?.id || selectedRoute?.id}
                        onSelectRoute={(route) => {
                            setFocusedRoute(route);
                            setShowRoutes(true); // Ensure routes are visible
                        }}
                    />

                    {/* Location Button */}
                    <div className='absolute bottom-24 right-4 z-10'>
                        <LocationButton
                            hasLocation={hasLocation}
                            isLoading={isLocationLoading}
                            onClick={handleLocationClick}
                        />
                    </div>

                    {/* Map */}
                    <div className='absolute inset-0'>
                        <MapContainer
                            center={DEFAULT_CENTER}
                            zoom={13}
                            style={{ height: '100%', width: '100%' }}
                            zoomControl={true}
                        >
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                            />

                            <MapController
                                center={mapCenter}
                                busId={selectedBus}
                                selectedRoute={focusedRoute || selectedRoute}
                            />

                            {/* Route Polylines - highlight focused or filtered route */}
                            {routes.map((route) => (
                                <RoutePolyline
                                    key={route.id}
                                    route={route}
                                    isVisible={showRoutes}
                                    isHighlighted={
                                        focusedRoute?.id === route.id ||
                                        selectedRoute?.id === route.id
                                    }
                                />
                            ))}

                            {/* Bus Markers - show only filtered buses */}
                            {filteredBuses.map((bus) => (
                                <BusMarker
                                    key={bus.id}
                                    bus={bus}
                                    onSelect={setSelectedBus}
                                    eta={busETAs.get(bus.id)?.eta}
                                />
                            ))}

                            {/* User Location Marker */}
                            {hasLocation && userLat && userLng && (
                                <UserLocationMarker
                                    latitude={userLat}
                                    longitude={userLng}
                                    accuracy={userAccuracy}
                                />
                            )}
                        </MapContainer>
                    </div>

                    {/* Empty State */}
                    {filteredBuses.length === 0 && <MapEmptyState isConnected={isConnected} />}
                </div>
            </div>
        </div>
    );
}
