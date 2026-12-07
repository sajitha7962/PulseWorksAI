import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const SettingsPage = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div style={{ maxWidth: '560px' }}>
            <h1 className="page-title" style={{ marginBottom: '20px' }}>Settings</h1>

            <div className="panel-card form-stack">
                <div>
                    <p className="form-label">Name</p>
                    <p>{user?.name}</p>
                </div>
                <div>
                    <p className="form-label">Email</p>
                    <p>{user?.email}</p>
                </div>
                <div>
                    <p className="form-label">Role</p>
                    <p style={{ textTransform: 'capitalize' }}>{user?.role}</p>
                </div>
                <div style={{ paddingTop: '8px' }}>
                    <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
                        Log out of workspace
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
