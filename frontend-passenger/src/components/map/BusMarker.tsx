import { useEffect, useRef } from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { BusPopup } from './BusPopup';
import { formatETA } from '../../hooks';
import type { BusData } from '../../types';

// ============================================
// Custom Bus Icon Factory
// ============================================
function createBusIcon(
    isFull: boolean,
    occupancyPercent: number,
    eta?: number | null,
    routeColor?: string,
): L.DivIcon {
    // Use route color as background, with occupancy-based border
    let bgColor = routeColor || '#10b981'; // emerald-500 (default available)
    let borderColor = '#ffffff'; // Always white border for clean look

    // Adjust border color based on occupancy for visibility
    if (isFull || occupancyPercent >= 90) {
        borderColor = '#fff'; // White stays white for red buses
    } else if (occupancyPercent >= 70) {
        borderColor = '#fff'; // White stays white for amber buses
    }

    // Occupancy indicator - small dot showing capacity
    const occupancyIndicator =
        occupancyPercent > 0
            ? `<div style="
            position: absolute;
            bottom: 2px;
            right: 2px;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: ${occupancyPercent >= 90 ? '#ef4444' : occupancyPercent >= 70 ? '#f59e0b' : '#10b981'};
            border: 1px solid white;
            box-shadow: 0 1px 2px rgba(0,0,0,0.2);
          "></div>`
            : '';

    // ETA badge - cleaner, more minimal design
    const etaBadge =
        eta !== null && eta !== undefined
            ? `<div style="
            position: absolute;
            top: -6px;
            right: -6px;
            background: linear-gradient(135deg, #3b82f6, #2563eb);
            color: white;
            font-size: 11px;
            font-weight: 700;
            padding: 3px 6px;
            border-radius: 12px;
            white-space: nowrap;
            box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
            border: 1.5px solid rgba(255,255,255,0.8);
            letter-spacing: -0.5px;
          ">${formatETA(eta)}</div>`
            : '';

    return L.divIcon({
        className: 'bus-marker',
        html: `
            <div style="
                position: relative;
                background: linear-gradient(135deg, ${bgColor}, ${borderColor});
                width: 48px;
                height: 48px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
                box-shadow: 
                    0 4px 12px ${bgColor}4d,
                    0 2px 4px rgba(0,0,0,0.15),
                    inset 0 1px 2px rgba(255,255,255,0.2);
                border: 2px solid white;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
                cursor: pointer;
            ">
                🚌
                ${occupancyIndicator}
            </div>
            ${etaBadge}
        `,
        iconSize: [48, 48],
        iconAnchor: [24, 24],
        popupAnchor: [0, -24],
    });
}

// ============================================
// Bus Marker Component
// ============================================
interface BusMarkerProps {
    bus: BusData;
    onSelect: (busId: string) => void;
    isSelected?: boolean;
    eta?: number | null;
    routeCode?: string;
    routeColor?: string;
}

export function BusMarker({
    bus,
    onSelect,
    isSelected,
    eta,
    routeCode,
    routeColor,
}: BusMarkerProps) {
    const markerRef = useRef<L.Marker>(null);

    // Open popup when this bus is selected from sidebar
    useEffect(() => {
        if (isSelected && markerRef.current) {
            markerRef.current.openPopup();
        }
    }, [isSelected]);

    if (bus.lat === undefined || bus.lng === undefined) {
        return null;
    }

    const occupancyPercent = (bus.currentOccupancy / bus.maxCapacity) * 100;
    // Use route color, fallback to default if not provided
    const bgColor = routeColor || '#10b981';
    const icon = createBusIcon(bus.isFull, occupancyPercent, eta, bgColor);

    return (
        <Marker
            ref={markerRef}
            position={[bus.lat, bus.lng]}
            icon={icon}
            eventHandlers={{
                click: () => onSelect(bus.id),
            }}
        >
            <Popup>
                <BusPopup
                    plateNo={bus.plateNo}
                    currentOccupancy={bus.currentOccupancy}
                    maxCapacity={bus.maxCapacity}
                    isFull={bus.isFull}
                    lastUpdate={bus.lastUpdate}
                    eta={eta}
                    speed={bus.speed}
                    routeCode={routeCode}
                    routeColor={routeColor}
                />
            </Popup>
        </Marker>
    );
}
