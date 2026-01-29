import { Router, Request, Response } from 'express';
import { authService } from './auth.service';
import { authMiddleware, AuthRequest } from '../../middleware/auth';
import { CreateUserInput, LoginInput } from '../../types';
import { db } from '../../config/database';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', async (req: Request, res: Response) => {
    try {
        const input: CreateUserInput = req.body;

        if (!input.name || !input.email || !input.password) {
            res.status(400).json({
                success: false,
                error: 'Name, email, and password are required',
            });
            return;
        }

        const result = await authService.register(input);
        res.status(201).json({ success: true, data: result });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// POST /api/v1/auth/login
router.post('/login', async (req: Request, res: Response) => {
    try {
        const input: LoginInput = req.body;

        if (!input.email || !input.password) {
            res.status(400).json({ success: false, error: 'Email and password are required' });
            return;
        }

        const result = await authService.login(input);
        res.json({ success: true, data: result });
    } catch (error: any) {
        res.status(401).json({ success: false, error: error.message });
    }
});

// GET /api/v1/auth/me - Get current user
router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
    res.json({ success: true, data: req.user });
});

// POST /api/v1/auth/setup-admin - Bootstrap first admin account
// Only works if no admins exist yet
router.post('/setup-admin', async (req: Request, res: Response) => {
    try {
        // Check if any admin already exists
        const users = db.users.findAll();
        const existingAdmin = users.find((u: any) => u.role === 'admin');

        if (existingAdmin) {
            res.status(403).json({
                success: false,
                error: 'Admin account already exists. Use admin panel to create more.',
            });
            return;
        }

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            res.status(400).json({
                success: false,
                error: 'Name, email, and password are required',
            });
            return;
        }

        // Create admin using the register function with admin role
        const result = await authService.register({ name, email, password, role: 'admin' });
        res.status(201).json({ success: true, data: result });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
});

export const authRouter = router;
