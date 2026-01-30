import { useState, useEffect, useCallback } from 'react';
import {
    MapContainer,
    TileLayer,
    Polyline,
    useMapEvents,
    Marker,
    Popup,
    useMap,
    CircleMarker,
} from 'react-leaflet';
import L from 'leaflet';
import {
    Plus,
    Trash2,
    Edit,
    Save,
    Route as RouteIcon,
    Eye,
    EyeOff,
    Navigation,
    Loader2,
    X,
    MapPin,
    Undo2,
    RotateCcw,
    MousePointer,
} from 'lucide-react';
import { Button, Card, Badge } from '../components';
import {
    getRoutes as fetchRoutesFromDb,
    createRoute as createRouteInDb,
    updateRoute as updateRouteInDb,
    deleteRoute as deleteRouteFromDb,
} from '../lib/supabase';
import type { Database } from '../lib/database.types';
import 'leaflet/dist/leaflet.css';
import ReactDom from 'react-dom';

type DbRoute = Database['public']['Tables']['routes']['Row'];

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface RouteData {
    id: string;
    name: string;
    code: string;
    color: string;
    description: string;
    stops: { id: string; name: string; lat: number; lng: number; order: number }[];
    path: [number, number][];
    isActive: boolean;
    createdAt: string;
}

const ROUTE_COLORS = [
    { name: 'Red', value: '#dc2626' },
    { name: 'Blue', value: '#2563eb' },
    { name: 'Green', value: '#16a34a' },
    { name: 'Orange', value: '#ea580c' },
    { name: 'Purple', value: '#9333ea' },
    { name: 'Teal', value: '#0d9488' },
    { name: 'Pink', value: '#db2777' },
    { name: 'Indigo', value: '#4f46e5' },
];

// Create numbered marker icon
function createNumberedIcon(number: number, color: string): L.DivIcon {
    return L.divIcon({
        className: 'custom-numbered-marker',
        html: `
            <div style="
                background-color: ${color};
                color: white;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 12px;
                border: 3px solid white;
                box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            ">${number}</div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
    });
}

// OSRM API to get route between two points along roads
async function getRouteBetweenPoints(
    from: [number, number],
    to: [number, number],
): Promise<[number, number][]> {
    const coordinates = `${from[1]},${from[0]};${to[1]},${to[0]}`;

    try {
        const response = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`,
        );
        const data = await response.json();

        if (data.code === 'Ok' && data.routes?.[0]?.geometry?.coordinates) {
            return data.routes[0].geometry.coordinates.map(
                ([lng, lat]: [number, number]) => [lat, lng] as [number, number],
            );
        }
    } catch (error) {
        console.error('OSRM routing error:', error);
    }

    // Fallback to straight line
    return [from, to];
}

// Component to handle map clicks for drawing
function MapClickHandler({
    onMapClick,
    isDrawing,
}: {
    onMapClick: (lat: number, lng: number) => void;
    isDrawing: boolean;
}) {
    useMapEvents({
        click: (e) => {
            if (isDrawing) {
                onMapClick(e.latlng.lat, e.latlng.lng);
            }
        },
    });
    return null;
}

// Component to fix map size and keep it updated
function MapController({ onReady }: { onReady?: () => void }) {
    const map = useMap();

    useEffect(() => {
        // Force a resize event on the map container
        const forceResize = () => {
            map.invalidateSize();
        };

        // Use ResizeObserver to detect container size changes
        const resizeObserver = new ResizeObserver(() => {
            requestAnimationFrame(() => {
                map.invalidateSize();
            });
        });

        const container = map.getContainer();
        if (container) {
            resizeObserver.observe(container);
        }

        // Multiple resize calls to ensure proper rendering
        const timers = [
            setTimeout(forceResize, 50),
            setTimeout(forceResize, 100),
            setTimeout(forceResize, 200),
            setTimeout(forceResize, 300),
            setTimeout(forceResize, 500),
            setTimeout(() => {
                forceResize();
                onReady?.();
            }, 800),
            // Extra safety checks for slow loads
            setTimeout(forceResize, 1200),
            setTimeout(forceResize, 2000),
        ];

        // Also invalidate on visibility change
        const handleVisibility = () => {
            if (document.visibilityState === 'visible') {
                setTimeout(forceResize, 100);
            }
        };

        // Trigger on window resize
        window.addEventListener('resize', forceResize);
        document.addEventListener('visibilitychange', handleVisibility);

        // Immediate invalidation
        forceResize();

        // One more try with requestAnimationFrame
        requestAnimationFrame(() => {
            forceResize();
            requestAnimationFrame(forceResize);
        });

        return () => {
            timers.forEach(clearTimeout);
            window.removeEventListener('resize', forceResize);
            document.removeEventListener('visibilitychange', handleVisibility);
            resizeObserver.disconnect();
        };
    }, [map, onReady]);

    return null;
}

// Full screen route editor modal
function RouteEditorModal({
    isOpen,
    onClose,
    onSave,
    editingRoute,
    defaultCenter,
}: {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: {
        name: string;
        code: string;
        color: string;
        description: string;
        path: [number, number][];
    }) => Promise<void>;
    editingRoute: RouteData | null;
    defaultCenter: [number, number];
}) {
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        color: ROUTE_COLORS[0].value,
        description: '',
    });
    const [waypoints, setWaypoints] = useState<[number, number][]>([]);
    const [currentPath, setCurrentPath] = useState<[number, number][]>([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [isRouting, setIsRouting] = useState(false);
    const [useRoadSnapping, setUseRoadSnapping] = useState(true);
    const [formError, setFormError] = useState('');
    const [mapReady, setMapReady] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Reset state when modal opens/closes
    useEffect(() => {
        if (isOpen) {
            if (editingRoute) {
                setFormData({
                    name: editingRoute.name,
                    code: editingRoute.code,
                    color: editingRoute.color,
                    description: editingRoute.description,
                });
                setCurrentPath(editingRoute.path);
                setWaypoints([]);
            } else {
                setFormData({
                    name: '',
                    code: '',
                    color: ROUTE_COLORS[0].value,
                    description: '',
                });
                setCurrentPath([]);
                setWaypoints([]);
            }
            setFormError('');
            setIsDrawing(false);
            setMapReady(false);
        }
    }, [isOpen, editingRoute]);

    const handleMapClick = useCallback(
        async (lat: number, lng: number) => {
            const newWaypoint: [number, number] = [lat, lng];
            const newWaypoints = [...waypoints, newWaypoint];
            setWaypoints(newWaypoints);

            if (useRoadSnapping && newWaypoints.length >= 2) {
                setIsRouting(true);
                try {
                    // Get route only between the last two waypoints
                    const lastWaypoint = waypoints[waypoints.length - 1];
                    const segmentPath = await getRouteBetweenPoints(lastWaypoint, newWaypoint);

                    // Append new segment to existing path (skip first point to avoid duplicate)
                    setCurrentPath((prev) => {
                        if (prev.length === 0) {
                            return segmentPath;
                        }
                        return [...prev, ...segmentPath.slice(1)];
                    });
                } catch (error) {
                    console.error('Routing failed:', error);
                    setCurrentPath((prev) => [...prev, newWaypoint]);
                } finally {
                    setIsRouting(false);
                }
            } else {
                // No road snapping - just add the point
                setCurrentPath((prev) => [...prev, newWaypoint]);
            }
        },
        [waypoints, useRoadSnapping],
    );

    const handleUndo = useCallback(async () => {
        if (waypoints.length === 0) return;

        const newWaypoints = waypoints.slice(0, -1);
        setWaypoints(newWaypoints);

        if (newWaypoints.length === 0) {
            setCurrentPath([]);
        } else if (useRoadSnapping && newWaypoints.length >= 2) {
            // Rebuild the entire path
            setIsRouting(true);
            try {
                let fullPath: [number, number][] = [];
                for (let i = 0; i < newWaypoints.length - 1; i++) {
                    const segmentPath = await getRouteBetweenPoints(
                        newWaypoints[i],
                        newWaypoints[i + 1],
                    );
                    if (fullPath.length === 0) {
                        fullPath = segmentPath;
                    } else {
                        fullPath = [...fullPath, ...segmentPath.slice(1)];
                    }
                }
                setCurrentPath(fullPath);
            } catch (error) {
                setCurrentPath(newWaypoints);
            } finally {
                setIsRouting(false);
            }
        } else {
            setCurrentPath(newWaypoints);
        }
    }, [waypoints, useRoadSnapping]);

    const handleClear = useCallback(() => {
        setWaypoints([]);
        setCurrentPath([]);
    }, []);

    const handleSubmit = async () => {
        if (!formData.name.trim()) {
            setFormError('Route name is required');
            return;
        }
        if (!formData.code.trim()) {
            setFormError('Route code is required');
            return;
        }
        if (currentPath.length < 2) {
            setFormError('Please draw a route with at least 2 points');
            return;
        }

        setIsSaving(true);
        try {
            await onSave({
                ...formData,
                path: currentPath,
            });
        } catch (error: any) {
            setFormError(error.message || 'Failed to save route');
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            // Also hide the sidebar if possible by targeting it
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) (sidebar as HTMLElement).style.zIndex = '0';
        }
        return () => {
            document.body.style.overflow = 'unset';
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) (sidebar as HTMLElement).style.zIndex = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    // Use portal to move the modal to document.body, avoiding parent padding/margins
    return ReactDom.createPortal(
        <div className='fixed inset-0 z-[9999] flex flex-col md:flex-row h-screen w-screen bg-white m-0 p-0 overflow-hidden'>
            {/* Form Panel - Responsive */}
            <div className='w-full md:w-96 bg-white shadow-xl flex flex-col border-r border-gray-200 h-1/3 md:h-full z-20 order-2 md:order-1'>
                {/* Header */}
                <div className='flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50'>
                    <h2 className='text-lg font-semibold text-gray-900'>
                        {editingRoute ? 'Edit Route' : 'Create Route'}
                    </h2>
                    <button
                        onClick={onClose}
                        className='p-1.5 rounded-lg hover:bg-gray-200 transition-colors'
                    >
                        <X className='w-5 h-5 text-gray-500' />
                    </button>
                </div>

                {/* Form Content */}
                <div className='flex-1 overflow-y-auto p-4 space-y-4'>
                    {formError && (
                        <div className='p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm'>
                            {formError}
                        </div>
                    )}

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                            Route Name
                        </label>
                        <input
                            type='text'
                            placeholder='e.g., Downtown Loop'
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                            Route Code
                        </label>
                        <input
                            type='text'
                            placeholder='e.g., R1'
                            value={formData.code}
                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                            Description
                        </label>
                        <input
                            type='text'
                            placeholder='Brief description'
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                            }
                            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        />
                    </div>

                    <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                            Route Color
                        </label>
                        <div className='flex gap-2 flex-wrap'>
                            {ROUTE_COLORS.map((color) => (
                                <button
                                    key={color.value}
                                    type='button'
                                    onClick={() => setFormData({ ...formData, color: color.value })}
                                    className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                                        formData.color === color.value
                                            ? 'ring-2 ring-offset-2 ring-gray-400 scale-110'
                                            : ''
                                    }`}
                                    style={{ backgroundColor: color.value }}
                                    title={color.name}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Drawing Controls */}
                    <div className='border-t border-gray-200 pt-4'>
                        <div className='flex items-center justify-between mb-3'>
                            <label className='block text-sm font-medium text-gray-700'>
                                Draw Route
                            </label>
                            <button
                                onClick={() => setIsDrawing(!isDrawing)}
                                disabled={isRouting}
                                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                                    isDrawing
                                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                                }`}
                            >
                                {isDrawing ? 'Stop Drawing' : 'Start Drawing'}
                            </button>
                        </div>

                        {/* Road Snapping Toggle */}
                        <div className='flex items-center justify-between p-3 bg-blue-50 rounded-lg mb-3'>
                            <div className='flex items-center gap-2'>
                                <Navigation className='w-4 h-4 text-blue-600' />
                                <span className='text-sm font-medium text-blue-900'>
                                    Snap to Roads
                                </span>
                            </div>
                            <button
                                type='button'
                                onClick={() => setUseRoadSnapping(!useRoadSnapping)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                    useRoadSnapping ? 'bg-blue-600' : 'bg-gray-300'
                                }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                        useRoadSnapping ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                                />
                            </button>
                        </div>

                        {/* Action Buttons */}
                        <div className='flex gap-2'>
                            <button
                                onClick={handleUndo}
                                disabled={waypoints.length === 0 || isRouting}
                                className='flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed'
                            >
                                <Undo2 className='w-4 h-4' />
                                Undo
                            </button>
                            <button
                                onClick={handleClear}
                                disabled={waypoints.length === 0 || isRouting}
                                className='flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed'
                            >
                                <RotateCcw className='w-4 h-4' />
                                Clear
                            </button>
                        </div>

                        {/* Status */}
                        <div className='mt-3 space-y-1'>
                            {isRouting && (
                                <div className='flex items-center gap-2 text-sm text-blue-600'>
                                    <Loader2 className='w-4 h-4 animate-spin' />
                                    Calculating route...
                                </div>
                            )}
                            {isDrawing && !isRouting && (
                                <div className='flex items-center gap-2 text-sm text-green-600'>
                                    <MousePointer className='w-4 h-4' />
                                    Click on the map to add waypoints
                                </div>
                            )}
                            {waypoints.length > 0 && (
                                <div className='flex items-center gap-2 text-sm text-gray-600'>
                                    <MapPin className='w-4 h-4' />
                                    {waypoints.length} waypoint{waypoints.length > 1 ? 's' : ''} •{' '}
                                    {currentPath.length} path points
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className='p-4 border-t border-gray-200 bg-gray-50 flex gap-3'>
                    <Button
                        variant='secondary'
                        onClick={onClose}
                        className='flex-1'
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSaving}
                        className='flex-1'
                    >
                        {isSaving ? (
                            <Loader2 className='w-4 h-4 animate-spin' />
                        ) : (
                            <Save className='w-4 h-4' />
                        )}
                        {editingRoute ? 'Update' : 'Create'}
                    </Button>
                </div>
            </div>

            {/* Map Panel - Responsive */}
            <div
                className='flex-1 relative h-2/3 md:h-full order-1 md:order-2 bg-gray-100'
                style={{ minHeight: '0' }}
            >
                {!mapReady && (
                    <div className='absolute inset-0 flex items-center justify-center bg-gray-100 z-20'>
                        <div className='flex flex-col items-center gap-3'>
                            <Loader2 className='w-8 h-8 animate-spin text-blue-600' />
                            <span className='text-gray-600'>Loading map...</span>
                        </div>
                    </div>
                )}

                {/* Ensure absolute positioning context for map */}
                <div className='absolute inset-0 z-0'>
                    <MapContainer
                        center={editingRoute?.path?.[0] || defaultCenter}
                        zoom={14}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <MapController onReady={() => setMapReady(true)} />
                        {/* Force tile redraw on resize */}
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                            keepBuffer={4}
                            updateWhenZooming={false}
                            updateWhenIdle={false}
                        />
                        <MapClickHandler
                            onMapClick={handleMapClick}
                            isDrawing={isDrawing}
                        />

                        {/* Route polyline */}
                        {currentPath.length > 1 && (
                            <Polyline
                                positions={currentPath}
                                pathOptions={{
                                    color: formData.color,
                                    weight: 5,
                                    opacity: 0.9,
                                }}
                            />
                        )}

                        {/* Waypoint markers with numbers */}
                        {waypoints.map((point, index) => (
                            <Marker
                                key={`waypoint-${index}`}
                                position={point}
                                icon={createNumberedIcon(index + 1, formData.color)}
                            >
                                <Popup>
                                    <div className='text-center'>
                                        <strong>Waypoint {index + 1}</strong>
                                        <br />
                                        <span className='text-xs text-gray-500'>
                                            {point[0].toFixed(5)}, {point[1].toFixed(5)}
                                        </span>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}

                        {/* Show start and end indicators for existing paths without waypoints */}
                        {waypoints.length === 0 && currentPath.length > 1 && (
                            <>
                                <CircleMarker
                                    center={currentPath[0]}
                                    radius={8}
                                    pathOptions={{
                                        color: '#16a34a',
                                        fillColor: '#22c55e',
                                        fillOpacity: 1,
                                        weight: 2,
                                    }}
                                >
                                    <Popup>Start Point</Popup>
                                </CircleMarker>
                                <CircleMarker
                                    center={currentPath[currentPath.length - 1]}
                                    radius={8}
                                    pathOptions={{
                                        color: '#dc2626',
                                        fillColor: '#ef4444',
                                        fillOpacity: 1,
                                        weight: 2,
                                    }}
                                >
                                    <Popup>End Point</Popup>
                                </CircleMarker>
                            </>
                        )}
                    </MapContainer>
                </div>

                {/* Drawing mode indicator */}
                {isDrawing && (
                    <div className='absolute top-4 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-full shadow-lg font-medium text-sm flex items-center gap-2 z-[1000]'>
                        <div className='w-2 h-2 bg-white rounded-full animate-pulse' />
                        Drawing Mode Active
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
}

export function RoutesPage() {
    const [routes, setRoutes] = useState<RouteData[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoute, setEditingRoute] = useState<RouteData | null>(null);
    const [visibleRoutes, setVisibleRoutes] = useState<Set<string>>(new Set());

    // Default center (Manila)
    const defaultCenter: [number, number] = [14.5995, 120.9842];

    // Helper to map DB route to frontend RouteData
    const mapDbRouteToRouteData = (route: DbRoute): RouteData => ({
        id: route.id,
        name: route.name,
        code: route.code,
        color: route.color,
        description: route.description || '',
        stops: [],
        path: route.path as [number, number][],
        isActive: route.is_active,
        createdAt: route.created_at,
    });

    useEffect(() => {
        fetchRoutes();
    }, []);

    const fetchRoutes = async () => {
        try {
            const dbRoutes = await fetchRoutesFromDb();
            const mappedRoutes = dbRoutes.map(mapDbRouteToRouteData);
            setRoutes(mappedRoutes);
            setVisibleRoutes(new Set(mappedRoutes.map((r) => r.id)));
        } catch (error) {
            console.error('Failed to fetch routes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (route?: RouteData) => {
        setEditingRoute(route || null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingRoute(null);
    };

    const handleSaveRoute = async (data: {
        name: string;
        code: string;
        color: string;
        description: string;
        path: [number, number][];
    }) => {
        if (editingRoute) {
            await updateRouteInDb(editingRoute.id, data);
        } else {
            await createRouteInDb(data);
        }
        fetchRoutes();
        handleCloseModal();
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this route?')) return;

        try {
            await deleteRouteFromDb(id);
            fetchRoutes();
        } catch (error: unknown) {
            alert(error instanceof Error ? error.message : 'Failed to delete route');
        }
    };

    const toggleRouteVisibility = (id: string) => {
        setVisibleRoutes((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const toggleActive = async (route: RouteData) => {
        try {
            await updateRouteInDb(route.id, { isActive: !route.isActive });
            fetchRoutes();
        } catch (error) {
            console.error('Failed to toggle route status:', error);
        }
    };

    return (
        <div className='space-y-6'>
            {/* Page Header */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                <div>
                    <h1 className='text-2xl font-bold text-gray-900'>Routes</h1>
                    <p className='text-gray-500 mt-1'>
                        Manage bus routes and draw paths on the map ({routes.length} total)
                    </p>
                </div>
                <Button
                    onClick={() => handleOpenModal()}
                    className='gap-2 w-full sm:w-auto'
                >
                    <Plus className='w-4 h-4' />
                    Add Route
                </Button>
            </div>

            {/* Main Content */}
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                {/* Routes List */}
                <Card className='lg:col-span-1 overflow-hidden'>
                    <div className='p-4 border-b border-gray-100'>
                        <h3 className='font-semibold text-gray-900'>All Routes</h3>
                        <p className='text-sm text-gray-500 mt-0.5'>
                            {routes.length} routes configured
                        </p>
                    </div>
                    <div className='max-h-[500px] lg:max-h-[600px] overflow-y-auto'>
                        {loading ? (
                            <div className='p-6 text-center text-gray-500'>
                                <Loader2 className='w-6 h-6 animate-spin mx-auto mb-2' />
                                Loading...
                            </div>
                        ) : routes.length === 0 ? (
                            <div className='p-6 text-center text-gray-500'>
                                <RouteIcon className='w-12 h-12 mx-auto mb-3 text-gray-300' />
                                <p>No routes yet</p>
                                <p className='text-sm'>Click "Add Route" to create one</p>
                            </div>
                        ) : (
                            <div className='divide-y divide-gray-100'>
                                {routes.map((route) => (
                                    <div
                                        key={route.id}
                                        className='p-4 hover:bg-gray-50 transition-colors'
                                    >
                                        <div className='flex items-start justify-between gap-2'>
                                            <div className='flex items-center gap-3 min-w-0'>
                                                <div
                                                    className='w-4 h-4 rounded-full flex-shrink-0'
                                                    style={{ backgroundColor: route.color }}
                                                />
                                                <div className='min-w-0'>
                                                    <p className='font-medium text-gray-900 truncate'>
                                                        {route.name}
                                                    </p>
                                                    <p className='text-sm text-gray-500'>
                                                        Code: {route.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge
                                                variant={route.isActive ? 'success' : 'neutral'}
                                                size='sm'
                                            >
                                                {route.isActive ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </div>
                                        <div className='mt-3 flex items-center gap-1 flex-wrap'>
                                            <button
                                                onClick={() => toggleRouteVisibility(route.id)}
                                                className='p-2 rounded-lg hover:bg-gray-200 transition-colors'
                                                title={
                                                    visibleRoutes.has(route.id)
                                                        ? 'Hide on map'
                                                        : 'Show on map'
                                                }
                                            >
                                                {visibleRoutes.has(route.id) ? (
                                                    <Eye className='w-4 h-4 text-blue-600' />
                                                ) : (
                                                    <EyeOff className='w-4 h-4 text-gray-400' />
                                                )}
                                            </button>
                                            <button
                                                onClick={() => handleOpenModal(route)}
                                                className='p-2 rounded-lg hover:bg-gray-200 transition-colors'
                                                title='Edit'
                                            >
                                                <Edit className='w-4 h-4 text-gray-600' />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(route.id)}
                                                className='p-2 rounded-lg hover:bg-red-50 transition-colors'
                                                title='Delete'
                                            >
                                                <Trash2 className='w-4 h-4 text-red-500' />
                                            </button>
                                            <button
                                                onClick={() => toggleActive(route)}
                                                className={`ml-auto text-xs px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                                                    route.isActive
                                                        ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                        : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                }`}
                                            >
                                                {route.isActive ? 'Deactivate' : 'Activate'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </Card>

                {/* Map Preview */}
                <Card className='lg:col-span-2 overflow-hidden'>
                    <div className='p-4 border-b border-gray-100'>
                        <h3 className='font-semibold text-gray-900'>Route Map</h3>
                        <p className='text-sm text-gray-500 mt-0.5'>
                            Click eye icons to show/hide routes
                        </p>
                    </div>
                    <div className='h-[400px] lg:h-[600px] w-full relative'>
                        <MapContainer
                            center={defaultCenter}
                            zoom={13}
                            style={{
                                height: '100%',
                                width: '100%',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                            }}
                        >
                            <MapController />
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                            />
                            {routes
                                .filter((r) => visibleRoutes.has(r.id))
                                .map((route) => (
                                    <Polyline
                                        key={route.id}
                                        positions={route.path}
                                        pathOptions={{
                                            color: route.color,
                                            weight: 5,
                                            opacity: 0.8,
                                        }}
                                    >
                                        <Popup>
                                            <div className='font-medium'>{route.name}</div>
                                            <div className='text-sm text-gray-500'>
                                                Code: {route.code}
                                            </div>
                                        </Popup>
                                    </Polyline>
                                ))}
                        </MapContainer>
                    </div>
                </Card>
            </div>

            {/* Route Editor Modal */}
            <RouteEditorModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveRoute}
                editingRoute={editingRoute}
                defaultCenter={defaultCenter}
            />
        </div>
    );
}

export default RoutesPage;
