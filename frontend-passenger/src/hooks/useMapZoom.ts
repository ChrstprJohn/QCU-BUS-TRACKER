import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';

/**
 * Hook to track and manage zoom level for adaptive map details
 * Returns zoom level and utilities for showing/hiding details based on zoom
 */
export function useMapZoom() {
    const map = useMap();
    const [zoomLevel, setZoomLevel] = useState(map.getZoom());

    useEffect(() => {
        const handleZoom = () => {
            setZoomLevel(map.getZoom());
        };

        map.on('zoom', handleZoom);
        return () => {
            map.off('zoom', handleZoom);
        };
    }, [map]);

    return {
        zoomLevel,
        isMinimalZoom: zoomLevel < 14, // Zoom < 14: Show only major routes and buses
        isNormalZoom: zoomLevel >= 14 && zoomLevel < 16, // 14-15: Standard detail
        isDetailedZoom: zoomLevel >= 16, // 16+: Full details
    };
}
