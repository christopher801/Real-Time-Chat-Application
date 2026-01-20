import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    getCurrentUser: () => api.get('/auth/me')
};

export const chatAPI = {
    getUsers: () => api.get('/chat/users'),
    getConversations: () => api.get('/chat/conversations'),
    getMessages: (conversationId, limit = 50, offset = 0) => 
        api.get(`/chat/conversations/${conversationId}/messages?limit=${limit}&offset=${offset}`),
    startConversation: (userId) => api.post('/chat/conversations', { userId })
};

export default api;