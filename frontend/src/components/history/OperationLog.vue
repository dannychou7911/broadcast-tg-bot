<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import SearchBar from '@/components/ui/SearchBar.vue'

interface OperationLogEntry {
  id: string
  action: string
  userId: string
  userName: string
  timestamp: Date
  details: string
}

const logs = ref<OperationLogEntry[]>([])
const filterAction = ref('')
const filterUser = ref('')
const searchQuery = ref('')

onMounted(() => {
  // Mock data
  logs.value = [
    {
      id: 'log-1',
      action: '發送廣播',
      userId: 'user-1',
      userName: '系統管理員',
      timestamp: new Date(),
      details: '發送訊息至 5 個群組',
    },
    {
      id: 'log-2',
      action: '建立分類',
      userId: 'user-2',
      userName: '一般使用者',
      timestamp: new Date(Date.now() - 3600000),
      details: '建立「技術討論」分類',
    },
  ]
})

// 篩選日誌
const filteredLogs = computed(() => {
  return logs.value.filter((log) => {
    const matchesAction = !filterAction.value || log.action.includes(filterAction.value)
    const matchesUser = !filterUser.value || log.userId === filterUser.value
    const matchesSearch =
      !searchQuery.value ||
      log.action.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.value.toLowerCase())

    return matchesAction && matchesUser && matchesSearch
  })
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h3 class="text-xl font-bold text-gray-900">操作日誌</h3>
    </div>

    <!-- 搜尋框 -->
    <SearchBar v-model="searchQuery" placeholder="搜尋操作、使用者或詳情..." />

    <!-- 篩選器 -->
    <div class="flex gap-4">
      <div class="flex-1">
        <label class="block text-sm font-medium text-gray-700">操作類型</label>
        <select
          v-model="filterAction"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
        >
          <option value="">全部</option>
          <option value="broadcast">發送廣播</option>
          <option value="category">分類管理</option>
        </select>
      </div>

      <div class="flex-1">
        <label class="block text-sm font-medium text-gray-700">操作者</label>
        <select v-model="filterUser" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
          <option value="">全部使用者</option>
        </select>
      </div>

      <div class="flex-1">
        <label class="block text-sm font-medium text-gray-700">日期範圍</label>
        <input type="date" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
      </div>
    </div>

    <!-- 日誌列表 -->
    <div data-testid="operation-log-list" class="space-y-2">
      <div v-for="log in filteredLogs" :key="log.id" class="rounded-lg border border-gray-200 p-4">
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-3">
              <span class="font-medium text-gray-900">{{ log.action }}</span>
              <span class="text-sm text-gray-500">{{ log.userName }}</span>
            </div>
            <p class="mt-1 text-sm text-gray-600">{{ log.details }}</p>
          </div>
          <div class="text-sm text-gray-500">
            {{ log.timestamp.toLocaleString() }}
          </div>
        </div>
      </div>

      <div v-if="filteredLogs.length === 0" class="py-8 text-center text-gray-500">無操作記錄</div>
    </div>

    <!-- 分頁 -->
    <div class="flex justify-between items-center">
      <span class="text-sm text-gray-700">第 1 頁，共 1 頁</span>
      <div class="flex gap-2">
        <button
          class="rounded px-3 py-1 text-sm border border-gray-300 disabled:opacity-50"
          disabled
        >
          上一頁
        </button>
        <button
          class="rounded px-3 py-1 text-sm border border-gray-300 disabled:opacity-50"
          disabled
        >
          下一頁
        </button>
      </div>
    </div>
  </div>
</template>
