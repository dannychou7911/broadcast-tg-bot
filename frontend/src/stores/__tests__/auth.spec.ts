import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '../auth'
import type { User } from '@/types/models'

// Mock API
vi.mock('@/services/api', () => ({
  default: {
    post: vi.fn(),
  },
}))

import api from '@/services/api'

describe('authStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('初始狀態', () => {
    it('應該有正確的初始值', () => {
      const store = useAuthStore()

      expect(store.user).toBeNull()
      expect(store.token).toBeNull()
      expect(store.isLoading).toBe(false)
      expect(store.error).toBeNull()
      expect(store.isAuthenticated).toBe(false)
    })
  })

  describe('login', () => {
    it('成功登入應該儲存 token 和使用者資訊', async () => {
      const store = useAuthStore()
      const mockResponse = {
        data: {
          success: true,
          data: {
            accessToken: 'test-token',
            refreshToken: 'refresh-token',
            expiresIn: 3600,
            user: {
              id: '1',
              username: 'admin',
              displayName: '管理員',
              email: 'admin@example.com',
              role: 'admin',
              allowedCategoryIds: [],
              createdAt: new Date(),
              lastLoginAt: new Date(),
            },
          },
        },
      }

      vi.mocked(api.post).mockResolvedValueOnce(mockResponse)

      const result = await store.login({ username: 'admin', password: 'admin123' })

      expect(result).toBe(true)
      expect(store.token).toBe('test-token')
      expect(store.user?.username).toBe('admin')
      expect(store.isAuthenticated).toBe(true)
      expect(localStorage.getItem('auth_token')).toBe('test-token')
    })

    it('登入失敗應該設定錯誤訊息', async () => {
      const store = useAuthStore()
      const mockResponse = {
        data: {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Login failed',
          },
        },
      }

      vi.mocked(api.post).mockResolvedValueOnce(mockResponse)

      const result = await store.login({ username: 'wrong', password: 'wrong' })

      expect(result).toBe(false)
      expect(store.error).toBe('Login failed')
      expect(store.isAuthenticated).toBe(false)
    })
  })

  describe('logout', () => {
    it('應該清除所有認證資訊', async () => {
      const store = useAuthStore()

      // 先設定登入狀態
      localStorage.setItem('auth_token', 'test-token')
      localStorage.setItem('user', JSON.stringify({ username: 'admin' }))
      store.token = 'test-token'
      store.user = { username: 'admin' } as User

      store.logout()

      expect(store.token).toBeNull()
      expect(store.user).toBeNull()
      expect(localStorage.getItem('auth_token')).toBeNull()
      expect(localStorage.getItem('user')).toBeNull()
    })
  })

  describe('initAuth', () => {
    it('應該從 localStorage 恢復登入狀態', () => {
      const mockUser = {
        id: '1',
        username: 'admin',
        displayName: '管理員',
      }

      localStorage.setItem('auth_token', 'saved-token')
      localStorage.setItem('user', JSON.stringify(mockUser))

      const store = useAuthStore()
      store.initAuth()

      expect(store.token).toBe('saved-token')
      expect(store.user?.username).toBe('admin')
      expect(store.isAuthenticated).toBe(true)
    })

    it('無效的 localStorage 資料應該被清除', () => {
      localStorage.setItem('auth_token', 'token')
      localStorage.setItem('user', 'invalid-json')

      const store = useAuthStore()
      store.initAuth()

      expect(store.token).toBeNull()
      expect(store.user).toBeNull()
    })
  })
})
