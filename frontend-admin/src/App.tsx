import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import DriversPage from './pages/DriversPage';
import BusesPage from './pages/BusesPage';
import Layout from './components/layout/Layout';
import RoutesPage from './pages/RoutesPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, user, isLoading } = useAuth();

    if (isLoading) {
        return <div className='loading'>Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to='/login' />;
    }

    // Allow admin or super_admin roles
    if (!user?.role?.includes('admin')) {
        return <Navigate to='/login' />;
    }

    return <>{children}</>;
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
                    path='/'
                    element={
                        <PrivateRoute>
                            <Layout />
                        </PrivateRoute>
                    }
                >
                    <Route
                        index
                        element={<DashboardPage />}
                    />
                    <Route
                        path='drivers'
                        element={<DriversPage />}
                    />
                    <Route
                        path='buses'
                        element={<BusesPage />}
                    />
                    <Route
                        path='routes'
                        element={<RoutesPage />}
                    />
                </Route>
                <Route
                    path='*'
                    element={<Navigate to='/' />}
                />
            </Routes>
        </AuthProvider>
    );
}

export default App;
