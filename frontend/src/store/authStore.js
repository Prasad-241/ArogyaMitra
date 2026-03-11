import { create } from 'zustand'
import { authAPI, usersAPI } from '../api/services'

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  isAuthenticated: !!localStorage.getItem('token'),

  login: async (email, password) => {
    set({ isLoading: true })
    try {
      const { data } = await authAPI.login({ email, password })
      localStorage.setItem('token', data.access_token)
      set({ token: data.access_token, user: data.user, isAuthenticated: true, isLoading: false })
      return { success: true }
    } catch (error) {
      set({ isLoading: false })
      return { success: false, error: error.response?.data?.detail || 'Login failed' }
    }
  },

  register: async (userData) => {
    set({ isLoading: true })
    try {
      const { data } = await authAPI.register(userData)
      localStorage.setItem('token', data.access_token)
      set({ token: data.access_token, user: data.user, isAuthenticated: true, isLoading: false })
      return { success: true }
    } catch (error) {
      set({ isLoading: false })
      return { success: false, error: error.response?.data?.detail || 'Registration failed' }
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },

  fetchUser: async () => {
    if (!get().token) return
    try {
      const { data } = await usersAPI.getProfile()
      set({ user: data, isAuthenticated: true })
    } catch {
      get().logout()
    }
  },

  updateUser: (userData) => set({ user: { ...get().user, ...userData } }),
}))

export default useAuthStore
