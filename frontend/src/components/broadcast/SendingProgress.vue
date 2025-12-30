<script setup lang="ts">
import { computed } from 'vue'
import type { GroupSendResult } from '@/types/models'
import { SendStatus } from '@/types/models'

const props = defineProps<{
  results: GroupSendResult[]
  isActive: boolean
}>()

const emit = defineEmits<{
  retry: [groupIds: string[]]
  close: []
}>()

// 統計資料
const stats = computed(() => {
  const total = props.results.length
  const pending = props.results.filter((r) => r.status === SendStatus.Pending).length
  const sending = props.results.filter((r) => r.status === SendStatus.Sending).length
  const success = props.results.filter((r) => r.status === SendStatus.Success).length
  const failed = props.results.filter((r) => r.status === SendStatus.Failed).length

  return {
    total,
    pending,
    sending,
    success,
    failed,
    completed: success + failed,
    progress: total > 0 ? Math.round(((success + failed) / total) * 100) : 0,
  }
})

// 失敗的群組列表
const failedGroups = computed(() => props.results.filter((r) => r.status === SendStatus.Failed))

// 可重試的群組 IDs
const retryableGroupIds = computed(() => failedGroups.value.map((r) => r.groupId))

// 處理重試
const handleRetry = () => {
  if (retryableGroupIds.value.length > 0) {
    emit('retry', retryableGroupIds.value)
  }
}

// 狀態圖示
const getStatusIcon = (status: SendStatus) => {
  switch (status) {
    case SendStatus.Success:
      return '✓'
    case SendStatus.Failed:
      return '✗'
    case SendStatus.Sending:
      return '⟳'
    case SendStatus.Pending:
    default:
      return '○'
  }
}

// 狀態文字
const getStatusText = (status: SendStatus) => {
  switch (status) {
    case SendStatus.Success:
      return '成功'
    case SendStatus.Failed:
      return '失敗'
    case SendStatus.Sending:
      return '發送中'
    case SendStatus.Pending:
    default:
      return '等待中'
  }
}

// 狀態顏色類別
const getStatusClass = (status: SendStatus) => {
  switch (status) {
    case SendStatus.Success:
      return 'bg-green-100 text-green-800'
    case SendStatus.Failed:
      return 'bg-red-100 text-red-800'
    case SendStatus.Sending:
      return 'bg-blue-100 text-blue-800'
    case SendStatus.Pending:
    default:
      return 'bg-gray-100 text-gray-600'
  }
}
</script>

<template>
  <div class="rounded-lg bg-white shadow-sm ring-1 ring-gray-200">
    <!-- 標題列 -->
    <div class="border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-900">發送進度</h3>
        <div class="flex items-center gap-3">
          <div v-if="props.isActive" class="flex items-center gap-2 text-sm">
            <div class="h-2 w-2 animate-pulse rounded-full bg-blue-600" aria-label="發送中" />
            <span class="font-medium text-blue-700">發送中...</span>
          </div>
          <!-- 關閉按鈕（僅在發送完成時顯示） -->
          <button
            v-if="!props.isActive && stats.completed === stats.total"
            title="關閉發送進度"
            class="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            @click="emit('close')"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- 進度條 -->
    <div class="border-b border-gray-200 px-6 py-4">
      <div class="mb-2 flex items-center justify-between text-sm">
        <span class="text-gray-600">整體進度</span>
        <span class="font-semibold text-gray-900">{{ stats.progress }}%</span>
      </div>
      <div class="h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          class="h-full rounded-full bg-indigo-600 transition-all duration-300"
          :style="{ width: `${stats.progress}%` }"
          role="progressbar"
          :aria-valuenow="stats.progress"
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>
      <div class="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
        <div>
          <div class="font-semibold text-gray-900">{{ stats.total }}</div>
          <div class="text-gray-500">總計</div>
        </div>
        <div>
          <div class="font-semibold text-green-700">{{ stats.success }}</div>
          <div class="text-gray-500">成功</div>
        </div>
        <div>
          <div class="font-semibold text-red-700">{{ stats.failed }}</div>
          <div class="text-gray-500">失敗</div>
        </div>
        <div>
          <div class="font-semibold text-gray-700">{{ stats.pending + stats.sending }}</div>
          <div class="text-gray-500">進行中</div>
        </div>
      </div>
    </div>

    <!-- 群組列表 -->
    <div class="max-h-96 overflow-y-auto px-6 py-4">
      <div class="space-y-2">
        <div
          v-for="result in props.results"
          :key="result.groupId"
          class="flex items-center justify-between rounded-md border border-gray-200 px-4 py-3 transition-colors hover:bg-gray-50"
        >
          <div class="flex items-center gap-3">
            <div
              class="flex h-8 w-8 items-center justify-center rounded-full text-lg"
              :class="getStatusClass(result.status)"
            >
              <span :class="{ 'animate-spin': result.status === SendStatus.Sending }">
                {{ getStatusIcon(result.status) }}
              </span>
            </div>
            <div>
              <div class="font-medium text-gray-900">{{ result.groupName }}</div>
              <div v-if="result.errorMessage" class="mt-0.5 text-xs text-red-600">
                {{ result.errorMessage }}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span
              class="rounded-full px-2.5 py-1 text-xs font-medium"
              :class="getStatusClass(result.status)"
            >
              {{ getStatusText(result.status) }}
            </span>
          </div>
        </div>
      </div>

      <!-- 無結果提示 -->
      <div v-if="props.results.length === 0" class="py-8 text-center text-sm text-gray-500">
        尚無發送記錄
      </div>
    </div>

    <!-- 底部操作列 -->
    <div
      v-if="failedGroups.length > 0 && !props.isActive"
      class="border-t border-gray-200 px-6 py-4"
    >
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-600">
          <span class="font-semibold text-red-700">{{ failedGroups.length }}</span>
          個群組發送失敗
        </div>
        <button
          class="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          @click="handleRetry"
        >
          <span class="flex items-center gap-2">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            重試失敗的群組
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
