import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types/models'

/**
 * 認證與授權 Composable
 *
 * 提供使用者認證狀態和權限檢查，簡化認證邏輯
 *
 * @example
 * ```ts
 * const { user, isAuthenticated, hasAdminRole, login, logout } = useAuth()
 *
 * // 登入
 * await login('user@example.com', 'password')
 *
 * // 檢查權限
 * if (hasAdminRole.value) {
 *   // 顯示管理功能
 * }
 * ```
 */
export function useAuth() {
  const store = useAuthStore()

  // 使用 storeToRefs 確保響應式
  const { user, token, isLoading, error } = storeToRefs(store)

  // 計算屬性
  const isAuthenticated = computed(() => store.isAuthenticated)
  const userRole = computed(() => user.value?.role)
  const hasAdminRole = computed(() => user.value?.role === 'admin')
  const hasReadOnlyRole = computed(() => user.value?.role === 'readonly')

  // 方法
  const login = async (username: string, password: string) => {
    return await store.login({ username, password })
  }

  const logout = () => {
    store.logout()
  }

  const fetchCurrentUser = async () => {
    return store.currentUser
  }

  const hasRole = (role: UserRole) => {
    return user.value?.role === role
  }

  const hasAnyRole = (roles: UserRole[]) => {
    return user.value ? roles.includes(user.value.role) : false
  }

  const canAccessRoute = (requiredRoles: UserRole[]) => {
    if (!isAuthenticated.value) return false
    if (requiredRoles.length === 0) return true
    return hasAnyRole(requiredRoles)
  }

  return {
    // 狀態
    user,
    token,
    isLoading,
    error,

    // 計算屬性
    isAuthenticated,
    userRole,
    hasAdminRole,
    hasReadOnlyRole,

    // 方法
    login,
    logout,
    fetchCurrentUser,
    hasRole,
    hasAnyRole,
    canAccessRoute,
  }
}
