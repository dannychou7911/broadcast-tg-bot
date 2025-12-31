<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue'
import { useRouter } from 'vue-router'
import { logger } from '@/utils/logger'

const isDev = import.meta.env.DEV
const hasError = ref(false)
const errorMessage = ref('')
const errorStack = ref('')
const router = useRouter()

onErrorCaptured((err: Error) => {
  hasError.value = true
  errorMessage.value = err.message
  errorStack.value = err.stack || ''

  // 記錄錯誤
  logger.error('[ErrorBoundary] 捕獲錯誤', {
    message: err.message,
    stack: err.stack,
  })

  // 防止錯誤繼續傳播
  return false
})

const retry = () => {
  hasError.value = false
  errorMessage.value = ''
  errorStack.value = ''
}

const goHome = () => {
  hasError.value = false
  router.push('/')
}
</script>

<template>
  <div v-if="hasError" class="flex min-h-screen items-center justify-center bg-gray-50 px-4">
    <div class="w-full max-w-md">
      <div class="rounded-lg bg-white p-8 shadow-lg">
        <!-- 錯誤圖標 -->
        <div class="mb-6 flex justify-center">
          <svg class="h-16 w-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <!-- 錯誤標題 -->
        <h2 class="mb-2 text-center text-2xl font-bold text-gray-900">發生錯誤</h2>
        <p class="mb-6 text-center text-gray-600">很抱歉，應用程式遇到了一些問題</p>

        <!-- 錯誤訊息 -->
        <div class="mb-6 rounded-md bg-red-50 p-4">
          <p class="text-sm font-medium text-red-800">{{ errorMessage }}</p>
        </div>

        <!-- 錯誤堆疊（開發環境） -->
        <details v-if="isDev && errorStack" class="mb-6">
          <summary class="cursor-pointer text-sm font-medium text-gray-700">
            查看詳細錯誤資訊
          </summary>
          <pre
            class="mt-2 max-h-48 overflow-auto rounded-md bg-gray-100 p-3 text-xs text-gray-800"
            >{{ errorStack }}</pre
          >
        </details>

        <!-- 操作按鈕 -->
        <div class="flex gap-3">
          <button
            class="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            @click="retry"
          >
            重試
          </button>
          <button
            class="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            @click="goHome"
          >
            返回首頁
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- 正常內容 -->
  <slot v-else />
</template>
