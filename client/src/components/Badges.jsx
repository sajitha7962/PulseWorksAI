const STATUS_CLASS = {
    'To do': 'badge badge-status-todo',
    Doing: 'badge badge-status-doing',
    Done: 'badge badge-status-done'
};

const PRIORITY_CLASS = {
    Low: 'badge badge-priority-low',
    Medium: 'badge badge-priority-medium',
    High: 'badge badge-priority-high',
    Urgent: 'badge badge-priority-urgent'
};

export const StatusBadge = ({ status }) => (
    <span className={STATUS_CLASS[status] || 'badge badge-status-todo'}>
        {status}
    </span>
);

export const PriorityBadge = ({ priority }) => (
    <span className={PRIORITY_CLASS[priority] || 'badge badge-priority-medium'}>
        {priority}
    </span>
);
