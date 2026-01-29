import http from 'http';
import { Server } from 'socket.io';
import { app } from './app';
import { config } from './config';
import { initializeDatabase } from './config/database';
import { setupTrackingSocket } from './modules/tracking';

// Initialize database
initializeDatabase();

// Create HTTP server
const server = http.createServer(app);

// Setup Socket.io
const io = new Server(server, {
    cors: {
        origin: config.cors.origins,
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

// Setup tracking WebSocket handlers
setupTrackingSocket(io);

// Start server
server.listen(config.port, () => {
    console.log(`🚀 Server running on http://localhost:${config.port}`);
    console.log(`📡 WebSocket ready for connections`);
    console.log(`🗄️  Database: ${config.database.path}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});
