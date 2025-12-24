<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const handleLogout = async () => {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="bg-white shadow-sm">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <div class="flex items-center space-x-4">
        <h1 class="text-xl font-bold text-gray-900">Telegram 群組廣播系統</h1>
      </div>
      <div class="flex items-center space-x-4">
        <span class="text-sm text-gray-600">系統管理員</span>
        <button
          class="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          @click="handleLogout"
        >
          登出
        </button>
      </div>
    </div>
  </header>
</template>
