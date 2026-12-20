import axios from 'axios';

// All calls go to /api/... (Vite forwards them to the Express server on port 5000)
const api = axios.create({ baseURL: '/api' });

// Before every request, attach the login token (the "ticket") if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
