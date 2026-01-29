import { useState, useEffect, useCallback } from 'react';

export interface GeolocationState {
    latitude: number | null;
    longitude: number | null;
    accuracy: number | null;
    error: string | null;
    isLoading: boolean;
    isSupported: boolean;
    timestamp: number | null;
}

interface UseGeolocationOptions {
    enableHighAccuracy?: boolean;
    timeout?: number;
    maximumAge?: number;
    watch?: boolean;
}

const defaultOptions: UseGeolocationOptions = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000, // 1 minute cache
    watch: false,
};

export function useGeolocation(options: UseGeolocationOptions = {}) {
    const opts = { ...defaultOptions, ...options };

    const [state, setState] = useState<GeolocationState>({
        latitude: null,
        longitude: null,
        accuracy: null,
        error: null,
        isLoading: false,
        isSupported: typeof navigator !== 'undefined' && 'geolocation' in navigator,
        timestamp: null,
    });

    const handleSuccess = useCallback((position: GeolocationPosition) => {
        setState({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            error: null,
            isLoading: false,
            isSupported: true,
            timestamp: position.timestamp,
        });
    }, []);

    const handleError = useCallback((error: GeolocationPositionError) => {
        let errorMessage = 'Failed to get location';

        switch (error.code) {
            case error.PERMISSION_DENIED:
                errorMessage = 'Location permission denied';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage = 'Location unavailable';
                break;
            case error.TIMEOUT:
                errorMessage = 'Location request timed out';
                break;
        }

        setState((prev) => ({
            ...prev,
            error: errorMessage,
            isLoading: false,
        }));
    }, []);

    // Request location on demand
    const requestLocation = useCallback(() => {
        if (!state.isSupported) {
            setState((prev) => ({
                ...prev,
                error: 'Geolocation is not supported by your browser',
            }));
            return;
        }

        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
            enableHighAccuracy: opts.enableHighAccuracy,
            timeout: opts.timeout,
            maximumAge: opts.maximumAge,
        });
    }, [
        state.isSupported,
        handleSuccess,
        handleError,
        opts.enableHighAccuracy,
        opts.timeout,
        opts.maximumAge,
    ]);

    // Watch position continuously if enabled
    useEffect(() => {
        if (!opts.watch || !state.isSupported) return;

        setState((prev) => ({ ...prev, isLoading: true }));

        const watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
            enableHighAccuracy: opts.enableHighAccuracy,
            timeout: opts.timeout,
            maximumAge: opts.maximumAge,
        });

        return () => {
            navigator.geolocation.clearWatch(watchId);
        };
    }, [
        opts.watch,
        state.isSupported,
        handleSuccess,
        handleError,
        opts.enableHighAccuracy,
        opts.timeout,
        opts.maximumAge,
    ]);

    return {
        ...state,
        requestLocation,
        hasLocation: state.latitude !== null && state.longitude !== null,
    };
}
