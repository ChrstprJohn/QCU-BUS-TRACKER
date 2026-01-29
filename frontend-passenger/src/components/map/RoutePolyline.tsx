import { Polyline } from 'react-leaflet';
import type { Route } from '../../types';

export interface RoutePolylineProps {
    route: Route;
    isVisible?: boolean;
    isHighlighted?: boolean;
}

export function RoutePolyline({
    route,
    isVisible = true,
    isHighlighted = false,
}: RoutePolylineProps) {
    if (!isVisible || !route.path || route.path.length === 0) {
        return null;
    }

    return (
        <Polyline
            positions={route.path}
            pathOptions={{
                color: route.color,
                weight: isHighlighted ? 8 : 5,
                opacity: isHighlighted ? 1 : 0.7,
            }}
        />
    );
}
