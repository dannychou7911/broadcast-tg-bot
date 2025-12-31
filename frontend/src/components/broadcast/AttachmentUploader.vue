<template>
  <div class="attachment-uploader space-y-4" role="region" aria-label="附件上傳">
    <!-- 上傳區域 -->
    <div
      role="button"
      tabindex="0"
      class="upload-zone relative cursor-pointer rounded-lg border-2 border-dashed transition-colors"
      :class="{
        'border-primary bg-primary/5': isDragOver,
        'border-gray-300 hover:border-gray-400': !isDragOver,
      }"
      :aria-pressed="isDragOver"
      :aria-label="isDragOver ? '拖曳區域已就緒' : '拖曳檔案至此處或點擊選擇檔案'"
      @click="openFileDialog"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleDrop"
      @keydown.enter="openFileDialog"
      @keydown.space.prevent="openFileDialog"
    >
      <input
        ref="fileInputRef"
        type="file"
        multiple
        :accept="accept"
        class="hidden"
        aria-hidden="true"
        @change="handleFileSelect"
      />

      <div class="p-8 text-center">
        <Upload class="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
        <p class="mt-2 text-sm text-gray-600">拖曳檔案至此處，或點擊此區域選擇檔案</p>
        <p class="mt-1 text-xs text-gray-500">
          支援：圖片、影片、PDF（單檔最大 {{ (maxSize / 1024 / 1024).toFixed(0) }}MB，最多
          {{ maxFiles }} 個檔案）
        </p>
      </div>
    </div>

    <!-- 錯誤訊息 -->
    <div v-if="hasErrors" class="space-y-2" role="alert" aria-live="assertive">
      <div
        v-for="(error, index) in errors"
        :key="index"
        class="flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800"
      >
        <AlertCircle class="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{{ error.file.name }}: {{ error.error }}</span>
        <button
          type="button"
          class="ml-auto text-red-600 hover:text-red-800"
          aria-label="關閉錯誤訊息"
          @click="clearErrors"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- 附件列表 -->
    <div v-if="attachments.length > 0" class="space-y-2">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-medium" aria-live="polite">
          已上傳附件 ({{ attachments.length }}/{{ maxFiles }})
        </h3>
        <button
          type="button"
          class="text-sm text-gray-500 hover:text-gray-700"
          aria-label="清除所有附件"
          @click="clearAttachments"
        >
          全部清除
        </button>
      </div>

      <ul class="space-y-2" role="list">
        <li
          v-for="attachment in attachments"
          :key="attachment.id"
          class="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
          role="listitem"
        >
          <!-- 預覽圖示 -->
          <div class="shrink-0">
            <img
              v-if="attachment.type === 'image'"
              :src="attachment.url"
              :alt="attachment.filename"
              class="h-12 w-12 rounded object-cover"
            />
            <div
              v-else
              class="flex h-12 w-12 items-center justify-center rounded bg-gray-100"
              aria-hidden="true"
            >
              <FileIcon :type="attachment.type" />
            </div>
          </div>

          <!-- 檔案資訊 -->
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-gray-900">
              {{ attachment.filename }}
            </p>
            <p class="text-xs text-gray-500">
              {{ formatFileSize(attachment.size) }} • {{ attachment.type }}
            </p>
          </div>

          <!-- 刪除按鈕 -->
          <button
            type="button"
            class="shrink-0 text-gray-400 transition-colors hover:text-red-600"
            :aria-label="`刪除 ${attachment.filename}`"
            @click="removeAttachment(attachment.id)"
          >
            <Trash2 class="h-5 w-5" aria-hidden="true" />
          </button>
        </li>
      </ul>

      <!-- 總大小 -->
      <p class="text-right text-xs text-gray-500" aria-label="附件總大小">
        總大小: {{ formatFileSize(totalSize) }} / {{ (maxSize / 1024 / 1024).toFixed(0) }}MB
      </p>
    </div>

    <!-- 上傳進度 -->
    <div
      v-if="isUploading"
      class="space-y-2"
      role="region"
      aria-live="polite"
      aria-label="上傳進度"
    >
      <div
        v-for="[fileId, progress] in uploadingFiles"
        :key="fileId"
        class="rounded-lg border border-gray-200 bg-white p-3"
      >
        <div class="mb-2 flex items-center justify-between text-sm">
          <span class="text-gray-700">上傳中...</span>
          <span class="text-gray-500" aria-label="`進度 ${progress}%`">{{ progress }}%</span>
        </div>
        <div
          class="h-2 overflow-hidden rounded-full bg-gray-200"
          role="progressbar"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="h-full bg-primary transition-all duration-300"
            :style="{ width: `${progress}%` }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Upload, AlertCircle, X, Trash2 } from 'lucide-vue-next'
import { useFileUpload } from '@/composables/useFileUpload'
import type { AttachmentType } from '@/types/models'

interface FileIconProps {
  type: AttachmentType
}

const props = withDefaults(
  defineProps<{
    maxSize?: number
    maxFiles?: number
    accept?: string
  }>(),
  {
    maxSize: 45 * 1024 * 1024, // 45MB
    maxFiles: 10,
    accept: 'image/*,video/*,application/pdf',
  }
)

const emit = defineEmits<{
  'update:attachments': [attachments: unknown[]]
  error: [error: string]
}>()

const {
  attachments,
  uploadingFiles,
  errors,
  isUploading,
  hasErrors,
  totalSize,
  maxSize,
  maxFiles,
  accept,
  uploadFiles,
  removeAttachment: removeFile,
  clearAttachments: clearFiles,
  clearErrors,
} = useFileUpload({
  maxSize: props.maxSize,
  maxFiles: props.maxFiles,
  accept: props.accept,
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fileInputRef = ref<any>(null)
const isDragOver = ref(false)

// 格式化檔案大小
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

// 開啟檔案選擇對話框
function openFileDialog() {
  fileInputRef.value?.click()
}

// 處理檔案選擇
async function handleFileSelect(event: globalThis.Event) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const input = event.target as any
  if (input.files && input.files.length > 0) {
    await processFiles(input.files)
    input.value = '' // 重置 input
  }
}

// 處理拖曳
function handleDragOver() {
  isDragOver.value = true
}

function handleDragLeave() {
  isDragOver.value = false
}

async function handleDrop(event: globalThis.DragEvent) {
  isDragOver.value = false
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    await processFiles(files)
  }
}

// 處理檔案
async function processFiles(files: globalThis.FileList) {
  const result = await uploadFiles(files)

  if (result.failed > 0) {
    emit('error', `${result.failed} 個檔案上傳失敗`)
  }

  // 發送更新事件
  emit('update:attachments', attachments.value)
}

// 移除附件（包裝）
function removeAttachment(id: string) {
  removeFile(id)
  emit('update:attachments', attachments.value)
}

// 清除附件（包裝）
function clearAttachments() {
  clearFiles()
  emit('update:attachments', attachments.value)
}

// 檔案圖示元件
function FileIcon({ type }: FileIconProps) {
  const icons = {
    image: '🖼️',
    video: '🎬',
    document: '📄',
  }
  return icons[type] || '📎'
}
</script>

<style scoped>
.upload-zone {
  transition: all 0.2s ease;
}
</style>
