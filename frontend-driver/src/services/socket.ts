import { io, Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export function getSocket(): Socket {
    if (!socket) {
        const token = localStorage.getItem('token');

        socket = io(WS_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
        });

        socket.on('connect', () => {
            console.log('🔌 Connected to server');
        });

        socket.on('disconnect', () => {
            console.log('🔌 Disconnected from server');
        });

        socket.on('error', (error: { message: string }) => {
            console.error('Socket error:', error.message);
        });
    }

    return socket;
}

export function disconnectSocket(): void {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}

export interface LocationUpdate {
    busId: string;
    lat: number;
    lng: number;
    timestamp: string;
}

export interface OccupancyUpdate {
    busId: string;
    currentOccupancy: number;
    maxCapacity: number;
    isFull: boolean;
}
