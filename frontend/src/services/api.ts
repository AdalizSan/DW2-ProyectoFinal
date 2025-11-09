import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData: { fullName: string; email: string; password: string }) =>
    api.post('/auth/register', userData),
  
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  getProfile: () =>
    api.get('/auth/profile'),
  
  // Add to authAPI object
  updateProfile: (userData: { name: string; email: string }) =>
    api.put('/auth/profile', userData),
};

// Games API
export const gamesAPI = {
  getAllGames: (params?: { category?: string; search?: string; page?: number; limit?: number }) =>
    api.get('/games', { params }),
  
  getGameById: (id: string) =>
    api.get(`/games/${id}`),
  
  createGame: (gameData: FormData) =>
    api.post('/games', gameData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  updateGame: (id: string, gameData: FormData) =>
    api.put(`/games/${id}`, gameData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  deleteGame: (id: string) =>
    api.delete(`/games/${id}`),
};

// Cart API
export const cartAPI = {
  getCart: () =>
    api.get('/cart'),
  
  addToCart: (gameId: string) =>
    api.post('/cart/add', { gameId }),
  
  removeFromCart: (gameId: string) =>
    api.post('/cart/remove', { gameId }),
  
  clearCart: () =>
    api.post('/cart/clear'),
};

// Orders API
export const ordersAPI = {
  getUserOrders: () =>
    api.get('/orders'),
  
  getOrderById: (id: string) =>
    api.get(`/orders/${id}`),
  
  createOrder: (paymentMethod: string) =>
    api.post('/orders/create', { paymentMethod }),
  
  simulatePayment: (orderId: string, paymentData: any) =>
    api.post('/orders/simulate-payment', { ...paymentData, orderId }),
};

// Rankings API
export const rankingsAPI = {
  getGameRankings: (gameId: string, limit?: number) =>
    api.get(`/rankings/game/${gameId}`, { params: { limit } }),
  
  updateUserScore: (scoreData: {
    gameId: string;
    score: number;
    timeSpent?: number;
    levelReached?: number;
    achievements?: string[];
  }) =>
    api.post('/rankings/update-score', scoreData),
  
  getUserRankings: () =>
    api.get('/rankings/my-rankings'),
};

export default api;