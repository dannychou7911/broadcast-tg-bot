<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    @click.self="handleCancel"
  >
    <div
      class="mx-4 w-full max-w-md rounded-lg bg-white shadow-xl"
      role="dialog"
      aria-labelledby="duplicate-dialog-title"
      aria-modal="true"
    >
      <!-- 標題 -->
      <div class="border-b border-gray-200 px-6 py-4">
        <div class="flex items-center gap-3">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100"
          >
            <AlertTriangle class="h-5 w-5 text-amber-600" />
          </div>
          <h3 id="duplicate-dialog-title" class="text-lg font-semibold text-gray-900">
            偵測到重複發送
          </h3>
        </div>
      </div>

      <!-- 內容 -->
      <div class="px-6 py-4">
        <p class="mb-4 text-sm text-gray-700">
          您在 <strong class="text-amber-600">{{ timeAgo }} 分鐘前</strong> 曾向
          <strong class="text-amber-600">{{ overlappingCount }} 個群組</strong>
          發送過相同內容。
        </p>

        <div class="rounded-lg bg-amber-50 p-4">
          <p class="mb-2 text-xs font-medium text-amber-900">重疊的群組：</p>
          <div class="max-h-32 space-y-1 overflow-y-auto">
            <div
              v-for="group in overlappingGroupDetails"
              :key="group.id"
              class="flex items-center gap-2 text-xs text-amber-800"
            >
              <div class="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>{{ group.name }}</span>
            </div>
          </div>
        </div>

        <p class="mt-4 text-xs text-gray-500">重複發送可能會造成使用者困擾。您確定要繼續發送嗎？</p>
      </div>

      <!-- 操作按鈕 -->
      <div class="border-t border-gray-200 px-6 py-4">
        <div class="flex gap-3">
          <button
            class="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            @click="handleCancel"
          >
            取消發送
          </button>
          <button
            class="flex-1 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700"
            @click="handleConfirm"
          >
            仍要發送
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle } from 'lucide-vue-next'

interface Group {
  id: string
  name: string
}

const props = defineProps<{
  isOpen: boolean
  timeAgo: number
  overlappingGroups: string[]
  allGroups: Group[]
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const overlappingCount = computed(() => props.overlappingGroups.length)

const overlappingGroupDetails = computed(() => {
  return props.overlappingGroups
    .map((groupId) => props.allGroups.find((g) => g.id === groupId))
    .filter((g): g is Group => g !== undefined)
})

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
}
</script>
