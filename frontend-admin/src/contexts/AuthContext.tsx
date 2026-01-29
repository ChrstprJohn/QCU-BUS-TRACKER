import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    AdminUser,
    loginAdmin,
    logoutAdmin,
    getCurrentAdmin,
    createFirstAdmin,
    hasExistingAdmin,
} from '../lib/supabase';

interface AuthContextType {
    user: AdminUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    needsSetup: boolean;
    login: (email: string, password: string) => Promise<void>;
    setupAdmin: (name: string, email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AdminUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [needsSetup, setNeedsSetup] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                // Check if admin is already logged in
                const currentAdmin = getCurrentAdmin();
                if (currentAdmin) {
                    setUser(currentAdmin);
                    setIsLoading(false);
                    return;
                }

                // Check if we need first-time setup
                const adminExists = await hasExistingAdmin();
                setNeedsSetup(!adminExists);
            } catch (err) {
                console.error('Auth check failed:', err);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (email: string, password: string) => {
        const admin = await loginAdmin(email, password);
        setUser(admin);
    };

    const setupAdmin = async (name: string, email: string, password: string) => {
        const admin = await createFirstAdmin(name, email, password);
        setUser(admin);
        setNeedsSetup(false);
    };

    const logout = () => {
        logoutAdmin();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                needsSetup,
                login,
                setupAdmin,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
