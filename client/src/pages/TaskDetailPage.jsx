import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import {
    askTaskDocuments,
    deleteTask,
    deleteTaskAttachment,
    getTaskById,
    summarizeTask,
    updateTask,
    uploadTaskAttachment
} from '../services/taskService';
import { formatDueDate, formatFileSize } from '../utils/formatters';

const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const TaskDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pageError, setPageError] = useState('');

    // Inline editing state
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editDueDate, setEditDueDate] = useState('');
    const [editError, setEditError] = useState('');
    const [savingEdit, setSavingEdit] = useState(false);

    // Attachment state
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');

    // AI Summary & Ask state
    const [summaryText, setSummaryText] = useState('');
    const [summarizing, setSummarizing] = useState(false);
    const [summaryError, setSummaryError] = useState('');

    const [question, setQuestion] = useState('');
    const [answerText, setAnswerText] = useState('');
    const [sources, setSources] = useState([]);
    const [asking, setAsking] = useState(false);
    const [askError, setAskError] = useState('');

    useEffect(() => {
        let active = true;

        getTaskById(id)
            .then((data) => {
                if (!active) return;
                setTask(data);
                setEditTitle(data.title || '');
                setEditDescription(data.description || '');
                setEditDueDate(data.dueDate ? new Date(data.dueDate).toISOString().split('T')[0] : '');
                setPageError('');
            })
            .catch((err) => {
                if (active) {
                    setPageError(err.response?.data?.message || 'Unable to load task');
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    const handleQuickUpdate = async (patch) => {
        try {
            const updated = await updateTask(id, patch);
            setTask(updated);
        } catch (err) {
            setPageError(err.response?.data?.message || 'Failed to update task');
        }
    };

    const handleSaveDetails = async (e) => {
        e.preventDefault();
        setEditError('');
        const trimmed = editTitle.trim();
        if (trimmed.length < 3 || trimmed.length > 120) {
            setEditError('Title must be 3-120 characters');
            return;
        }

        try {
            setSavingEdit(true);
            const updated = await updateTask(id, {
                title: trimmed,
                description: editDescription,
                dueDate: editDueDate || null
            });
            setTask(updated);
            setIsEditing(false);
        } catch (err) {
            setEditError(err.response?.data?.message || 'Failed to save task details');
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDeleteTask = async () => {
        try {
            await deleteTask(id);
            navigate('/tasks', { replace: true });
        } catch (err) {
            setPageError(err.response?.data?.message || 'Failed to delete task');
        }
    };

    const processUpload = async (file) => {
        if (!file) return;
        setUploadError('');

        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            setUploadError('Unsupported file format. Only PNG and JPG images are allowed.');
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setUploadError('File exceeds the 5 MB size limit.');
            return;
        }

        try {
            setUploading(true);
            const updated = await uploadTaskAttachment(id, file);
            setTask(updated);
        } catch (err) {
            setUploadError(err.response?.data?.message || 'Failed to upload file');
        } finally {
            setUploading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        processUpload(file);
    };

    const handleRemoveAttachment = async (attachmentId) => {
        setUploadError('');
        try {
            const updated = await deleteTaskAttachment(id, attachmentId);
            setTask(updated);
        } catch (err) {
            setUploadError(err.response?.data?.message || 'Failed to remove attachment');
        }
    };

    const handleSummarize = async () => {
        setSummaryError('');
        try {
            setSummarizing(true);
            const data = await summarizeTask(id);
            setSummaryText(data.summary);
        } catch (err) {
            setSummaryError(err.response?.data?.message || 'Failed to summarize task');
        } finally {
            setSummarizing(false);
        }
    };

    const handleAsk = async (e) => {
        e.preventDefault();
        setAskError('');
        if (!question.trim()) {
            setAskError('Please enter a question.');
            return;
        }

        try {
            setAsking(true);
            const data = await askTaskDocuments(id, question.trim());
            setAnswerText(data.answer);
            setSources(data.sources || []);
        } catch (err) {
            setAskError(err.response?.data?.message || 'Failed to get an answer');
        } finally {
            setAsking(false);
        }
    };

    if (loading) {
        return <div className="empty-state">Loading task details...</div>;
    }

    if (pageError && !task) {
        return (
            <div className="panel-card">
                <div className="alert-banner">{pageError}</div>
                <Link to="/tasks" className="btn btn-secondary btn-sm">
                    Back to tasks
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/tasks" className="btn btn-secondary btn-sm">
                    ← Back to Tasks
                </Link>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setIsEditing((prev) => !prev)}
                    >
                        {isEditing ? 'Cancel edit' : 'Edit task'}
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={handleDeleteTask}>
                        Delete task
                    </button>
                </div>
            </div>

            {pageError && <div className="alert-banner">{pageError}</div>}

            <div className="detail-layout">
                {/* Primary Column (Left) */}
                <div className="detail-column">
                    <section className="panel-card">
                        {isEditing ? (
                            <form className="form-stack" onSubmit={handleSaveDetails}>
                                {editError && <div className="alert-banner">{editError}</div>}
                                <div className="form-field">
                                    <label className="form-label" htmlFor="edit-title">Title</label>
                                    <input
                                        id="edit-title"
                                        className="form-input"
                                        value={editTitle}
                                        onChange={(e) => setEditTitle(e.target.value)}
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="form-label" htmlFor="edit-desc">Description</label>
                                    <textarea
                                        id="edit-desc"
                                        className="form-textarea"
                                        value={editDescription}
                                        onChange={(e) => setEditDescription(e.target.value)}
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="form-label" htmlFor="edit-due">Due date</label>
                                    <input
                                        id="edit-due"
                                        type="date"
                                        className="form-input"
                                        value={editDueDate}
                                        onChange={(e) => setEditDueDate(e.target.value)}
                                    />
                                </div>
                                <div className="modal-actions">
                                    <button type="submit" className="btn btn-primary btn-sm" disabled={savingEdit}>
                                        {savingEdit ? 'Saving...' : 'Save changes'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <div className="detail-header-row" style={{ marginBottom: '12px' }}>
                                    <h1 className="page-title">{task.title}</h1>
                                    <div className="task-card-badges">
                                        <StatusBadge status={task.status} />
                                        <PriorityBadge priority={task.priority} />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'center' }}>
                                    <select
                                        className="form-select"
                                        style={{ width: 'auto' }}
                                        value={task.status}
                                        onChange={(e) => handleQuickUpdate({ status: e.target.value })}
                                        aria-label="Update status"
                                    >
                                        <option value="To do">To do</option>
                                        <option value="Doing">Doing</option>
                                        <option value="Done">Done</option>
                                    </select>

                                    <select
                                        className="form-select"
                                        style={{ width: 'auto' }}
                                        value={task.priority}
                                        onChange={(e) => handleQuickUpdate({ priority: e.target.value })}
                                        aria-label="Update priority"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Urgent">Urgent</option>
                                    </select>

                                    <span style={{ fontSize: '13px', color: '#64748b' }}>
                                        {formatDueDate(task.dueDate)}
                                    </span>
                                </div>

                                <p className="detail-description">
                                    {task.description || 'No description provided for this task.'}
                                </p>
                            </>
                        )}
                    </section>

                    <section className="panel-card">
                        <h2 className="panel-title">Attachments</h2>

                        {uploadError && <div className="alert-banner">{uploadError}</div>}

                        {task.attachments?.length > 0 && (
                            <div className="attachment-list">
                                {task.attachments.map((att) => (
                                    <div key={att._id} className="attachment-item">
                                        <div className="attachment-info">
                                            <img
                                                src={att.path}
                                                alt={att.filename}
                                                className="attachment-thumb"
                                            />
                                            <a
                                                href={att.path}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="attachment-name"
                                            >
                                                {att.filename}
                                            </a>
                                            <span className="attachment-size">
                                                {formatFileSize(att.size)}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => handleRemoveAttachment(att._id)}
                                            aria-label={`Remove ${att.filename}`}
                                        >
                                            x
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div
                            className={`dropzone ${isDragging ? 'dragging' : ''}`}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    fileInputRef.current?.click();
                                }
                            }}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png,image/jpeg"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                    processUpload(e.target.files?.[0]);
                                    e.target.value = '';
                                }}
                            />
                            {uploading ? 'Uploading attachment...' : 'Drop PNG / JPG here (max 5 MB)'}
                        </div>
                    </section>
                </div>

                {/* Context Column (Right) */}
                <div className="detail-column">
                    <section className="panel-card">
                        <h2 className="panel-title">AI summary</h2>
                        {summaryError && <div className="alert-banner">{summaryError}</div>}
                        <div className="ai-output-box">
                            {summaryText || 'Click Summarise to generate an overview of this task and its attachments.'}
                        </div>
                        <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={handleSummarize}
                            disabled={summarizing}
                        >
                            {summarizing ? 'Summarising...' : 'Summarise'}
                        </button>
                    </section>

                    <section className="panel-card">
                        <h2 className="panel-title">Ask your documents</h2>
                        {askError && <div className="alert-banner">{askError}</div>}

                        <form className="form-stack" onSubmit={handleAsk}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <input
                                    className="form-input"
                                    type="text"
                                    placeholder="Question"
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                />
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={asking}
                                >
                                    {asking ? '...' : 'Ask'}
                                </button>
                            </div>
                        </form>

                        {answerText && (
                            <div className="ai-output-box" style={{ marginTop: '12px', marginBottom: 0 }}>
                                {answerText}
                            </div>
                        )}

                        <p className="citation-footer">
                            Sources: {sources.length > 0 ? sources.join(', ') : (task.attachments?.length ? task.attachments.map((a) => a.filename).join(', ') : 'Task details only')}
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default TaskDetailPage;
