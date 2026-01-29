import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    DriverUser,
    loginDriver,
    logoutDriver,
    getCurrentDriver,
    registerDriver,
} from '../lib/supabase';

interface AuthContextType {
    user: DriverUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<DriverUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if driver is already logged in
        const currentDriver = getCurrentDriver();
        if (currentDriver) {
            setUser(currentDriver);
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        const driver = await loginDriver(email, password);
        setUser(driver);
    };

    const register = async (name: string, email: string, password: string) => {
        const driver = await registerDriver(name, email, password);
        setUser(driver);
    };

    const logout = () => {
        logoutDriver();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                login,
                register,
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
