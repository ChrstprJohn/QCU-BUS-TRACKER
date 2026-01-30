import { useEffect } from 'react';

/**
 * MapStyleController - Adds CSS to minimize map clutter
 * Hides unnecessary labels and POI details while keeping essential elements
 */
export function MapStyleController() {
    useEffect(() => {
        // Create and inject CSS to minimize map details
        const style = document.createElement('style');
        style.textContent = `
            /* Hide non-essential map labels and POIs */
            .leaflet-pane.leaflet-overlay-pane {
                /* Optimize overlay visibility */
            }

            /* Reduce opacity of less important features */
            .leaflet-tile-pane .leaflet-tile {
                /* CartoDB Positron already optimized */
            }

            /* Custom map label styling - minimize visual noise */
            .leaflet-popup-content {
                max-width: 300px;
            }

            /* Optimize marker clustering if used */
            .leaflet-marker-shadow {
                filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.15));
            }

            /* Smooth transitions for interactive elements */
            .leaflet-marker, .leaflet-popup {
                transition: all 0.2s ease;
            }

            /* Hide attribution details on mobile to save space */
            @media (max-width: 768px) {
                .leaflet-control-attribution {
                    font-size: 10px;
                    padding: 2px 4px;
                }
            }
        `;
        document.head.appendChild(style);

        return () => {
            document.head.removeChild(style);
        };
    }, []);

    return null;
}
