<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import MainLayout from '@/components/layout/MainLayout.vue'
import GroupSelector from '@/components/broadcast/GroupSelector.vue'
import MessageEditor from '@/components/broadcast/MessageEditor.vue'
import MessagePreview from '@/components/broadcast/MessagePreview.vue'
import SendingProgress from '@/components/broadcast/SendingProgress.vue'
import { useBroadcastStore } from '@/stores/broadcast'
import { useGroupsStore } from '@/stores/groups'
import { toast } from '@/components/ui/toast'
import { useFormValidation } from '@/composables/useFormValidation'
import { broadcastMessageSchema } from '@/schemas/validation'

const broadcastStore = useBroadcastStore()
const groupsStore = useGroupsStore()

// 表單驗證
const { errors, setFieldValue, validate, resetForm } = useFormValidation(broadcastMessageSchema, {
  message: '',
  selectedGroupIds: [],
})

// 本地狀態 - 選中的群組 IDs
const selectedGroupIds = ref<string[]>([])

// 是否顯示發送進度
const showProgress = computed(
  () => broadcastStore.sendingResults.length > 0 || broadcastStore.isSending
)

// 監聽 store 中的 message 變化，同步到驗證表單
watch(
  () => broadcastStore.message,
  (newMessage) => {
    setFieldValue('message', newMessage)
  }
)

// 監聽選中的群組變化，同步到驗證表單
watch(selectedGroupIds, (newGroupIds) => {
  setFieldValue('selectedGroupIds', newGroupIds)
})

onMounted(async () => {
  await groupsStore.loadAll()
})

// 當群組選擇變更時，更新 store
const handleGroupSelection = (groupIds: string[]) => {
  broadcastStore.setSelectedGroups(groupIds)
}

const handleSend = async () => {
  // 驗證表單
  const { valid } = await validate()

  if (!valid) {
    // 顯示驗證錯誤
    const errorMessages = Object.values(errors.value).filter(Boolean)
    if (errorMessages.length > 0) {
      toast({
        title: '表單驗證失敗',
        description: errorMessages[0],
        variant: 'destructive',
      })
    }
    return
  }

  const success = await broadcastStore.sendBroadcast()

  if (success) {
    // 發送成功，清空選擇的群組和表單
    selectedGroupIds.value = []
    resetForm()
    toast({
      title: '發送成功',
      description: `已成功發送至 ${broadcastStore.selectedGroupCount} 個群組`,
    })
  }
}

const handleClear = () => {
  broadcastStore.clearAll()
  selectedGroupIds.value = []
  resetForm()
}

const handleRetry = async (groupIds: string[]) => {
  const success = await broadcastStore.retryFailedGroups(groupIds)

  if (success) {
    toast({
      title: '重試完成',
      description: `已重新發送至 ${groupIds.length} 個群組`,
    })
  } else {
    toast({
      title: '重試失敗',
      description: broadcastStore.sendError || '請稍後再試',
    })
  }
}
</script>

<template>
  <MainLayout>
    <div class="space-y-6">
      <!-- 頁面標題 -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">廣播發送</h2>
          <p class="mt-1 text-sm text-gray-500">選擇群組並編輯訊息內容，一鍵發送廣播</p>
        </div>
        <div data-testid="selected-groups-count" class="flex items-center gap-2 text-sm">
          <span class="text-gray-500">已選擇</span>
          <span class="rounded-full bg-indigo-100 px-3 py-1 font-semibold text-indigo-700">
            {{ broadcastStore.selectedGroupCount }}
          </span>
          <span class="text-gray-500">個群組</span>
        </div>
      </div>

      <!-- 雙欄佈局 -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <!-- 左側：群組選擇器 -->
        <GroupSelector v-model="selectedGroupIds" @update:model-value="handleGroupSelection" />

        <!-- 右側：訊息編輯器與預覽 -->
        <div class="space-y-6">
          <MessageEditor @send="handleSend" @clear="handleClear" />

          <!-- 訊息預覽 (僅在有內容時顯示) -->
          <MessagePreview
            v-if="broadcastStore.message"
            :message="broadcastStore.message"
            :parse-mode="broadcastStore.parseMode"
          />
        </div>
      </div>

      <!-- 發送進度 (條件顯示) -->
      <SendingProgress
        v-if="showProgress"
        :results="broadcastStore.sendingResults"
        :is-active="broadcastStore.isSending"
        @retry="handleRetry"
      />
    </div>
  </MainLayout>
</template>
