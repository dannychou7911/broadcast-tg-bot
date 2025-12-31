import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuth } from '../useAuth'
import { useAuthStore } from '@/stores/auth'
import { UserRole } from '@/types/models'

vi.mock('@/services/api')

describe('useAuth', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('應該正確初始化狀態', () => {
    const { user, token, isLoading, error, isAuthenticated } = useAuth()

    expect(user.value).toBeNull()
    expect(token.value).toBeNull()
    expect(isLoading.value).toBe(false)
    expect(error.value).toBeNull()
    expect(isAuthenticated.value).toBe(false)
  })

  it('isAuthenticated 應該根據 token 計算', () => {
    const { isAuthenticated } = useAuth()
    const store = useAuthStore()

    expect(isAuthenticated.value).toBe(false)

    store.$patch({ token: 'test-token' })
    expect(isAuthenticated.value).toBe(true)
  })

  it('userRole 應該返回使用者角色', () => {
    const { userRole } = useAuth()
    const store = useAuthStore()

    expect(userRole.value).toBeUndefined()

    store.$patch({
      user: {
        id: 'user-1',
        username: 'testuser',
        displayName: 'Test User',
        role: UserRole.Admin,
        allowedCategoryIds: null,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    })

    expect(userRole.value).toBe(UserRole.Admin)
  })

  it('hasAdminRole 應該正確判斷管理員權限', () => {
    const { hasAdminRole } = useAuth()
    const store = useAuthStore()

    expect(hasAdminRole.value).toBe(false)

    // 設定為管理員
    store.$patch({
      user: {
        id: 'user-1',
        username: 'admin',
        displayName: 'Admin User',
        role: UserRole.Admin,
        allowedCategoryIds: null,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    })

    expect(hasAdminRole.value).toBe(true)

    // 設定為普通使用者
    store.$patch({
      user: {
        id: 'user-2',
        username: 'user',
        displayName: 'Normal User',
        role: UserRole.User,
        allowedCategoryIds: ['cat-1'],
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    })

    expect(hasAdminRole.value).toBe(false)
  })

  it('hasRole 應該檢查特定角色', () => {
    const { hasRole } = useAuth()
    const store = useAuthStore()

    store.$patch({
      user: {
        id: 'user-1',
        username: 'user',
        displayName: 'User',
        role: UserRole.User,
        allowedCategoryIds: null,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    })

    expect(hasRole(UserRole.User)).toBe(true)
    expect(hasRole(UserRole.Admin)).toBe(false)
  })

  it('hasAnyRole 應該檢查多個角色中的任意一個', () => {
    const { hasAnyRole } = useAuth()
    const store = useAuthStore()

    store.$patch({
      user: {
        id: 'user-1',
        username: 'user',
        displayName: 'User',
        role: UserRole.User,
        allowedCategoryIds: null,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    })

    expect(hasAnyRole([UserRole.User, UserRole.Admin])).toBe(true)
    expect(hasAnyRole([UserRole.Admin, UserRole.ReadOnly])).toBe(false)
  })

  it('canAccessRoute 應該檢查路由訪問權限', () => {
    const { canAccessRoute } = useAuth()
    const store = useAuthStore()

    // 未登入
    expect(canAccessRoute([UserRole.User])).toBe(false)

    // 已登入
    store.$patch({
      token: 'test-token',
      user: {
        id: 'user-1',
        username: 'user',
        displayName: 'User',
        role: UserRole.User,
        allowedCategoryIds: null,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    })

    // 沒有角色限制
    expect(canAccessRoute([])).toBe(true)

    // 有正確的角色
    expect(canAccessRoute([UserRole.User])).toBe(true)

    // 沒有正確的角色
    expect(canAccessRoute([UserRole.Admin])).toBe(false)
  })

  it('logout 應該清除使用者狀態', () => {
    const { user, token, logout } = useAuth()
    const store = useAuthStore()

    // 設定登入狀態
    store.$patch({
      token: 'test-token',
      user: {
        id: 'user-1',
        username: 'user',
        displayName: 'User',
        role: UserRole.User,
        allowedCategoryIds: null,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      },
    })

    logout()

    expect(user.value).toBeNull()
    expect(token.value).toBeNull()
  })
})
