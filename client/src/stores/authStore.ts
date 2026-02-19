import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

interface User {
  id: string
  username: string
  email: string
  phone: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (username: string, email: string, phone: string, password: string) => Promise<void>
  logout: () => Promise<void>
  loadUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const response = await api.post('/auth/login', { email, password })
          const { user, accessToken } = response.data.data
          localStorage.setItem('token', accessToken)
          set({ user, token: accessToken, isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (username, email, phone, password) => {
        set({ isLoading: true })
        try {
          await api.post('/auth/register', { username, email, phone, password })
          set({ isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: async () => {
        try {
          await api.post('/auth/logout')
        } catch {
          // Ignore error, still clear local state
        }
        localStorage.removeItem('token')
        set({ user: null, token: null })
      },

      loadUser: async () => {
        const token = localStorage.getItem('token')
        if (!token) return

        set({ isLoading: true })
        try {
          const response = await api.get('/auth/me')
          set({ user: response.data.data, isLoading: false })
        } catch {
          localStorage.removeItem('token')
          set({ user: null, token: null, isLoading: false })
        }
      }
    }),
    {
      name: 'auth-storage'
    }
  )
)
