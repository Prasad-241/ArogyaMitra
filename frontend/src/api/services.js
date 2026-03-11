import api from './client'

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
}

// Users
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getDashboardStats: () => api.get('/users/dashboard-stats'),
}

// Workouts
export const workoutsAPI = {
  generate: (data) => api.post('/workouts/generate', data),
  getActive: () => api.get('/workouts/active'),
  getHistory: () => api.get('/workouts/history'),
  completeSession: (data) => api.post('/workouts/sessions/complete', data),
  getSessions: () => api.get('/workouts/sessions'),
}

// Nutrition
export const nutritionAPI = {
  generate: (data) => api.post('/nutrition/generate', data),
  getActive: () => api.get('/nutrition/active'),
  logMeal: (data) => api.post('/nutrition/meals/log', data),
  getTodayMeals: () => api.get('/nutrition/meals/today'),
}

// Health
export const healthAPI = {
  assess: (data) => api.post('/health/assess', data),
  getHistory: () => api.get('/health/history'),
  getLatest: () => api.get('/health/latest'),
}

// Progress
export const progressAPI = {
  log: (data) => api.post('/progress/log', data),
  getHistory: () => api.get('/progress/history'),
  getAnalytics: () => api.get('/progress/analytics'),
}

// AROMI
export const aromiAPI = {
  chat: (message, context) => api.post('/aromi/chat', { message, context }),
  resetChat: () => api.delete('/aromi/chat/reset'),
}

// Charity
export const charityAPI = {
  getCharities: () => api.get('/charity/charities'),
  donate: (data) => api.post('/charity/donate', data),
  getMyDonations: () => api.get('/charity/my-donations'),
}

// Calendar
export const calendarAPI = {
  getAuthUrl: () => api.get('/calendar/auth-url'),
  syncWorkout: (planId, startDate) => api.post(`/calendar/sync-workout/${planId}`, null, { params: { start_date: startDate } }),
}
