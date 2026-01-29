import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../../config';
import { busService } from '../bus';
import { UserDTO, LocationUpdateEvent, OccupancyUpdateEvent } from '../../types';

interface AuthenticatedSocket extends Socket {
    user?: UserDTO;
}

export function setupTrackingSocket(io: Server): void {
    // Middleware to authenticate socket connections (optional for drivers)
    io.use((socket: AuthenticatedSocket, next) => {
        const token = socket.handshake.auth.token;

        if (token) {
            try {
                const user = jwt.verify(token, config.jwt.secret) as UserDTO;
                socket.user = user;
            } catch (err) {
                // Token invalid, but we allow anonymous connections for passengers
            }
        }

        next();
    });

    io.on('connection', (socket: AuthenticatedSocket) => {
        console.log(
            `🔌 Client connected: ${socket.id}${socket.user ? ` (${socket.user.name})` : ' (anonymous)'}`,
        );

        // Join the "passengers" room by default to receive bus updates
        socket.join('passengers');

        // Send current bus locations on connect
        socket.emit('bus:locations:init', busService.getAllLiveLocations());

        // Driver starts tracking
        socket.on('bus:tracking:start', (data: { busId: string }) => {
            if (!socket.user) {
                socket.emit('error', { message: 'Authentication required' });
                return;
            }

            const bus = busService.startTracking(data.busId);
            if (bus) {
                socket.join(`bus:${data.busId}`);
                console.log(`🚌 Bus ${bus.plateNo} started tracking by ${socket.user.name}`);
                io.to('passengers').emit('bus:tracking:started', { busId: data.busId });
            }
        });

        // Driver stops tracking
        socket.on('bus:tracking:stop', (data: { busId: string }) => {
            if (!socket.user) {
                socket.emit('error', { message: 'Authentication required' });
                return;
            }

            const bus = busService.stopTracking(data.busId);
            if (bus) {
                socket.leave(`bus:${data.busId}`);
                console.log(`🚌 Bus ${bus.plateNo} stopped tracking`);
                io.to('passengers').emit('bus:tracking:stopped', { busId: data.busId });
            }
        });

        // Driver sends location update
        socket.on('bus:location:update', (data: { busId: string; lat: number; lng: number }) => {
            if (!socket.user) {
                socket.emit('error', { message: 'Authentication required' });
                return;
            }

            const location = busService.updateLocation(data.busId, data.lat, data.lng);

            // Broadcast to all passengers
            const event: LocationUpdateEvent = {
                busId: data.busId,
                lat: location.lat,
                lng: location.lng,
                timestamp: location.timestamp,
            };

            io.to('passengers').emit('bus:location:update', event);
        });

        // Driver updates occupancy
        socket.on('bus:occupancy:update', (data: { busId: string; currentOccupancy: number }) => {
            if (!socket.user) {
                socket.emit('error', { message: 'Authentication required' });
                return;
            }

            const bus = busService.updateOccupancy(data.busId, {
                currentOccupancy: data.currentOccupancy,
            });

            if (bus) {
                const event: OccupancyUpdateEvent = {
                    busId: data.busId,
                    currentOccupancy: bus.currentOccupancy,
                    maxCapacity: bus.maxCapacity,
                    isFull: bus.isFull,
                };

                io.to('passengers').emit('bus:occupancy:update', event);
                console.log(
                    `🚌 Bus ${bus.plateNo} occupancy: ${bus.currentOccupancy}/${bus.maxCapacity}`,
                );
            }
        });

        // Passenger subscribes to specific bus
        socket.on('bus:subscribe', (data: { busId: string }) => {
            socket.join(`bus:${data.busId}`);
        });

        // Passenger unsubscribes from specific bus
        socket.on('bus:unsubscribe', (data: { busId: string }) => {
            socket.leave(`bus:${data.busId}`);
        });

        socket.on('disconnect', () => {
            console.log(`🔌 Client disconnected: ${socket.id}`);
        });
    });
}
