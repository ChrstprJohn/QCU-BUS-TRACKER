import { Router, Request, Response } from 'express';
import { routeService } from './route.service';
import { authMiddleware, adminMiddleware, AuthRequest } from '../../middleware/auth';
import { CreateRouteInput, UpdateRouteInput } from '../../types';

const router = Router();

// GET /api/routes - Get all routes (public)
router.get('/', async (req: Request, res: Response) => {
    try {
        const activeOnly = req.query.active === 'true';
        const routes = activeOnly ? await routeService.findActive() : await routeService.findAll();

        res.json({
            success: true,
            data: routes,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to fetch routes',
        });
    }
});

// GET /api/routes/:id - Get route by ID (public)
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const route = await routeService.findById(req.params.id);

        if (!route) {
            return res.status(404).json({
                success: false,
                error: 'Route not found',
            });
        }

        res.json({
            success: true,
            data: route,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to fetch route',
        });
    }
});

// GET /api/routes/:id/buses - Get buses on a route (public)
router.get('/:id/buses', async (req: Request, res: Response) => {
    try {
        const route = await routeService.findById(req.params.id);

        if (!route) {
            return res.status(404).json({
                success: false,
                error: 'Route not found',
            });
        }

        const buses = await routeService.getBusesByRoute(req.params.id);

        res.json({
            success: true,
            data: buses,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to fetch buses',
        });
    }
});

// POST /api/routes - Create route (admin only)
router.post('/', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
        const input: CreateRouteInput = req.body;

        // Validate required fields
        if (!input.name || !input.code || !input.color) {
            return res.status(400).json({
                success: false,
                error: 'Name, code, and color are required',
            });
        }

        // Validate color format
        if (!/^#[0-9A-Fa-f]{6}$/.test(input.color)) {
            return res.status(400).json({
                success: false,
                error: 'Color must be a valid hex color (e.g., #FF5733)',
            });
        }

        const route = await routeService.create(input);

        res.status(201).json({
            success: true,
            data: route,
            message: 'Route created successfully',
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to create route',
        });
    }
});

// PUT /api/routes/:id - Update route (admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
        const input: UpdateRouteInput = req.body;

        // Validate color format if provided
        if (input.color && !/^#[0-9A-Fa-f]{6}$/.test(input.color)) {
            return res.status(400).json({
                success: false,
                error: 'Color must be a valid hex color (e.g., #FF5733)',
            });
        }

        const route = await routeService.update(req.params.id, input);

        if (!route) {
            return res.status(404).json({
                success: false,
                error: 'Route not found',
            });
        }

        res.json({
            success: true,
            data: route,
            message: 'Route updated successfully',
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to update route',
        });
    }
});

// DELETE /api/routes/:id - Delete route (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
    try {
        const deleted = await routeService.delete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                error: 'Route not found',
            });
        }

        res.json({
            success: true,
            message: 'Route deleted successfully',
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to delete route',
        });
    }
});

// POST /api/routes/:id/assign-bus - Assign bus to route (admin only)
router.post(
    '/:id/assign-bus',
    authMiddleware,
    adminMiddleware,
    async (req: Request, res: Response) => {
        try {
            const { busId } = req.body;

            if (!busId) {
                return res.status(400).json({
                    success: false,
                    error: 'Bus ID is required',
                });
            }

            await routeService.assignBusToRoute(busId, req.params.id);

            res.json({
                success: true,
                message: 'Bus assigned to route successfully',
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Failed to assign bus',
            });
        }
    },
);

// POST /api/routes/:id/unassign-bus - Unassign bus from route (admin only)
router.post(
    '/:id/unassign-bus',
    authMiddleware,
    adminMiddleware,
    async (req: Request, res: Response) => {
        try {
            const { busId } = req.body;

            if (!busId) {
                return res.status(400).json({
                    success: false,
                    error: 'Bus ID is required',
                });
            }

            await routeService.assignBusToRoute(busId, null);

            res.json({
                success: true,
                message: 'Bus unassigned from route successfully',
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                error: error instanceof Error ? error.message : 'Failed to unassign bus',
            });
        }
    },
);

export default router;
