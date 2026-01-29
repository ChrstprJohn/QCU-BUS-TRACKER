import { useEffect, useState } from 'react';
import type { NotificationType } from '../../types';

interface ToastProps {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    duration?: number;
    onClose: (id: string) => void;
}

const ICONS: Record<NotificationType, string> = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌',
};

const STYLES: Record<NotificationType, string> = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    error: 'bg-red-50 border-red-200 text-red-800',
};

export function Toast({ id, type, title, message, duration = 5000, onClose }: ToastProps) {
    const [isVisible, setIsVisible] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    useEffect(() => {
        // Trigger enter animation
        requestAnimationFrame(() => setIsVisible(true));

        // Auto-dismiss
        const timer = setTimeout(() => {
            handleClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration]);

    const handleClose = () => {
        setIsLeaving(true);
        setTimeout(() => onClose(id), 300);
    };

    return (
        <div
            className={`
                flex items-start gap-3 p-4 rounded-lg border shadow-lg
                transform transition-all duration-300 ease-out
                ${STYLES[type]}
                ${isVisible && !isLeaving ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
            `}
        >
            <span className='text-xl flex-shrink-0'>{ICONS[type]}</span>
            <div className='flex-1 min-w-0'>
                <h4 className='font-semibold text-sm'>{title}</h4>
                <p className='text-sm opacity-90 mt-0.5'>{message}</p>
            </div>
            <button
                onClick={handleClose}
                className='flex-shrink-0 p-1 rounded hover:bg-black/5 transition-colors'
            >
                <span className='text-lg'>×</span>
            </button>
        </div>
    );
}

interface ToastContainerProps {
    toasts: Array<{
        id: string;
        type: NotificationType;
        title: string;
        message: string;
    }>;
    onClose: (id: string) => void;
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
    if (toasts.length === 0) return null;

    return (
        <div className='fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full'>
            {toasts.slice(0, 5).map((toast) => (
                <Toast
                    key={toast.id}
                    id={toast.id}
                    type={toast.type}
                    title={toast.title}
                    message={toast.message}
                    onClose={onClose}
                />
            ))}
        </div>
    );
}
