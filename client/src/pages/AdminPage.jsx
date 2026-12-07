import { useEffect, useState } from 'react';
import { getAdminUsers } from '../services/adminService';

const AdminPage = () => {
    const [users, setUsers] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        getAdminUsers(page, 10)
            .then((data) => {
                if (!active) return;
                setUsers(data.users || []);
                setTotalPages(data.totalPages || 1);
                setTotal(data.total || 0);
                setError('');
            })
            .catch((err) => {
                if (active) {
                    setError(err.response?.data?.message || 'Unable to load users');
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [page]);

    return (
        <div>
            <div className="dashboard-header">
                <h1 className="page-title">Admin — Users ({total})</h1>
            </div>

            {error && <div className="alert-banner">{error}</div>}

            <div className="panel-card">
                {loading ? (
                    <p style={{ fontSize: '14px', color: '#64748b' }}>Loading users...</p>
                ) : (
                    <>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u._id}>
                                        <td>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                            <span style={{ fontSize: '13px', color: '#64748b' }}>
                                Page {page} of {totalPages}
                            </span>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => p - 1)}
                                >
                                    Previous
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage((p) => p + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminPage;
