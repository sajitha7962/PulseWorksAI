import { useState } from 'react';
import { createTask } from '../services/taskService';

const CreateTaskModal = ({ onClose, onCreated, inline = false }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('To do');
    const [priority, setPriority] = useState('Medium');
    const [dueDate, setDueDate] = useState('');
    const [titleError, setTitleError] = useState('');
    const [submitError, setSubmitError] = useState('');
    const [saving, setSaving] = useState(false);

    const validateTitle = (value) => {
        const len = value.trim().length;
        if (len < 3 || len > 120) {
            setTitleError('Title must be 3-120 characters');
            return false;
        }
        setTitleError('');
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');

        if (!validateTitle(title)) {
            return;
        }

        try {
            setSaving(true);
            const payload = {
                title: title.trim(),
                description,
                status,
                priority
            };
            if (dueDate) payload.dueDate = dueDate;

            const newTask = await createTask(payload);
            onCreated(newTask);
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'Failed to create task');
        } finally {
            setSaving(false);
        }
    };

    const card = (
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
                <h2 className="modal-title">New Task</h2>
            </div>

            {submitError && <div className="alert-banner">{submitError}</div>}

            <form className="form-stack" onSubmit={handleSubmit}>
                <div className="form-field">
                    <label className="form-label" htmlFor="task-title">Title</label>
                    <input
                        id="task-title"
                        className="form-input"
                        type="text"
                        placeholder="Enter task title"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            if (titleError) validateTitle(e.target.value);
                        }}
                        onBlur={() => validateTitle(title)}
                    />
                    {titleError && <span className="field-error">{titleError}</span>}
                </div>

                <div className="form-field">
                    <label className="form-label" htmlFor="task-description">Description</label>
                    <textarea
                        id="task-description"
                        className="form-textarea"
                        placeholder="Describe scope and deliverables"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <div className="metadata-grid">
                    <div className="form-field">
                        <label className="form-label" htmlFor="task-status">Status</label>
                        <select
                            id="task-status"
                            className="form-select"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="To do">To do</option>
                            <option value="Doing">Doing</option>
                            <option value="Done">Done</option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label className="form-label" htmlFor="task-priority">Priority</label>
                        <select
                            id="task-priority"
                            className="form-select"
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Urgent">Urgent</option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label className="form-label" htmlFor="task-due-date">Due date</label>
                        <input
                            id="task-due-date"
                            className="form-input"
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>
                </div>

                <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? 'Saving...' : 'Save task'}
                    </button>
                </div>
            </form>
        </div>
    );

    if (inline) {
        return <div style={{ display: 'flex', justifyContent: 'center' }}>{card}</div>;
    }

    return (
        <div className="modal-backdrop" onClick={onClose}>
            {card}
        </div>
    );
};

export default CreateTaskModal;
