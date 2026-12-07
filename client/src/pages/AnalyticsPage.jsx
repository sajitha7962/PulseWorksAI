import { useEffect, useState } from 'react';
import { getTasks } from '../services/taskService';

const AnalyticsPage = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getTasks()
            .then(setTasks)
            .catch(() => setTasks([]))
            .finally(() => setLoading(false));
    }, []);

    const countBy = (key, value) => tasks.filter((t) => t[key] === value).length;

    if (loading) {
        return <div className="empty-state">Loading analytics...</div>;
    }

    return (
        <div>
            <h1 className="page-title" style={{ marginBottom: '20px' }}>Analytics</h1>

            <div className="task-grid" style={{ marginBottom: '24px' }}>
                <div className="panel-card">
                    <p style={{ fontSize: '13px', color: '#64748b' }}>Total Tasks</p>
                    <p style={{ fontSize: '28px', fontWeight: 700 }}>{tasks.length}</p>
                </div>
                <div className="panel-card">
                    <p style={{ fontSize: '13px', color: '#64748b' }}>In Progress (Doing)</p>
                    <p style={{ fontSize: '28px', fontWeight: 700 }}>{countBy('status', 'Doing')}</p>
                </div>
                <div className="panel-card">
                    <p style={{ fontSize: '13px', color: '#64748b' }}>Completed (Done)</p>
                    <p style={{ fontSize: '28px', fontWeight: 700 }}>{countBy('status', 'Done')}</p>
                </div>
            </div>

            <div className="panel-card">
                <h2 className="panel-title">Priority Breakdown</h2>
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Priority</th>
                            <th>Count</th>
                        </tr>
                    </thead>
                    <tbody>
                        {['Urgent', 'High', 'Medium', 'Low'].map((level) => (
                            <tr key={level}>
                                <td>{level}</td>
                                <td>{countBy('priority', level)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AnalyticsPage;
