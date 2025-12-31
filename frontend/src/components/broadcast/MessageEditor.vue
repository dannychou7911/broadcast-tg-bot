<script setup lang="ts">
/* eslint-disable no-undef */
import { computed, ref } from 'vue'
import { useBroadcastStore } from '@/stores/broadcast'
import { MessageParseMode } from '@/types/models'
import { markdownFormatters } from '@/utils/markdown'
import MessagePreview from './MessagePreview.vue'
import AttachmentUploader from './AttachmentUploader.vue'
import type { Attachment } from '@/types/models'

const props = defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  send: []
  clear: []
}>()

const broadcastStore = useBroadcastStore()
const textareaRef = ref<HTMLTextAreaElement | null>(null)

// Markdown 工具列按鈕
const markdownTools = [
  { name: 'bold', label: '粗體', icon: 'B', shortcut: '⌘B' },
  { name: 'italic', label: '斜體', icon: 'I', shortcut: '⌘I' },
  { name: 'code', label: '程式碼', icon: '</>', shortcut: '⌘E' },
  { name: 'codeBlock', label: '程式碼區塊', icon: '{ }', shortcut: '⌘⇧E' },
  { name: 'link', label: '連結', icon: '🔗', shortcut: '⌘K' },
  { name: 'quote', label: '引用', icon: '❝', shortcut: '⌘⇧.' },
  { name: 'strikethrough', label: '刪除線', icon: 'S̶', shortcut: '⌘⇧X' },
] as const

// 套用 Markdown 格式
const applyMarkdown = (
  toolName: 'bold' | 'italic' | 'code' | 'codeBlock' | 'link' | 'quote' | 'strikethrough'
) => {
  if (!textareaRef.value) return

  const textarea = textareaRef.value
  const start = textarea.selectionStart
  const end = textarea.selectionEnd

  const formatter = markdownFormatters[toolName]
  const result = formatter(broadcastStore.message, start, end)

  // 更新訊息內容
  broadcastStore.setMessage(result.text)

  // 恢復游標位置
  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(result.selectionStart, result.selectionEnd)
  }, 0)
}

// 格式按鈕配置
const formatButtons = [
  { mode: MessageParseMode.Markdown, label: 'Markdown', icon: 'M' },
  { mode: MessageParseMode.HTML, label: 'HTML', icon: '<>' },
  { mode: MessageParseMode.Plain, label: '純文字', icon: 'T' },
]

// 計算字數
const charCount = computed(() => broadcastStore.message.length)
const maxChars = 4096 // Telegram 訊息長度限制

// 字數警告
const charWarning = computed(() => {
  if (charCount.value > maxChars) return 'error'
  if (charCount.value > maxChars * 0.9) return 'warning'
  return 'normal'
})

// 轉換 parseMode 為首字母大寫格式
const parseMode = computed(() => {
  const mode = broadcastStore.parseMode
  return (mode.charAt(0).toUpperCase() + mode.slice(1)) as 'Plain' | 'Markdown' | 'HTML'
})

// 處理附件更新
const handleAttachmentsUpdate = (newAttachments: unknown[]) => {
  // 清除現有附件
  while (broadcastStore.attachments.length > 0) {
    broadcastStore.removeAttachment(0)
  }

  // 添加新附件
  newAttachments.forEach((att) => {
    broadcastStore.addAttachment(att as Attachment)
  })
}

// 處理附件上傳錯誤
const handleAttachmentError = (error: string) => {
  console.error('附件上傳錯誤:', error)
}
</script>

<template>
  <div class="flex h-full flex-col rounded-lg bg-white shadow-sm ring-1 ring-gray-200">
    <!-- 標題欄 -->
    <div class="border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-gray-900">訊息內容</h2>
        <div class="flex items-center gap-2">
          <span
            id="char-count"
            class="text-xs font-medium"
            :class="{
              'text-gray-500': charWarning === 'normal',
              'text-amber-600': charWarning === 'warning',
              'text-red-600': charWarning === 'error',
            }"
            aria-label="字數統計"
            aria-live="polite"
          >
            {{ charCount }}/{{ maxChars }}
          </span>
        </div>
      </div>
    </div>

    <!-- 格式工具列 -->
    <div class="border-b border-gray-200 px-6 py-3">
      <fieldset>
        <legend class="text-xs font-medium text-gray-700">訊息格式：</legend>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="flex gap-1" role="group" aria-label="訊息格式選擇">
              <button
                v-for="btn in formatButtons"
                :key="btn.mode"
                class="rounded-md px-3 py-1.5 text-xs font-medium transition-all"
                :class="[
                  broadcastStore.parseMode === btn.mode
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
                ]"
                :aria-pressed="broadcastStore.parseMode === btn.mode"
                :aria-label="`訊息格式 ${btn.label}`"
                :disabled="props.disabled"
                @click="broadcastStore.setParseMode(btn.mode)"
              >
                <span class="mr-1">{{ btn.icon }}</span>
                {{ btn.label }}
              </button>
            </div>
          </div>

          <!-- 格式說明 -->
          <div
            v-if="broadcastStore.parseMode !== MessageParseMode.Plain"
            class="text-xs text-gray-500"
          >
            <a
              :href="
                broadcastStore.parseMode === MessageParseMode.Markdown
                  ? 'https://core.telegram.org/bots/api#markdownv2-style'
                  : 'https://core.telegram.org/bots/api#html-style'
              "
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-indigo-600 hover:underline"
              aria-label="在新分頁打開格式說明"
            >
              查看格式說明 ↗
            </a>
          </div>
        </div>
      </fieldset>
    </div>

    <!-- Markdown 工具列 (僅在 Markdown 模式下顯示) -->
    <div
      v-if="broadcastStore.parseMode === MessageParseMode.Markdown"
      class="border-b border-gray-200 bg-gray-50 px-6 py-3"
    >
      <div class="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Markdown 格式工具">
        <span class="text-xs font-medium text-gray-700">格式工具：</span>
        <div class="flex flex-wrap gap-1">
          <button
            v-for="tool in markdownTools"
            :key="tool.name"
            :title="`${tool.label} (${tool.shortcut})`"
            :aria-label="`${tool.label} ${tool.shortcut}`"
            class="flex items-center gap-1 rounded-md bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 ring-1 ring-gray-300 transition-all hover:bg-gray-100 hover:ring-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="props.disabled"
            @click="applyMarkdown(tool.name)"
          >
            <span class="font-semibold">{{ tool.icon }}</span>
            <span class="hidden sm:inline">{{ tool.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 訊息編輯區 -->
    <div class="flex-1 overflow-y-auto px-6 py-4">
      <textarea
        ref="textareaRef"
        v-model="broadcastStore.message"
        rows="12"
        placeholder="輸入訊息內容..."
        aria-label="訊息內容"
        aria-describedby="char-count"
        :aria-invalid="charWarning === 'error'"
        :disabled="props.disabled"
        class="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm placeholder-gray-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500"
        :class="{
          'border-red-300 focus:border-red-500 focus:ring-red-500/20': charWarning === 'error',
          'border-amber-300 focus:border-amber-500 focus:ring-amber-500/20':
            charWarning === 'warning',
        }"
      />

      <!-- 格式提示 -->
      <div v-if="broadcastStore.parseMode !== MessageParseMode.Plain" class="mt-3">
        <div class="rounded-lg bg-blue-50 p-3" role="complementary" aria-label="快速提示">
          <p class="mb-2 text-xs font-medium text-blue-900">快速提示：</p>
          <div class="space-y-1 text-xs text-blue-700">
            <div v-if="broadcastStore.parseMode === MessageParseMode.Markdown">
              <code class="rounded bg-blue-100 px-1">**粗體**</code>
              <code class="ml-2 rounded bg-blue-100 px-1">_斜體_</code>
              <code class="ml-2 rounded bg-blue-100 px-1">`程式碼`</code>
            </div>
            <div v-else>
              <code class="rounded bg-blue-100 px-1">&lt;b&gt;粗體&lt;/b&gt;</code>
              <code class="ml-2 rounded bg-blue-100 px-1">&lt;i&gt;斜體&lt;/i&gt;</code>
              <code class="ml-2 rounded bg-blue-100 px-1">&lt;code&gt;程式碼&lt;/code&gt;</code>
            </div>
          </div>
        </div>
      </div>

      <!-- 字數超出警告 -->
      <div v-if="charWarning === 'error'" class="mt-3 rounded-lg bg-red-50 p-3" role="alert">
        <p class="text-xs text-red-800">
          ⚠️ 訊息長度超過 Telegram 限制 ({{ maxChars }} 字元)，請縮短內容
        </p>
      </div>

      <!-- 附件上傳 -->
      <div class="mt-4">
        <AttachmentUploader
          :max-size="45 * 1024 * 1024"
          :max-files="10"
          @update:attachments="handleAttachmentsUpdate"
          @error="handleAttachmentError"
        />
      </div>
    </div>

    <!-- 訊息預覽 (僅在有內容時顯示) -->
    <div v-if="broadcastStore.message" class="border-t border-gray-200 px-6 py-4">
      <MessagePreview :message="broadcastStore.message" :parse-mode="parseMode" />
    </div>

    <!-- 底部操作列 -->
    <div class="border-t border-gray-200 px-6 py-4">
      <div class="flex gap-3">
        <button
          data-testid="send-button"
          :disabled="!broadcastStore.canSend || props.disabled"
          class="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          @click="emit('send')"
        >
          <span v-if="broadcastStore.isSending" class="flex items-center justify-center gap-2">
            <div
              class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
            />
            發送中...
          </span>
          <span v-else class="flex items-center justify-center gap-2">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
            發送 ({{ broadcastStore.selectedGroupCount }} 個群組)
          </span>
        </button>
        <button
          data-testid="clear-button"
          :disabled="props.disabled"
          class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          @click="emit('clear')"
        >
          清空
        </button>
      </div>

      <!-- 錯誤訊息 -->
      <div v-if="broadcastStore.sendError" class="mt-3 rounded-lg bg-red-50 p-3">
        <p class="text-xs text-red-800">{{ broadcastStore.sendError }}</p>
      </div>
    </div>
  </div>
</template>
