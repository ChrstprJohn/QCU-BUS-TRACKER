import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',

    jwt: {
        secret: process.env.JWT_SECRET || 'dev-secret-change-me',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },

    // Legacy file-based database (will be removed after Supabase migration)
    database: {
        path: process.env.DATABASE_PATH || './data/bus-tracker.db',
    },

    // Supabase configuration
    supabase: {
        url: process.env.SUPABASE_URL || '',
        serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
        anonKey: process.env.SUPABASE_ANON_KEY || '',
    },

    cors: {
        origins: (
            process.env.CORS_ORIGIN ||
            'http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:5176'
        ).split(','),
    },
};
