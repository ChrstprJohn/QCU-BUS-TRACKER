import { Router, Response } from 'express';
import { adminService } from './admin.service';
import { authMiddleware, adminMiddleware, AuthRequest } from '../../middleware/auth';

const router = Router();

// All admin routes require authentication + admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// GET /api/v1/admin/stats - Dashboard statistics
router.get('/stats', (req: AuthRequest, res: Response) => {
    const stats = adminService.getDashboardStats();
    res.json({ success: true, data: stats });
});

// ============ DRIVER MANAGEMENT ============

// GET /api/v1/admin/drivers - List all drivers
router.get('/drivers', (req: AuthRequest, res: Response) => {
    const drivers = adminService.getAllDrivers();
    res.json({ success: true, data: drivers });
});

// POST /api/v1/admin/drivers - Create new driver
router.post('/drivers', async (req: AuthRequest, res: Response) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            res.status(400).json({
                success: false,
                error: 'Name, email, and password are required',
            });
            return;
        }

        const driver = await adminService.createDriver({ name, email, password });
        res.status(201).json({ success: true, data: driver });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// PATCH /api/v1/admin/drivers/:id - Update driver
router.patch('/drivers/:id', async (req: AuthRequest, res: Response) => {
    try {
        const { name, email, password } = req.body;
        const driver = await adminService.updateDriver(req.params.id, {
            name,
            email,
            password,
        });

        if (!driver) {
            res.status(404).json({ success: false, error: 'Driver not found' });
            return;
        }

        res.json({ success: true, data: driver });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// DELETE /api/v1/admin/drivers/:id - Delete driver
router.delete('/drivers/:id', (req: AuthRequest, res: Response) => {
    const deleted = adminService.deleteDriver(req.params.id);

    if (!deleted) {
        res.status(404).json({ success: false, error: 'Driver not found' });
        return;
    }

    res.json({ success: true, message: 'Driver deleted' });
});

// ============ BUS MANAGEMENT ============

// GET /api/v1/admin/buses - List all buses with driver info
router.get('/buses', (req: AuthRequest, res: Response) => {
    const buses = adminService.getAllBusesWithDrivers();
    res.json({ success: true, data: buses });
});

// POST /api/v1/admin/buses - Create new bus
router.post('/buses', (req: AuthRequest, res: Response) => {
    try {
        const { plateNo, maxCapacity, driverId } = req.body;

        if (!plateNo) {
            res.status(400).json({
                success: false,
                error: 'Plate number is required',
            });
            return;
        }

        const bus = adminService.createBus(plateNo, maxCapacity || 50, driverId);
        res.status(201).json({ success: true, data: bus });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// PATCH /api/v1/admin/buses/:id/assign - Assign driver to bus
router.patch('/buses/:id/assign', (req: AuthRequest, res: Response) => {
    try {
        const { driverId } = req.body;
        const bus = adminService.assignDriverToBus(req.params.id, driverId || '');

        if (!bus) {
            res.status(404).json({ success: false, error: 'Bus not found' });
            return;
        }

        res.json({ success: true, data: bus });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// DELETE /api/v1/admin/buses/:id - Delete bus
router.delete('/buses/:id', (req: AuthRequest, res: Response) => {
    const deleted = adminService.deleteBus(req.params.id);

    if (!deleted) {
        res.status(404).json({ success: false, error: 'Bus not found' });
        return;
    }

    res.json({ success: true, message: 'Bus deleted' });
});

export const adminRouter = router;
