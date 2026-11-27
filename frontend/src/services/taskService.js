import api from './api.js';

export const getTasks = async (params, signal) =>
  (await api.get('/tasks', { params, signal })).data.tasks;

export const getDashboard = async (signal) => (await api.get('/tasks/stats', { signal })).data;

export const getTask = async (id, signal) =>
  (await api.get(`/tasks/${encodeURIComponent(id)}`, { signal })).data.task;

export const createTask = async (task) => (await api.post('/tasks', task)).data.task;

export const updateTask = async (id, task) => (await api.put(`/tasks/${id}`, task)).data.task;

export const updateTaskStatus = async (id, status) =>
  (await api.patch(`/tasks/${id}/status`, { status })).data.task;

export const deleteTask = async (id) => (await api.delete(`/tasks/${id}`)).data;
