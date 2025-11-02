// /client/src/services/api.ts

import axios from 'axios';

// The base URL for your Express backend
const API_URL = 'http://localhost:3000'; 

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Interceptor to attach JWT token ---
api.interceptors.request.use(config => {
  const token = localStorage.getItem('jwt_token'); 
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// --- API Service Groups ---

export const auth = {
    // POST /auth/login, POST /auth/signup
    login: (credentials: any) => api.post('/auth/login', credentials),
    signup: (data: any) => api.post('/auth/signup', data),
};

export const admin = {
    // GET /api/admin/models (Protected: lists all published models)
    getModels: () => api.get('/api/admin/models'),
    
    // POST /api/admin/models (Protected: publishes new model definition)
    publishModel: (modelDef: any) => api.post('/api/admin/models', modelDef),
};

export const dynamic = {
    // Generic CRUD functions for the generated APIs (e.g., /api/products)
    getRecords: (modelTableName: string) => api.get(`/api/${modelTableName}`),
    createRecord: (modelTableName: string, data: any) => api.post(`/api/${modelTableName}`, data),
    getRecordById: (modelTableName: string, id: string | number) => api.get(`/api/${modelTableName}/${id}`),
    updateRecord: (modelTableName: string, id: string | number, data: any) => api.put(`/api/${modelTableName}/${id}`, data),
    deleteRecord: (modelTableName: string, id: string | number) => api.delete(`/api/${modelTableName}/${id}`),
};

export default api;
