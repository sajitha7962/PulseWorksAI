import api from './api';

export const getAdminUsers = async (page = 1, limit = 10) => {
    const { data } = await api.get('/admin/users', { params: { page, limit } });
    return data;
};
