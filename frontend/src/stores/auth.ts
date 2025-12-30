import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginDto, LoginResponseDto, ApiResponse } from '@/types/models'
import api from '@/services/api'
import { useDraftsStore } from './drafts'
import { logger } from '@/utils/logger'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const isAuthenticated = computed(() => !!token.value)
  const currentUser = computed(() => user.value)

  // Actions
  async function login(credentials: LoginDto) {
    isLoading.value = true
    error.value = null

    try {
      const response = await api.post<ApiResponse<LoginResponseDto>>('/auth/login', credentials)

      if (response.data.success && response.data.data) {
        const { accessToken, user: userData } = response.data.data

        // 儲存 token 和使用者資訊
        token.value = accessToken
        user.value = userData

        // 儲存到 localStorage
        localStorage.setItem('auth_token', accessToken)
        localStorage.setItem('user', JSON.stringify(userData))

        // 登入成功後，載入未儲存的草稿
        try {
          const draftsStore = useDraftsStore()
          draftsStore.loadUnsavedDraft()
          logger.info('[AuthStore] 已嘗試載入未儲存草稿')
        } catch (err) {
          logger.error('[AuthStore] 載入未儲存草稿失敗', { error: err })
        }

        return true
      } else {
        error.value = response.data.error?.message || 'Login failed'
        return false
      }
    } catch (err) {
      // 處理 401 錯誤（帳號密碼錯誤）
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response?: { data?: { error?: { message?: string } } } }
        error.value = axiosError.response?.data?.error?.message || '登入時發生錯誤'
      } else {
        error.value = err instanceof Error ? err.message : '登入時發生錯誤'
      }
      return false
    } finally {
      isLoading.value = false
    }
  }

  function logout() {
    // 清除狀態
    user.value = null
    token.value = null
    error.value = null

    // 清除 localStorage
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
  }

  function initAuth() {
    // 從 localStorage 恢復登入狀態
    const savedToken = localStorage.getItem('auth_token')
    const savedUser = localStorage.getItem('user')

    if (savedToken && savedUser) {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser)
      } catch {
        // 如果解析失敗，清除無效資料
        logout()
      }
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    // State
    user,
    token,
    isLoading,
    error,
    // Getters
    isAuthenticated,
    currentUser,
    // Actions
    login,
    logout,
    initAuth,
    clearError,
  }
})
