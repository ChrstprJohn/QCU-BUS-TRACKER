import { Router, Response } from 'express';
import { busService } from './bus.service';
import { authMiddleware, AuthRequest } from '../../middleware/auth';
import { CreateBusInput, UpdateOccupancyInput } from '../../types';

const router = Router();

// GET /api/v1/buses - Get all buses (public for passengers)
router.get('/', (req, res: Response) => {
    const buses = busService.getAll();
    res.json({ success: true, data: buses });
});

// GET /api/v1/buses/tracking - Get only tracking buses
router.get('/tracking', (req, res: Response) => {
    const buses = busService.getTracking();
    res.json({ success: true, data: buses });
});

// GET /api/v1/buses/locations - Get all live locations
router.get('/locations', (req, res: Response) => {
    const locations = busService.getAllLiveLocations();
    res.json({ success: true, data: locations });
});

// GET /api/v1/buses/my - Get bus assigned to current driver
router.get('/my', authMiddleware, (req: AuthRequest, res: Response) => {
    if (!req.user) {
        res.status(401).json({ success: false, error: 'Not authenticated' });
        return;
    }
    const bus = busService.getByDriverId(req.user.id);
    if (!bus) {
        res.status(404).json({ success: false, error: 'No bus assigned to you' });
        return;
    }
    res.json({ success: true, data: bus });
});

// GET /api/v1/buses/:id - Get single bus
router.get('/:id', (req, res: Response) => {
    const bus = busService.getById(req.params.id);
    if (!bus) {
        res.status(404).json({ success: false, error: 'Bus not found' });
        return;
    }
    res.json({ success: true, data: bus });
});

// POST /api/v1/buses - Create a bus (protected)
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const input: CreateBusInput = req.body;
        if (!input.plateNo) {
            res.status(400).json({ success: false, error: 'Plate number is required' });
            return;
        }
        // Automatically assign bus to current driver if no driverId specified
        const driverId = input.driverId || req.user?.id;
        const bus = busService.create(input, driverId);
        res.status(201).json({ success: true, data: bus });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// PATCH /api/v1/buses/:id/occupancy - Update occupancy
router.patch('/:id/occupancy', authMiddleware, (req: AuthRequest, res: Response) => {
    try {
        const input: UpdateOccupancyInput = req.body;
        if (typeof input.currentOccupancy !== 'number') {
            res.status(400).json({ success: false, error: 'currentOccupancy is required' });
            return;
        }
        const bus = busService.updateOccupancy(req.params.id, input);
        if (!bus) {
            res.status(404).json({ success: false, error: 'Bus not found' });
            return;
        }
        res.json({ success: true, data: bus });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// POST /api/v1/buses/:id/start-tracking
router.post('/:id/start-tracking', authMiddleware, (req: AuthRequest, res: Response) => {
    const bus = busService.startTracking(req.params.id);
    if (!bus) {
        res.status(404).json({ success: false, error: 'Bus not found' });
        return;
    }
    res.json({ success: true, data: bus });
});

// POST /api/v1/buses/:id/stop-tracking
router.post('/:id/stop-tracking', authMiddleware, (req: AuthRequest, res: Response) => {
    const bus = busService.stopTracking(req.params.id);
    if (!bus) {
        res.status(404).json({ success: false, error: 'Bus not found' });
        return;
    }
    res.json({ success: true, data: bus });
});

// DELETE /api/v1/buses/:id
router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
    const deleted = busService.delete(req.params.id);
    if (!deleted) {
        res.status(404).json({ success: false, error: 'Bus not found' });
        return;
    }
    res.json({ success: true, message: 'Bus deleted' });
});

export const busRouter = router;
