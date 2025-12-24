import type { Router } from 'vue-router'

export function setupRouterGuards(router: Router) {
  router.beforeEach((to, _from, next) => {
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
    const token = localStorage.getItem('auth_token')

    if (requiresAuth && !token) {
      // 需要認證但未登入，導向登入頁
      next({ name: 'login', query: { redirect: to.fullPath } })
    } else if (to.name === 'login' && token) {
      // 已登入但訪問登入頁，導向首頁
      next({ name: 'broadcast' })
    } else {
      next()
    }
  })
}
