<script setup lang="ts">
// 登入頁面 - Phase 1.7 實作
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-100">
    <div class="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-lg">
      <div class="text-center">
        <h2 class="text-3xl font-bold text-gray-900">登入系統</h2>
        <p class="mt-2 text-sm text-gray-600">Telegram 群組廣播系統</p>
      </div>
      <div class="mt-8 space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">帳號</label>
          <input
            type="text"
            class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            placeholder="admin"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">密碼</label>
          <input
            type="password"
            class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
            placeholder="••••••••"
          />
        </div>
        <button
          class="w-full rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          登入
        </button>
        <p class="text-center text-xs text-gray-500">開發提示：帳號 admin / 密碼 admin123</p>
      </div>
    </div>
  </div>
</template>
