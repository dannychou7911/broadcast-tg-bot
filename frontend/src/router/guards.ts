import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { UserRole } from '@/types/models'

export function setupRouterGuards(router: Router) {
  router.beforeEach((to, _from, next) => {
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
    const requiredRole = to.meta.role as UserRole | undefined
    const token = localStorage.getItem('auth_token')

    if (requiresAuth && !token) {
      // 需要認證但未登入，導向登入頁
      next({ name: 'login', query: { redirect: to.fullPath } })
      return
    }

    if (to.name === 'login' && token) {
      // 已登入但訪問登入頁，導向首頁
      next({ name: 'broadcast' })
      return
    }

    // 檢查角色權限
    if (requiredRole && token) {
      const authStore = useAuthStore()
      const userRole = authStore.currentUser?.role

      if (!userRole) {
        // 無法取得使用者角色，導向登入頁
        next({ name: 'login', query: { redirect: to.fullPath } })
        return
      }

      // 角色優先級：admin > user > readonly
      const roleHierarchy: Record<UserRole, number> = {
        [UserRole.Admin]: 3,
        [UserRole.User]: 2,
        [UserRole.ReadOnly]: 1,
      }

      const userLevel = roleHierarchy[userRole]
      const requiredLevel = roleHierarchy[requiredRole]

      if (userLevel < requiredLevel) {
        // 權限不足，導向首頁或錯誤頁面
        next({ name: 'broadcast' })
        return
      }
    }

    next()
  })
}
