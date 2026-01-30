import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return <div className='flex items-center justify-center h-screen'>Loading...</div>;
    }

    return isAuthenticated ? <>{children}</> : <Navigate to='/login' />;
}

function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route
                    path='/login'
                    element={<LoginPage />}
                />
                <Route
                    path='/dashboard'
                    element={
                        <PrivateRoute>
                            <DashboardPage />
                        </PrivateRoute>
                    }
                />
                <Route
                    path='*'
                    element={<Navigate to='/dashboard' />}
                />
            </Routes>
        </AuthProvider>
    );
}

export default App;
