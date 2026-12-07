import { useEffect, useState } from 'react';
import CreateTaskModal from '../components/CreateTaskModal';
import TaskCard from '../components/TaskCard';
import { useAuth } from '../context/useAuth';
import { getActivities } from '../services/activityService';
import { getTasks } from '../services/taskService';
import { formatTimestamp } from '../utils/formatters';

const STATUS_TABS = ['All', 'To do', 'Doing', 'Done'];

const TasksDashboardPage = () => {
    const { searchQuery } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [activities, setActivities] = useState([]);
    const [activeStatus, setActiveStatus] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;

        Promise.all([
            getTasks({
                status: activeStatus,
                priority: priorityFilter,
                search: searchQuery
            }),
            getActivities()
        ])
            .then(([taskList, activityList]) => {
                if (!active) return;
                setTasks(taskList);
                setActivities(activityList);
                setError('');
            })
            .catch((err) => {
                if (active) {
                    setError(err.response?.data?.message || 'Failed to load tasks');
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [activeStatus, priorityFilter, searchQuery, refreshKey]);

    const handleTaskCreated = () => {
        setShowCreateModal(false);
        setRefreshKey((k) => k + 1);
    };

    return (
        <div className="dashboard-layout">
            <section>
                <div className="dashboard-header">
                    <h1 className="page-title">Tasks</h1>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setShowCreateModal(true)}
                    >
                        + New Task
                    </button>
                </div>

                <div className="filter-bar">
                    <div className="filter-tabs" role="tablist" aria-label="Task status filter">
                        {STATUS_TABS.map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                className={`filter-tab ${activeStatus === tab ? 'active' : ''}`}
                                onClick={() => setActiveStatus(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <select
                        className="form-select"
                        style={{ width: 'auto', minWidth: '140px' }}
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        aria-label="Filter by priority"
                    >
                        <option value="All">All priorities</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                    </select>
                </div>

                {error && <div className="alert-banner">{error}</div>}

                {loading ? (
                    <div className="empty-state">Loading tasks...</div>
                ) : tasks.length === 0 ? (
                    <div className="empty-state">
                        No tasks match the current filter. Click <strong>+ New Task</strong> to create one.
                    </div>
                ) : (
                    <div className="task-grid">
                        {tasks.map((task) => (
                            <TaskCard key={task._id} task={task} />
                        ))}
                    </div>
                )}
            </section>

            <aside className="panel-card">
                <h2 className="panel-title">Activity feed</h2>
                {activities.length === 0 ? (
                    <p style={{ fontSize: '13px', color: '#64748b' }}>
                        No workspace activity yet.
                    </p>
                ) : (
                    <div className="activity-list">
                        {activities.map((item) => (
                            <div key={item._id} className="activity-item">
                                <p className="activity-message">{item.message}</p>
                                <p className="activity-time">{formatTimestamp(item.createdAt)}</p>
                            </div>
                        ))}
                    </div>
                )}
            </aside>

            {showCreateModal && (
                <CreateTaskModal
                    onClose={() => setShowCreateModal(false)}
                    onCreated={handleTaskCreated}
                />
            )}
        </div>
    );
};

export default TasksDashboardPage;
