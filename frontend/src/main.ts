import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import pinia from './stores'
import { setupRouterGuards } from './router/guards'
import { startMockServiceWorker } from './services/mock/browser'
import { i18n } from './i18n'

// 啟動 Mock Service Worker (開發環境)
startMockServiceWorker().then(() => {
  // 設定路由守衛
  setupRouterGuards(router)

  // 建立 Vue 應用程式
  const app = createApp(App)

  app.use(pinia)
  app.use(router)
  app.use(i18n)

  app.mount('#app')
})
