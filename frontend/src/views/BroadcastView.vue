<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import MainLayout from '@/components/layout/MainLayout.vue'
import GroupSelector from '@/components/broadcast/GroupSelector.vue'
import MessageEditor from '@/components/broadcast/MessageEditor.vue'
import SendingProgress from '@/components/broadcast/SendingProgress.vue'
import { useBroadcastStore } from '@/stores/broadcast'
import { useGroupsStore } from '@/stores/groups'
import { useDraftsStore } from '@/stores/drafts'
import { toast } from '@/components/ui/toast'
import { useFormValidation } from '@/composables/useFormValidation'
import { useAutoSave } from '@/composables/useAutoSave'
import { useDuplicateDetection } from '@/composables/useDuplicateDetection'
import { broadcastMessageSchema } from '@/schemas/validation'
import DuplicateWarningDialog from '@/components/broadcast/DuplicateWarningDialog.vue'
import type { SaveDraftDto } from '@/types/models'
import { MessageParseMode } from '@/types/models'
import { logger } from '@/utils/logger'

const route = useRoute()
const broadcastStore = useBroadcastStore()
const groupsStore = useGroupsStore()
const draftsStore = useDraftsStore()

// 重複發送檢測
const duplicateDetection = useDuplicateDetection()
const showDuplicateWarning = ref(false)
const duplicateCheckResult = ref<{
  timeAgo: number
  overlappingGroups: string[]
} | null>(null)

// 表單驗證
const { errors, setFieldValue, validate, resetForm } = useFormValidation(broadcastMessageSchema, {
  message: '',
  selectedGroupIds: [],
})

// 本地狀態 - 選中的群組 IDs
const selectedGroupIds = ref<string[]>([])

// 自動儲存功能
const autoSave = useAutoSave(
  (): SaveDraftDto | null => {
    // 只有當訊息和群組都有內容時才儲存
    if (!broadcastStore.message || broadcastStore.selectedGroupIds.length === 0) {
      return null
    }

    return {
      title:
        broadcastStore.message.slice(0, 50) + (broadcastStore.message.length > 50 ? '...' : ''),
      content: broadcastStore.message,
      parseMode: MessageParseMode.Markdown,
      selectedGroupIds: broadcastStore.selectedGroupIds,
    }
  },
  {
    interval: 30000, // 30 秒自動儲存
    debounce: 1000, // 1 秒防抖
    validate: () => {
      return broadcastStore.message.length > 0 && broadcastStore.selectedGroupIds.length > 0
    },
    onSaved: (draftId) => {
      logger.info('[BroadcastView] 草稿已儲存', { draftId })
    },
    onError: (error) => {
      logger.error('[BroadcastView] 儲存草稿失敗', { error })
    },
  }
)

// 是否顯示發送進度
const showProgress = computed(
  () => broadcastStore.sendingResults.length > 0 || broadcastStore.isSending
)

// 監聽 store 中的 message 變化，同步到驗證表單並觸發自動儲存
watch(
  () => broadcastStore.message,
  (newMessage) => {
    setFieldValue('message', newMessage)
    autoSave.triggerAutoSave()
  }
)

// 監聽選中的群組變化，同步到驗證表單並觸發自動儲存
watch(selectedGroupIds, (newGroupIds) => {
  setFieldValue('selectedGroupIds', newGroupIds)
  autoSave.triggerAutoSave()
})

// 監聽 broadcastStore 的內容變化，儲存到 localStorage
watch(
  () => [broadcastStore.message, broadcastStore.selectedGroupIds] as const,
  ([message, groupIds]) => {
    // 只有當有內容時才儲存到 localStorage
    if (message && groupIds && groupIds.length > 0) {
      draftsStore.saveUnsavedDraft({
        title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
        content: message,
        parseMode: MessageParseMode.Markdown,
        selectedGroupIds: groupIds,
      })
    }
  },
  { deep: true }
)

// 載入未儲存的草稿（如果有）
watch(selectedGroupIds, (newGroupIds) => {
  setFieldValue('selectedGroupIds', newGroupIds)
  autoSave.triggerAutoSave()
})

onMounted(async () => {
  await groupsStore.loadAll()

  // 檢查是否有草稿 ID 需要載入
  const draftId = route.query.draftId as string | undefined
  if (draftId) {
    await loadDraftById(draftId)
  } else {
    // 如果沒有 draftId，檢查是否有未儲存的草稿
    const unsaved = draftsStore.loadUnsavedDraft()
    if (unsaved) {
      broadcastStore.setMessage(unsaved.content)
      broadcastStore.setSelectedGroups(unsaved.selectedGroupIds)
      selectedGroupIds.value = unsaved.selectedGroupIds
      logger.info('[BroadcastView] 已恢復未儲存草稿')

      // 顯示提示訊息
      toast({
        title: '已恢復未儲存的內容',
        description: '已自動載入您上次編輯的內容',
      })
    }
  }
})

// 載入草稿
async function loadDraftById(draftId: string) {
  const draft = draftsStore.drafts.find((d) => d.id === draftId)
  if (!draft) {
    await draftsStore.fetchDrafts()
    const foundDraft = draftsStore.drafts.find((d) => d.id === draftId)
    if (!foundDraft) {
      toast({
        title: '載入失敗',
        description: '找不到指定的草稿',
      })
      return
    }
  }

  const targetDraft = draft || draftsStore.drafts.find((d) => d.id === draftId)
  if (targetDraft) {
    // 載入草稿內容到表單
    broadcastStore.setMessage(targetDraft.content)
    broadcastStore.setSelectedGroups(targetDraft.selectedGroupIds)
    selectedGroupIds.value = targetDraft.selectedGroupIds

    // 設定當前草稿 ID
    autoSave.loadDraft(draftId)

    toast({
      title: '草稿已載入',
      description: targetDraft.title,
    })
  }
}

// 當群組選擇變更時，更新 store
const handleGroupSelection = (groupIds: string[]) => {
  broadcastStore.setSelectedGroups(groupIds)
}

const handleSend = async (skipDuplicateCheck = false) => {
  // 驗證表單
  const { valid } = await validate()

  if (!valid) {
    // 顯示驗證錯誤
    const errorMessages = Object.values(errors.value).filter(Boolean)
    if (errorMessages.length > 0) {
      toast({
        title: '表單驗證失敗',
        description: errorMessages[0],
      })
    }
    return
  }

  // 檢查重複發送（除非已確認）
  if (!skipDuplicateCheck) {
    const duplicateResult = duplicateDetection.checkDuplicate(
      broadcastStore.message,
      broadcastStore.selectedGroupIds
    )

    if (duplicateResult.isDuplicate) {
      duplicateCheckResult.value = {
        timeAgo: duplicateResult.timeAgo,
        overlappingGroups: duplicateResult.overlappingGroups,
      }
      showDuplicateWarning.value = true
      logger.info('[BroadcastView] 顯示重複發送警告')
      return
    }
  }

  // 儲存群組數量（在清空前）
  const groupCount = broadcastStore.selectedGroupCount
  const currentDraftIdValue = autoSave.currentDraftId.value
  const success = await broadcastStore.sendBroadcast()

  if (success) {
    // 標記草稿為已發送
    if (currentDraftIdValue && broadcastStore.lastBroadcast) {
      await draftsStore.markAsSent(currentDraftIdValue, broadcastStore.lastBroadcast.id)
    }

    // 發送成功，清空所有狀態
    broadcastStore.clearMessage()
    broadcastStore.setSelectedGroups([])
    selectedGroupIds.value = []
    resetForm()
    autoSave.reset()

    toast({
      title: '發送成功',
      description: `已成功發送至 ${groupCount} 個群組`,
    })

    // 添加到重複發送檢測記錄
    duplicateDetection.addRecord(broadcastStore.message, broadcastStore.selectedGroupIds)

    // 清除未儲存草稿
    draftsStore.clearUnsavedDraft()
  }
}

// 確認重複發送
const handleDuplicateConfirm = () => {
  showDuplicateWarning.value = false
  handleSend(true) // 跳過重複檢測
}

// 取消重複發送
const handleDuplicateCancel = () => {
  showDuplicateWarning.value = false
  duplicateCheckResult.value = null
  logger.info('[BroadcastView] 使用者取消重複發送')
}

const handleClear = () => {
  broadcastStore.clearAll()
  selectedGroupIds.value = []
  resetForm()
}

// 關閉發送進度
const handleCloseProgress = () => {
  broadcastStore.clearSendingResults()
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
    <main role="main" class="space-y-6">
      <!-- 頁面標題 -->
      <div class="flex items-center justify-between">
        <div>
          <h1 id="broadcast-title" class="text-2xl font-bold text-gray-900">廣播發送</h1>
          <p class="mt-1 text-sm text-gray-500" id="broadcast-description">
            選擇群組並編輯訊息內容，一鍵發送廣播
          </p>
        </div>
        <div
          data-testid="selected-groups-count"
          class="flex items-center gap-2 text-sm"
          aria-live="polite"
          aria-label="已選擇群組統計"
        >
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

        <!-- 右側：訊息編輯器 -->
        <div>
          <MessageEditor @send="handleSend" @clear="handleClear" />
        </div>
      </div>

      <!-- 發送進度 (條件顯示) -->
      <SendingProgress
        v-if="showProgress"
        :results="broadcastStore.sendingResults"
        :is-active="broadcastStore.isSending"
        @retry="handleRetry"
        @close="handleCloseProgress"
      />
    </main>

    <!-- 重複發送警告對話框 -->
    <DuplicateWarningDialog
      :is-open="showDuplicateWarning"
      :time-ago="duplicateCheckResult?.timeAgo || 0"
      :overlapping-groups="duplicateCheckResult?.overlappingGroups || []"
      :all-groups="groupsStore.groups"
      @confirm="handleDuplicateConfirm"
      @cancel="handleDuplicateCancel"
    />
  </MainLayout>
</template>
