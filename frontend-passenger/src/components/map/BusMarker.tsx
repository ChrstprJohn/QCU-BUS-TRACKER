import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { BusPopup } from './BusPopup';
import { formatETA } from '../../hooks';
import type { BusData } from '../../types';

// ============================================
// Custom Bus Icon Factory
// ============================================
function createBusIcon(isFull: boolean, occupancyPercent: number, eta?: number | null): L.DivIcon {
    let bgColor = '#22c55e'; // emerald-500 (available)
    let borderColor = '#16a34a'; // emerald-600

    if (isFull || occupancyPercent >= 90) {
        bgColor = '#ef4444'; // red-500 (full)
        borderColor = '#dc2626'; // red-600
    } else if (occupancyPercent >= 70) {
        bgColor = '#f59e0b'; // amber-500 (moderate)
        borderColor = '#d97706'; // amber-600
    }

    // ETA badge HTML
    const etaBadge =
        eta !== null && eta !== undefined
            ? `<div style="
            position: absolute;
            top: -8px;
            right: -8px;
            background: #3b82f6;
            color: white;
            font-size: 10px;
            font-weight: 600;
            padding: 2px 6px;
            border-radius: 10px;
            white-space: nowrap;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          ">${formatETA(eta)}</div>`
            : '';

    return L.divIcon({
        className: 'bus-marker',
        html: `
            <div style="
                position: relative;
                background: ${bgColor};
                width: 44px;
                height: 44px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 22px;
                box-shadow: 0 4px 12px ${bgColor}40, 0 2px 4px rgba(0,0,0,0.1);
                border: 3px solid ${borderColor};
                transition: transform 0.2s ease;
            ">🚌${etaBadge}</div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
    });
}

// ============================================
// Bus Marker Component
// ============================================
interface BusMarkerProps {
    bus: BusData;
    onSelect: (busId: string) => void;
    eta?: number | null;
}

export function BusMarker({ bus, onSelect, eta }: BusMarkerProps) {
    if (bus.lat === undefined || bus.lng === undefined) {
        return null;
    }

    const occupancyPercent = (bus.currentOccupancy / bus.maxCapacity) * 100;
    const icon = createBusIcon(bus.isFull, occupancyPercent, eta);

    return (
        <Marker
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
                />
            </Popup>
        </Marker>
    );
}
