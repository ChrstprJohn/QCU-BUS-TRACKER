import { useState, useCallback, useEffect, useRef } from 'react';
import type { AppNotification, NotificationType } from '../types';

interface UseNotificationsResult {
    notifications: AppNotification[];
    unreadCount: number;
    hasPermission: boolean;
    requestPermission: () => Promise<boolean>;
    addNotification: (
        type: NotificationType,
        title: string,
        message: string,
        options?: { busId?: string; routeId?: string; showBrowserNotification?: boolean },
    ) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    removeNotification: (id: string) => void;
    clearAll: () => void;
}

const MAX_NOTIFICATIONS = 50;
const STORAGE_KEY = 'bus-tracker-notifications';

export function useNotifications(): UseNotificationsResult {
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [hasPermission, setHasPermission] = useState(false);
    const notificationIdRef = useRef(0);

    // Check browser notification permission on mount
    useEffect(() => {
        if ('Notification' in window) {
            setHasPermission(Notification.permission === 'granted');
        }
    }, []);

    // Load notifications from localStorage
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                setNotifications(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
        }
    }, []);

    // Persist notifications to localStorage
    const persistNotifications = useCallback((notifs: AppNotification[]) => {
        try {
            // Keep only the most recent notifications
            const toStore = notifs.slice(0, MAX_NOTIFICATIONS);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
        } catch (error) {
            console.error('Failed to save notifications:', error);
        }
    }, []);

    // Request browser notification permission
    const requestPermission = useCallback(async () => {
        if (!('Notification' in window)) {
            return false;
        }

        if (Notification.permission === 'granted') {
            setHasPermission(true);
            return true;
        }

        if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            const granted = permission === 'granted';
            setHasPermission(granted);
            return granted;
        }

        return false;
    }, []);

    // Show browser notification
    const showBrowserNotification = useCallback(
        (title: string, message: string) => {
            if (hasPermission && 'Notification' in window) {
                new Notification(title, {
                    body: message,
                    icon: '/bus.svg',
                    badge: '/bus.svg',
                    tag: 'bus-tracker',
                });
            }
        },
        [hasPermission],
    );

    // Add a new notification
    const addNotification = useCallback(
        (
            type: NotificationType,
            title: string,
            message: string,
            options?: { busId?: string; routeId?: string; showBrowserNotification?: boolean },
        ) => {
            const newNotification: AppNotification = {
                id: `notif-${Date.now()}-${notificationIdRef.current++}`,
                type,
                title,
                message,
                timestamp: Date.now(),
                read: false,
                busId: options?.busId,
                routeId: options?.routeId,
            };

            setNotifications((prev) => {
                const updated = [newNotification, ...prev].slice(0, MAX_NOTIFICATIONS);
                persistNotifications(updated);
                return updated;
            });

            // Show browser notification if requested
            if (options?.showBrowserNotification) {
                showBrowserNotification(title, message);
            }
        },
        [persistNotifications, showBrowserNotification],
    );

    // Mark notification as read
    const markAsRead = useCallback(
        (id: string) => {
            setNotifications((prev) => {
                const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
                persistNotifications(updated);
                return updated;
            });
        },
        [persistNotifications],
    );

    // Mark all as read
    const markAllAsRead = useCallback(() => {
        setNotifications((prev) => {
            const updated = prev.map((n) => ({ ...n, read: true }));
            persistNotifications(updated);
            return updated;
        });
    }, [persistNotifications]);

    // Remove a notification
    const removeNotification = useCallback(
        (id: string) => {
            setNotifications((prev) => {
                const updated = prev.filter((n) => n.id !== id);
                persistNotifications(updated);
                return updated;
            });
        },
        [persistNotifications],
    );

    // Clear all notifications
    const clearAll = useCallback(() => {
        setNotifications([]);
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    // Calculate unread count
    const unreadCount = notifications.filter((n) => !n.read).length;

    return {
        notifications,
        unreadCount,
        hasPermission,
        requestPermission,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
    };
}
