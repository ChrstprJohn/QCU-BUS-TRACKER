import { Circle, CircleMarker, Popup } from 'react-leaflet';

interface UserLocationMarkerProps {
    latitude: number;
    longitude: number;
    accuracy?: number | null;
    showAccuracy?: boolean;
}

export function UserLocationMarker({
    latitude,
    longitude,
    accuracy,
    showAccuracy = true,
}: UserLocationMarkerProps) {
    return (
        <>
            {/* Accuracy circle */}
            {showAccuracy && accuracy && (
                <Circle
                    center={[latitude, longitude]}
                    radius={accuracy}
                    pathOptions={{
                        color: '#3b82f6',
                        fillColor: '#3b82f6',
                        fillOpacity: 0.1,
                        weight: 1,
                    }}
                />
            )}

            {/* User location dot */}
            <CircleMarker
                center={[latitude, longitude]}
                radius={8}
                pathOptions={{
                    color: '#ffffff',
                    weight: 3,
                    fillColor: '#3b82f6',
                    fillOpacity: 1,
                }}
            >
                <Popup>
                    <div className='text-center'>
                        <p className='font-semibold text-slate-800'>📍 Your Location</p>
                        {accuracy && (
                            <p className='text-xs text-slate-500 mt-1'>
                                Accuracy: ±{Math.round(accuracy)}m
                            </p>
                        )}
                    </div>
                </Popup>
            </CircleMarker>

            {/* Pulsing effect for user marker */}
            <CircleMarker
                center={[latitude, longitude]}
                radius={20}
                pathOptions={{
                    color: '#3b82f6',
                    weight: 2,
                    fillColor: '#3b82f6',
                    fillOpacity: 0.2,
                    className: 'animate-ping-slow',
                }}
            />
        </>
    );
}
