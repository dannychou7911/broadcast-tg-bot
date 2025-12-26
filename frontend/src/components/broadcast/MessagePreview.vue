<script setup lang="ts">
import { computed } from 'vue'
import { parseMarkdown, validateMarkdown } from '@/utils/markdown'

interface Props {
  message: string
  parseMode?: 'Plain' | 'Markdown' | 'HTML'
}

const props = withDefaults(defineProps<Props>(), {
  parseMode: 'Plain',
})

const renderedContent = computed(() => {
  if (!props.message) {
    return '<p class="text-gray-400 italic">預覽區域</p>'
  }

  switch (props.parseMode) {
    case 'Markdown':
      return parseMarkdown(props.message)
    case 'HTML':
      // HTML 模式：保留 HTML 標籤但進行基本轉義以防 XSS
      return props.message.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    default:
      // Plain 模式：純文字，換行符轉換為 <br>
      return props.message.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
  }
})

// 語法驗證（僅在 Markdown 模式下）
const validationErrors = computed(() => {
  if (props.parseMode === 'Markdown' && props.message) {
    return validateMarkdown(props.message)
  }
  return []
})

const hasErrors = computed(() => validationErrors.value.length > 0)
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <div class="message-preview">
    <div class="mb-2 flex items-center justify-between border-b border-gray-200 pb-2">
      <h3 class="text-sm font-semibold text-gray-700">訊息預覽</h3>
      <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
        {{ parseMode }}
      </span>
    </div>

    <div
      class="preview-content prose prose-sm max-w-none rounded-lg border border-gray-200 bg-gray-50 p-4"
      v-html="renderedContent"
    />

    <!-- 語法錯誤警告 -->
    <div v-if="validationErrors.length > 0" class="mt-3 rounded-lg bg-amber-50 p-3">
      <p class="mb-1 text-xs font-semibold text-amber-900">⚠️ 語法警告：</p>
      <ul class="list-inside list-disc space-y-1 text-xs text-amber-800">
        <li v-for="(error, index) in validationErrors" :key="index">{{ error }}</li>
      </ul>
    </div>

    <p class="mt-2 text-xs text-gray-500">
      <template v-if="parseMode === 'Markdown'">
        支援 **粗體**、*斜體*、`程式碼`、[連結](url)、```程式碼區塊``` 等格式
      </template>
      <template v-else-if="parseMode === 'HTML'">
        支援 HTML 標籤格式（顯示時會轉義以確保安全）
      </template>
      <template v-else> 純文字模式，不支援格式化 </template>
    </p>
  </div>
</template>

<style scoped>
.preview-content {
  min-height: 120px;
  max-height: 400px;
  overflow-y: auto;
  line-height: 1.6;
  font-size: 14px;
}

/* Telegram 風格的樣式 */
.preview-content :deep(p) {
  margin: 0 0 0.5em 0;
}

.preview-content :deep(p:last-child) {
  margin-bottom: 0;
}

.preview-content :deep(strong) {
  font-weight: 700;
  color: #1f2937;
}

.preview-content :deep(em) {
  font-style: italic;
  color: #4b5563;
}

.preview-content :deep(code) {
  background-color: #f3f4f6;
  padding: 0.125em 0.375em;
  border-radius: 0.25em;
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 0.9em;
  color: #dc2626;
}

.preview-content :deep(pre) {
  background-color: #1f2937;
  color: #f9fafb;
  padding: 1em;
  border-radius: 0.375em;
  overflow-x: auto;
  margin: 0.5em 0;
}

.preview-content :deep(pre code) {
  background-color: transparent;
  color: inherit;
  padding: 0;
}

.preview-content :deep(a) {
  color: #3b82f6;
  text-decoration: underline;
}

.preview-content :deep(a:hover) {
  color: #2563eb;
}

.preview-content :deep(blockquote) {
  border-left: 3px solid #d1d5db;
  padding-left: 1em;
  margin: 0.5em 0;
  color: #6b7280;
}

.preview-content :deep(h1),
.preview-content :deep(h2),
.preview-content :deep(h3) {
  font-weight: 700;
  margin: 0.75em 0 0.5em 0;
  line-height: 1.3;
}

.preview-content :deep(h1) {
  font-size: 1.5em;
}

.preview-content :deep(h2) {
  font-size: 1.3em;
}

.preview-content :deep(h3) {
  font-size: 1.1em;
}

.preview-content :deep(ul),
.preview-content :deep(ol) {
  margin: 0.5em 0;
  padding-left: 2em;
}

.preview-content :deep(li) {
  margin: 0.25em 0;
}
</style>
