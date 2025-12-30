<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { UserRole, type User } from '@/types/models'

const users = ref<User[]>([])

// Mock users for now
onMounted(() => {
  users.value = [
    {
      id: 'user-1',
      username: 'admin',
      displayName: '系統管理員',
      role: UserRole.Admin,
      allowedCategoryIds: null,
      createdAt: new Date(),
      lastLoginAt: new Date(),
    },
    {
      id: 'user-2',
      username: 'user1',
      displayName: '一般使用者',
      role: UserRole.User,
      allowedCategoryIds: ['category-1'],
      createdAt: new Date(),
      lastLoginAt: new Date(),
    },
  ]
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h3 class="text-xl font-bold text-gray-900">使用者管理</h3>
      <button
        class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        新增使用者
      </button>
    </div>

    <div data-testid="user-list" class="space-y-4">
      <div
        v-for="user in users"
        :key="user.id"
        class="flex items-center justify-between rounded-lg border border-gray-200 p-4"
      >
        <div class="flex-1">
          <h4 class="font-medium text-gray-900">{{ user.displayName }}</h4>
          <p class="text-sm text-gray-500">@{{ user.username }}</p>
          <div class="mt-2 flex items-center gap-4 text-sm text-gray-500">
            <span :data-testid="`user-role-${user.id}`">
              {{
                user.role === UserRole.Admin
                  ? '管理員'
                  : user.role === UserRole.User
                    ? '一般使用者'
                    : '唯讀'
              }}
            </span>
            <span>建立時間: {{ user.createdAt.toLocaleDateString() }}</span>
            <span v-if="user.lastLoginAt">
              最後登入: {{ user.lastLoginAt.toLocaleDateString() }}
            </span>
          </div>
        </div>

        <div class="flex gap-2">
          <button
            class="rounded px-3 py-1 text-sm text-indigo-600 hover:bg-indigo-50"
            title="編輯使用者"
          >
            編輯
          </button>
          <button class="rounded px-3 py-1 text-sm text-red-600 hover:bg-red-50" title="刪除使用者">
            刪除
          </button>
        </div>
      </div>

      <div v-if="users.length === 0" class="py-8 text-center text-gray-500">尚無使用者</div>
    </div>
  </div>
</template>
