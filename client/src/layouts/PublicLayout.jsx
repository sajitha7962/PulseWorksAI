import { Navigate, Outlet } from 'react-router-dom';
import SystemBanner from '../components/SystemBanner';
import { useAuth } from '../context/useAuth';

const PublicLayout = () => {
    const { isAuthenticated, loading } = useAuth();

    if (!loading && isAuthenticated) {
        return <Navigate to="/tasks" replace />;
    }

    return (
        <div className="public-shell">
            <SystemBanner />
            <main className="public-main">
                <div className="auth-card">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default PublicLayout;
