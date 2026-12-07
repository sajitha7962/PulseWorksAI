import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import SystemBanner from '../components/SystemBanner';
import { useAuth } from '../context/useAuth';

const AppLayout = () => {
    const { user, searchQuery, setSearchQuery, logout } = useAuth();
    const navigate = useNavigate();

    const initials = (user?.name || user?.email || 'U')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="app-shell">
            <SystemBanner />

            <header className="app-navbar">
                <NavLink to="/tasks" className="navbar-brand">
                    PulseWorks AI
                </NavLink>

                <div className="navbar-search">
                    <input
                        className="form-input"
                        type="search"
                        placeholder="Search tasks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="navbar-user">
                    <div className="user-chip">
                        <div className="user-avatar" title={user?.email}>
                            {initials}
                        </div>
                        <div className="user-meta">
                            <span className="user-name">{user?.name}</span>
                            <span className="user-role">{user?.role}</span>
                        </div>
                    </div>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                        Log out
                    </button>
                </div>
            </header>

            <div className="app-body">
                <aside className="app-sidebar">
                    <NavLink
                        to="/tasks"
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    >
                        Tasks
                    </NavLink>
                    <NavLink
                        to="/analytics"
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    >
                        Analytics
                    </NavLink>
                    <NavLink
                        to="/settings"
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    >
                        Settings
                    </NavLink>
                    {user?.role === 'admin' && (
                        <NavLink
                            to="/admin"
                            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                        >
                            Admin
                        </NavLink>
                    )}
                </aside>

                <main className="app-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
