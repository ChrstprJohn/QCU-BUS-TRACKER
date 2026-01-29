import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../../config/database';
import { config } from '../../config';
import { User, UserDTO, CreateUserInput, LoginInput } from '../../types';

// Helper to convert DB row to User
function rowToUser(row: any): User {
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        passwordHash: row.password_hash,
        role: row.role,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

// Helper to convert User to UserDTO (no password)
function userToDTO(user: User): UserDTO {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
}

// Generate JWT token
function generateToken(user: UserDTO): string {
    return jwt.sign(user as object, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);
}

export const authService = {
    async register(input: CreateUserInput): Promise<{ user: UserDTO; token: string }> {
        // Check if email exists
        const existing = db.users.findByEmail(input.email);
        if (existing) {
            throw new Error('Email already registered');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(input.password, 10);

        // Create user
        const id = uuidv4();
        const role = input.role || 'driver';
        const now = new Date().toISOString();

        db.users.insert({
            id,
            name: input.name,
            email: input.email,
            password_hash: passwordHash,
            role,
            created_at: now,
            updated_at: now,
        });

        const user: UserDTO = { id, name: input.name, email: input.email, role };
        const token = generateToken(user);

        return { user, token };
    },

    async login(input: LoginInput): Promise<{ user: UserDTO; token: string }> {
        // Find user by email
        const row = db.users.findByEmail(input.email);
        if (!row) {
            throw new Error('Invalid email or password');
        }

        const user = rowToUser(row);

        // Verify password
        const valid = await bcrypt.compare(input.password, user.passwordHash);
        if (!valid) {
            throw new Error('Invalid email or password');
        }

        const userDTO = userToDTO(user);
        const token = generateToken(userDTO);

        return { user: userDTO, token };
    },

    getById(id: string): UserDTO | null {
        const row = db.users.findById(id);
        if (!row) return null;
        return userToDTO(rowToUser(row));
    },

    getAll(): UserDTO[] {
        const rows = db.users.findAll();
        return rows.map((row: any) => userToDTO(rowToUser(row)));
    },
};
