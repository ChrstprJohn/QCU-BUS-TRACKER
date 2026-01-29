import { useState, useCallback, useEffect } from 'react';
import type { FavoriteRoute, FavoriteBus } from '../types';

const STORAGE_KEYS = {
    ROUTES: 'bus-tracker-favorite-routes',
    BUSES: 'bus-tracker-favorite-buses',
} as const;

interface UseFavoritesResult {
    favoriteRoutes: FavoriteRoute[];
    favoriteBuses: FavoriteBus[];
    isRouteFavorite: (routeId: string) => boolean;
    isBusFavorite: (busId: string) => boolean;
    toggleRouteFavorite: (routeId: string) => void;
    toggleBusFavorite: (busId: string, plateNo: string) => void;
    clearAllFavorites: () => void;
}

export function useFavorites(): UseFavoritesResult {
    const [favoriteRoutes, setFavoriteRoutes] = useState<FavoriteRoute[]>([]);
    const [favoriteBuses, setFavoriteBuses] = useState<FavoriteBus[]>([]);

    // Load favorites from localStorage on mount
    useEffect(() => {
        try {
            const storedRoutes = localStorage.getItem(STORAGE_KEYS.ROUTES);
            const storedBuses = localStorage.getItem(STORAGE_KEYS.BUSES);

            if (storedRoutes) {
                setFavoriteRoutes(JSON.parse(storedRoutes));
            }
            if (storedBuses) {
                setFavoriteBuses(JSON.parse(storedBuses));
            }
        } catch (error) {
            console.error('Failed to load favorites:', error);
        }
    }, []);

    // Persist favorites to localStorage
    const persistRoutes = useCallback((routes: FavoriteRoute[]) => {
        try {
            localStorage.setItem(STORAGE_KEYS.ROUTES, JSON.stringify(routes));
        } catch (error) {
            console.error('Failed to save favorite routes:', error);
        }
    }, []);

    const persistBuses = useCallback((buses: FavoriteBus[]) => {
        try {
            localStorage.setItem(STORAGE_KEYS.BUSES, JSON.stringify(buses));
        } catch (error) {
            console.error('Failed to save favorite buses:', error);
        }
    }, []);

    // Check if route is favorite
    const isRouteFavorite = useCallback(
        (routeId: string) => {
            return favoriteRoutes.some((r) => r.id === routeId);
        },
        [favoriteRoutes],
    );

    // Check if bus is favorite
    const isBusFavorite = useCallback(
        (busId: string) => {
            return favoriteBuses.some((b) => b.id === busId);
        },
        [favoriteBuses],
    );

    // Toggle route favorite
    const toggleRouteFavorite = useCallback(
        (routeId: string) => {
            setFavoriteRoutes((prev) => {
                const exists = prev.some((r) => r.id === routeId);
                let updated: FavoriteRoute[];

                if (exists) {
                    updated = prev.filter((r) => r.id !== routeId);
                } else {
                    updated = [...prev, { id: routeId, addedAt: new Date().toISOString() }];
                }

                persistRoutes(updated);
                return updated;
            });
        },
        [persistRoutes],
    );

    // Toggle bus favorite
    const toggleBusFavorite = useCallback(
        (busId: string, plateNo: string) => {
            setFavoriteBuses((prev) => {
                const exists = prev.some((b) => b.id === busId);
                let updated: FavoriteBus[];

                if (exists) {
                    updated = prev.filter((b) => b.id !== busId);
                } else {
                    updated = [...prev, { id: busId, plateNo, addedAt: new Date().toISOString() }];
                }

                persistBuses(updated);
                return updated;
            });
        },
        [persistBuses],
    );

    // Clear all favorites
    const clearAllFavorites = useCallback(() => {
        setFavoriteRoutes([]);
        setFavoriteBuses([]);
        localStorage.removeItem(STORAGE_KEYS.ROUTES);
        localStorage.removeItem(STORAGE_KEYS.BUSES);
    }, []);

    return {
        favoriteRoutes,
        favoriteBuses,
        isRouteFavorite,
        isBusFavorite,
        toggleRouteFavorite,
        toggleBusFavorite,
        clearAllFavorites,
    };
}
