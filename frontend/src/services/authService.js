import api from './api.js';

export const register = async (details) => (await api.post('/auth/register', details)).data;

export const login = async (credentials) => (await api.post('/auth/login', credentials)).data;

export const getCurrentUser = async () => (await api.get('/auth/me')).data.user;
