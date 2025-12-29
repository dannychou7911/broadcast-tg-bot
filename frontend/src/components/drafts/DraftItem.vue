<script setup lang="ts">
import { computed } from 'vue'
import type { Draft } from '@/types/models'
import { DraftStatus } from '@/types/models'
import { formatDistanceToNow } from 'date-fns'
import { zhTW } from 'date-fns/locale'

const props = defineProps<{
  draft: Draft
}>()

const emit = defineEmits<{
  load: [draftId: string]
  delete: [draftId: string]
}>()

// 計算相對時間
const timeAgo = computed(() => {
  return formatDistanceToNow(new Date(props.draft.updatedAt), {
    addSuffix: true,
    locale: zhTW,
  })
})

// 狀態標籤
const statusLabel = computed(() => {
  return props.draft.status === DraftStatus.Sent ? '已發送' : '草稿'
})

const statusClass = computed(() => {
  return props.draft.status === DraftStatus.Sent
    ? 'bg-green-100 text-green-700'
    : 'bg-gray-100 text-gray-700'
})

// 訊息預覽（最多顯示 100 個字元）
const contentPreview = computed(() => {
  const content = props.draft.content
  return content.length > 100 ? content.substring(0, 100) + '...' : content
})

// 處理載入草稿
const handleLoad = () => {
  emit('load', props.draft.id)
}

// 處理刪除草稿
const handleDelete = () => {
  emit('delete', props.draft.id)
}
</script>

<template>
  <div
    class="group relative rounded-lg border border-gray-200 bg-white p-4 transition-all hover:border-indigo-300 hover:shadow-md"
    :data-testid="`draft-item-${draft.id}`"
  >
    <!-- 標題列 -->
    <div class="mb-2 flex items-start justify-between">
      <div class="flex-1 min-w-0">
        <h3 class="truncate text-lg font-semibold text-gray-900">
          {{ draft.title }}
        </h3>
        <div class="mt-1 flex items-center gap-2 text-xs text-gray-500">
          <span>{{ timeAgo }}</span>
          <span class="text-gray-300">•</span>
          <span>{{ draft.selectedGroupIds.length }} 個群組</span>
        </div>
      </div>

      <!-- 狀態標籤 -->
      <span
        class="ml-2 inline-flex rounded-full px-2 py-1 text-xs font-medium"
        :class="statusClass"
      >
        {{ statusLabel }}
      </span>
    </div>

    <!-- 內容預覽 -->
    <p class="mb-3 text-sm text-gray-600 line-clamp-2">
      {{ contentPreview }}
    </p>

    <!-- 操作按鈕 -->
    <div class="flex items-center gap-2">
      <button
        :data-testid="`load-draft-${draft.id}`"
        class="flex-1 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        @click="handleLoad"
      >
        {{ draft.status === DraftStatus.Sent ? '重新編輯' : '載入編輯' }}
      </button>
      <button
        :data-testid="`delete-draft-${draft.id}`"
        class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        @click="handleDelete"
      >
        刪除
      </button>
    </div>

    <!-- 解析模式標籤 -->
    <div class="mt-2 flex items-center gap-2">
      <span class="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
        {{ draft.parseMode === 'Markdown' ? 'MD' : draft.parseMode === 'HTML' ? 'HTML' : '純文字' }}
      </span>
      <span
        v-if="draft.attachments && draft.attachments.length > 0"
        class="inline-flex items-center rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700"
      >
        {{ draft.attachments.length }} 個附件
      </span>
    </div>
  </div>
</template>
