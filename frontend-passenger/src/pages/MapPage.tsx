import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import {
    useSupabaseTracking,
    useRouteFilter,
    useGeolocation,
    useETA,
    useBusSimulator,
} from '../hooks';
import { BusSidebar, Navbar } from '../components';
import {
    BusMarker,
    RoutePolyline,
    MapEmptyState,
    MapController,
    MobileMenuButton,
    RouteFilterBar,
    UserLocationMarker,
    LocationButton,
    MapStyleController,
} from '../components/map';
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
    const [centerOnUser, setCenterOnUser] = useState(false);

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
    const { selectedRoute, filteredBuses, clearFilter, setSelectedRouteId, selectedRouteId } =
        useRouteFilter(routes, allBuses);

    // ETA calculations
    const { calculateETAs } = useETA({
        userLat,
        userLng,
        alertDistance: 0.5,
    });

    // Calculate ETAs for all filtered buses
    // Note: ETAs require user location to be enabled
    const busETAs = useMemo(() => {
        // Only calculate ETAs if user location is available
        if (!userLat || !userLng) {
            return new Map();
        }
        return calculateETAs(filteredBuses);
    }, [calculateETAs, filteredBuses, userLat, userLng]);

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

            {/* Navbar */}
            <Navbar />

            {/* Location Permission Banner */}
            {!hasLocation && (
                <div className='bg-blue-50 border-b border-blue-200 px-4 py-3 flex items-center justify-between gap-4'>
                    <div className='flex items-center gap-3'>
                        <div className='w-2 h-2 bg-blue-600 rounded-full animate-pulse'></div>
                        <span className='text-sm font-medium text-blue-900'>
                            Enable location to see accurate ETAs for buses near you
                        </span>
                    </div>
                    <button
                        onClick={handleLocationClick}
                        disabled={isLocationLoading}
                        className='px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2'
                    >
                        {isLocationLoading ? (
                            <>
                                <span className='inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin'></span>
                                Finding...
                            </>
                        ) : (
                            <>📍 Enable Location</>
                        )}
                    </button>
                </div>
            )}

            {/* Main Content */}
            <div className='flex-1 flex overflow-hidden'>
                {/* Sidebar - Hidden on mobile by default */}
                <div
                    className={`
                        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                        lg:translate-x-0 transition-transform duration-300
                        fixed lg:relative z-40 h-[calc(100vh-4rem)] lg:h-auto
                    `}
                >
                    <BusSidebar
                        buses={allBuses}
                        selectedBusId={selectedBus}
                        onSelectBus={setSelectedBus}
                        isConnected={isConnected}
                        onClose={() => setIsSidebarOpen(false)}
                        routes={routes}
                        selectedRouteId={selectedRouteId}
                        onSelectRoute={setSelectedRouteId}
                        busETAs={busETAs}
                    />
                </div>

                {/* Mobile sidebar overlay */}
                {isSidebarOpen && (
                    <div
                        className='fixed inset-0 bg-black/50 z-30 lg:hidden'
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Map Container */}
                <div className='flex-1 relative h-[calc(100vh-4rem)]'>
                    {/* Mobile Menu Button - only show when sidebar is closed */}
                    {!isSidebarOpen && <MobileMenuButton onClick={() => setIsSidebarOpen(true)} />}

                    {/* Connection Status - Top Right */}
                    <div className='absolute top-4 right-4 z-10'>
                        <div className='flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white shadow-lg border border-slate-200'>
                            {isConnected ? (
                                <>
                                    <div className='relative flex h-2.5 w-2.5'>
                                        <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75'></span>
                                        <span className='relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500'></span>
                                    </div>
                                    <span className='text-sm font-semibold text-emerald-700'>
                                        Online
                                    </span>
                                </>
                            ) : (
                                <>
                                    <div className='w-2.5 h-2.5 rounded-full bg-red-500'></div>
                                    <span className='text-sm font-semibold text-red-700'>
                                        Offline
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Route Filter Bar - shows when filtering by route */}
                    <RouteFilterBar
                        selectedRoute={selectedRoute}
                        busCount={filteredBuses.length}
                        onClear={clearFilter}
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
                            zoomControl={false}
                        >
                            <ZoomControl position='bottomleft' />
                            {/* CartoDB Positron - Clean, minimal map with important landmarks only */}
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                                url='https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
                                maxNativeZoom={19}
                                maxZoom={20}
                            />

                            {/* Map styling controller - minimizes visual clutter */}
                            <MapStyleController />

                            <MapController
                                center={mapCenter}
                                busId={selectedBus}
                                selectedRoute={selectedRoute}
                            />

                            {/* Route Polylines - always visible, highlight selected route */}
                            {routes.map((route) => (
                                <RoutePolyline
                                    key={route.id}
                                    route={route}
                                    isVisible={true}
                                    isHighlighted={selectedRoute?.id === route.id}
                                />
                            ))}

                            {/* Bus Markers - show only filtered buses */}
                            {filteredBuses.map((bus) => {
                                const route = routes.find((r) => r.id === bus.routeId);
                                return (
                                    <BusMarker
                                        key={bus.id}
                                        bus={bus}
                                        onSelect={setSelectedBus}
                                        isSelected={selectedBus === bus.id}
                                        eta={busETAs.get(bus.id)?.eta}
                                        routeCode={route?.code}
                                        routeColor={route?.color}
                                    />
                                );
                            })}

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
                    {filteredBuses.length === 0 && (
                        <MapEmptyState
                            isConnected={isConnected}
                            selectedRoute={selectedRoute}
                            onClearFilter={clearFilter}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
