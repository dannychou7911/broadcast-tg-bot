<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useFormValidation } from '@/composables/useFormValidation'
import { loginSchema } from '@/schemas/validation'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const username = ref('admin')
const password = ref('admin123')

// 表單驗證
const { errors, setFieldValue, validate } = useFormValidation(loginSchema, {
  username: 'admin',
  password: 'admin123',
})

// 同步輸入到驗證表單
const updateUsername = (value: string) => {
  username.value = value
  setFieldValue('username', value)
}

const updatePassword = (value: string) => {
  password.value = value
  setFieldValue('password', value)
}

const handleLogin = async () => {
  authStore.clearError()

  // 驗證表單
  const { valid } = await validate()

  if (!valid) {
    return
  }

  const success = await authStore.login({
    username: username.value,
    password: password.value,
  })

  if (success) {
    // 登入成功，跳轉到原本要去的頁面或首頁
    const redirect = (route.query.redirect as string) || '/broadcast'
    router.push(redirect)
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-100">
    <div class="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-lg">
      <div class="text-center">
        <h2 class="text-3xl font-bold text-gray-900">登入系統</h2>
        <p class="mt-2 text-sm text-gray-600">Telegram 群組廣播系統</p>
      </div>

      <form class="mt-8 space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="block text-sm font-medium text-gray-700">帳號</label>
          <input
            :value="username"
            type="text"
            required
            class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            :class="{ 'border-red-500': errors.username }"
            placeholder="admin"
            @input="updateUsername(($event.target as HTMLInputElement).value)"
          />
          <p v-if="errors.username" class="mt-1 text-sm text-red-600">
            {{ errors.username }}
          </p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">密碼</label>
          <input
            :value="password"
            type="password"
            required
            class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            :class="{ 'border-red-500': errors.password }"
            placeholder="••••••••"
            @input="updatePassword(($event.target as HTMLInputElement).value)"
          />
          <p v-if="errors.password" class="mt-1 text-sm text-red-600">
            {{ errors.password }}
          </p>
        </div>

        <!-- 錯誤訊息 -->
        <div v-if="authStore.error" class="rounded-md bg-red-50 p-3">
          <p class="text-sm text-red-800">{{ authStore.error }}</p>
        </div>

        <button
          type="submit"
          :disabled="authStore.isLoading"
          class="w-full rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span v-if="authStore.isLoading">登入中...</span>
          <span v-else>登入</span>
        </button>

        <p class="text-center text-xs text-gray-500">開發提示：帳號 admin / 密碼 admin123</p>
      </form>
    </div>
  </div>
</template>
