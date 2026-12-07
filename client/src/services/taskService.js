import api from './api';

export const getTasks = async (params = {}) => {
    const query = {};
    if (params.status && params.status !== 'All') query.status = params.status;
    if (params.priority && params.priority !== 'All') query.priority = params.priority;
    if (params.search && params.search.trim()) query.search = params.search.trim();

    const { data } = await api.get('/tasks', { params: query });
    return data;
};

export const getTaskById = async (id) => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
};

export const createTask = async (payload) => {
    const { data } = await api.post('/tasks', payload);
    return data;
};

export const updateTask = async (id, payload) => {
    const { data } = await api.patch(`/tasks/${id}`, payload);
    return data;
};

export const deleteTask = async (id) => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
};

export const uploadTaskAttachment = async (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post(`/tasks/${id}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
};

export const deleteTaskAttachment = async (id, attachmentId) => {
    const { data } = await api.delete(`/tasks/${id}/attachments/${attachmentId}`);
    return data;
};

export const summarizeTask = async (id) => {
    const { data } = await api.post(`/tasks/${id}/summarize`);
    return data;
};

export const askTaskDocuments = async (id, question) => {
    const { data } = await api.post(`/tasks/${id}/ask`, { question });
    return data;
};
