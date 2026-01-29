import express from 'express';
import cors from 'cors';
import { config } from './config';
import { authRouter } from './modules/auth';
import { busRouter } from './modules/bus';
import { adminRouter } from './modules/admin';
import { routeRoutes } from './modules/route';
import { errorHandler, notFoundHandler } from './middleware/error';

const app = express();

// CORS Middleware - allow all origins in development
app.use(
    cors({
        origin: true, // Allow all origins
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    }),
);

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes (versioned)
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/buses', busRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/routes', routeRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export { app };
