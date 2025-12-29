<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useGroupsStore } from '@/stores/groups'
import { useDraftsStore } from '@/stores/drafts'
import MainLayout from '@/components/layout/MainLayout.vue'
import { UserRole } from '@/types/models'

const authStore = useAuthStore()
const groupsStore = useGroupsStore()
const draftsStore = useDraftsStore()

const isLoading = ref(true)

onMounted(async () => {
  try {
    await Promise.all([groupsStore.fetchGroups(), draftsStore.fetchDrafts()])
  } finally {
    isLoading.value = false
  }
})

// 統計數據
const stats = computed(() => ({
  totalGroups: groupsStore.groups.length,
  activeGroups: groupsStore.groups.filter((g) => g.isActive).length,
  totalDrafts: draftsStore.draftCount,
  sentDrafts: draftsStore.sentDrafts.length,
}))

// 檢查是否為管理員
const isAdmin = computed(() => authStore.currentUser?.role === UserRole.Admin)
</script>

<template>
  <MainLayout>
    <div class="space-y-6">
      <!-- 歡迎訊息 -->
      <div>
        <h2 class="text-2xl font-bold text-gray-900">
          歡迎回來，{{ authStore.currentUser?.displayName }}！
        </h2>
        <p class="mt-1 text-sm text-gray-500">這是您的儀表板概覽</p>
      </div>

      <!-- 載入中 -->
      <div v-if="isLoading" class="flex items-center justify-center py-12">
        <div class="text-center">
          <div
            class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent"
          ></div>
          <p class="mt-2 text-sm text-gray-500">載入中...</p>
        </div>
      </div>

      <!-- 統計卡片 -->
      <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <!-- 總群組數 -->
        <div class="overflow-hidden rounded-lg bg-white shadow">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg
                  class="h-6 w-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  ></path>
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="truncate text-sm font-medium text-gray-500">總群組數</dt>
                  <dd class="text-lg font-semibold text-gray-900">{{ stats.totalGroups }}</dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3">
            <div class="text-sm">
              <span class="font-medium text-indigo-600">{{ stats.activeGroups }}</span>
              <span class="text-gray-500"> 個活躍群組</span>
            </div>
          </div>
        </div>

        <!-- 草稿數 -->
        <div class="overflow-hidden rounded-lg bg-white shadow">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg
                  class="h-6 w-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  ></path>
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="truncate text-sm font-medium text-gray-500">草稿數</dt>
                  <dd class="text-lg font-semibold text-gray-900">{{ stats.totalDrafts }}</dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3">
            <div class="text-sm">
              <router-link to="/drafts" class="font-medium text-indigo-600 hover:text-indigo-500">
                查看草稿箱 →
              </router-link>
            </div>
          </div>
        </div>

        <!-- 已發送數 -->
        <div class="overflow-hidden rounded-lg bg-white shadow">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg
                  class="h-6 w-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="truncate text-sm font-medium text-gray-500">已發送</dt>
                  <dd class="text-lg font-semibold text-gray-900">{{ stats.sentDrafts }}</dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3">
            <div class="text-sm">
              <router-link to="/history" class="font-medium text-indigo-600 hover:text-indigo-500">
                查看歷史 →
              </router-link>
            </div>
          </div>
        </div>

        <!-- 使用者角色 -->
        <div class="overflow-hidden rounded-lg bg-white shadow">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg
                  class="h-6 w-6 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  ></path>
                </svg>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="truncate text-sm font-medium text-gray-500">使用者角色</dt>
                  <dd class="text-lg font-semibold text-gray-900">
                    {{
                      authStore.currentUser?.role === UserRole.Admin
                        ? '管理員'
                        : authStore.currentUser?.role === UserRole.User
                          ? '一般使用者'
                          : '唯讀'
                    }}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-5 py-3">
            <div class="text-sm">
              <span class="text-gray-500">@{{ authStore.currentUser?.username }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 快速操作 -->
      <div class="rounded-lg bg-white p-6 shadow">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">快速操作</h3>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <router-link
            to="/broadcast"
            class="flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 text-center hover:border-indigo-500 hover:bg-indigo-50 transition-colors"
          >
            <div>
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                ></path>
              </svg>
              <span class="mt-2 block text-sm font-medium text-gray-900">發送廣播</span>
            </div>
          </router-link>

          <router-link
            to="/groups"
            class="flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 text-center hover:border-indigo-500 hover:bg-indigo-50 transition-colors"
          >
            <div>
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                ></path>
              </svg>
              <span class="mt-2 block text-sm font-medium text-gray-900">管理群組</span>
            </div>
          </router-link>

          <router-link
            to="/drafts"
            class="flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 text-center hover:border-indigo-500 hover:bg-indigo-50 transition-colors"
          >
            <div>
              <svg
                class="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
              <span class="mt-2 block text-sm font-medium text-gray-900">查看草稿</span>
            </div>
          </router-link>
        </div>
      </div>

      <!-- 管理員功能 -->
      <div v-if="isAdmin" class="rounded-lg bg-indigo-50 p-6 shadow">
        <h3 class="text-lg font-semibold text-indigo-900 mb-4">管理員功能</h3>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <router-link
            to="/history"
            class="flex items-center rounded-lg bg-white p-4 shadow-sm hover:shadow transition-shadow"
          >
            <div class="flex-shrink-0">
              <svg
                class="h-8 w-8 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                ></path>
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-900">操作日誌</p>
              <p class="text-sm text-gray-500">查看系統操作記錄</p>
            </div>
          </router-link>

          <div
            class="flex items-center rounded-lg bg-white p-4 shadow-sm opacity-50 cursor-not-allowed"
          >
            <div class="flex-shrink-0">
              <svg
                class="h-8 w-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                ></path>
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-900">使用者管理</p>
              <p class="text-sm text-gray-500">管理系統使用者（開發中）</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>
