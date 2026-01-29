import { v4 as uuidv4 } from 'uuid';
import { db } from '../../config/database';
import { Route, CreateRouteInput, UpdateRouteInput, RouteStop } from '../../types';

class RouteService {
    async findAll(): Promise<Route[]> {
        return db.routes.findAll();
    }

    async findActive(): Promise<Route[]> {
        return db.routes.findAll().filter((route: Route) => route.isActive);
    }

    async findById(id: string): Promise<Route | null> {
        return db.routes.findById(id);
    }

    async findByCode(code: string): Promise<Route | null> {
        return db.routes.findAll().find((route: Route) => route.code === code) || null;
    }

    async create(input: CreateRouteInput): Promise<Route> {
        // Check if code already exists
        const existingRoute = db.routes
            .findAll()
            .find((route: Route) => route.code.toLowerCase() === input.code.toLowerCase());
        if (existingRoute) {
            throw new Error('Route code already exists');
        }

        const now = new Date().toISOString();
        const stops: RouteStop[] = (input.stops || []).map((stop, index) => ({
            id: uuidv4(),
            name: stop.name,
            lat: stop.lat,
            lng: stop.lng,
            order: stop.order ?? index,
        }));

        const route: Route = {
            id: uuidv4(),
            name: input.name,
            code: input.code.toUpperCase(),
            color: input.color,
            description: input.description || '',
            stops,
            path: input.path || [],
            isActive: true,
            createdAt: now,
            updatedAt: now,
        };

        return db.routes.insert(route);
    }

    async update(id: string, input: UpdateRouteInput): Promise<Route | null> {
        const existingRoute = db.routes.findById(id);

        if (!existingRoute) {
            return null;
        }

        // Check if code already exists (if changing code)
        if (input.code) {
            const codeExists = db.routes
                .findAll()
                .find(
                    (route: Route) =>
                        route.code.toLowerCase() === input.code!.toLowerCase() && route.id !== id,
                );
            if (codeExists) {
                throw new Error('Route code already exists');
            }
        }

        const now = new Date().toISOString();

        let stops = existingRoute.stops;
        if (input.stops) {
            stops = input.stops.map((stop, index) => ({
                id: uuidv4(),
                name: stop.name,
                lat: stop.lat,
                lng: stop.lng,
                order: stop.order ?? index,
            }));
        }

        const updates = {
            name: input.name ?? existingRoute.name,
            code: input.code?.toUpperCase() ?? existingRoute.code,
            color: input.color ?? existingRoute.color,
            description: input.description ?? existingRoute.description,
            stops,
            path: input.path ?? existingRoute.path,
            isActive: input.isActive ?? existingRoute.isActive,
            updatedAt: now,
        };

        return db.routes.update(id, updates);
    }

    async delete(id: string): Promise<boolean> {
        const route = db.routes.findById(id);

        if (!route) {
            return false;
        }

        // Check if any buses are using this route
        const busesUsingRoute = db.buses.findAll().filter((bus: any) => bus.route_id === id);
        if (busesUsingRoute.length > 0) {
            throw new Error(
                `Cannot delete route: ${busesUsingRoute.length} bus(es) are assigned to it`,
            );
        }

        return db.routes.delete(id);
    }

    async assignBusToRoute(busId: string, routeId: string | null): Promise<boolean> {
        const bus = db.buses.findById(busId);

        if (!bus) {
            throw new Error('Bus not found');
        }

        if (routeId) {
            const route = db.routes.findById(routeId);
            if (!route) {
                throw new Error('Route not found');
            }
        }

        db.buses.update(busId, {
            route_id: routeId,
            updated_at: new Date().toISOString(),
        });

        return true;
    }

    async getBusesByRoute(routeId: string): Promise<any[]> {
        return db.buses.findAll().filter((bus: any) => bus.route_id === routeId);
    }
}

export const routeService = new RouteService();
