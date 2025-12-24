import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  SendBroadcastDto,
  BroadcastRecord,
  MessageParseMode,
  Attachment,
  ApiResponse,
} from '@/types/models'
import { MessageParseMode as ParseMode } from '@/types/models'
import api from '@/services/api'

export const useBroadcastStore = defineStore('broadcast', () => {
  // State - 當前編輯的訊息
  const message = ref<string>('')
  const parseMode = ref<MessageParseMode>(ParseMode.Plain)
  const selectedGroupIds = ref<string[]>([])
  const attachments = ref<Attachment[]>([])

  // State - 發送狀態
  const isSending = ref(false)
  const sendError = ref<string | null>(null)
  const lastBroadcast = ref<BroadcastRecord | null>(null)

  // State - 歷史記錄
  const broadcasts = ref<BroadcastRecord[]>([])
  const isLoadingHistory = ref(false)

  // Getters
  const canSend = computed(() => {
    return message.value.trim() !== '' && selectedGroupIds.value.length > 0 && !isSending.value
  })

  const selectedGroupCount = computed(() => selectedGroupIds.value.length)

  // Actions
  async function sendBroadcast() {
    if (!canSend.value) {
      sendError.value = '請輸入訊息內容並選擇至少一個群組'
      return false
    }

    isSending.value = true
    sendError.value = null

    try {
      const payload: SendBroadcastDto = {
        content: message.value,
        parseMode: parseMode.value,
        groupIds: selectedGroupIds.value,
        attachments: attachments.value,
      }

      const response = await api.post<ApiResponse<BroadcastRecord>>('/broadcasts', payload)

      if (response.data.success && response.data.data) {
        lastBroadcast.value = response.data.data

        // 發送成功後清空表單
        clearMessage()

        return true
      } else {
        sendError.value = 'Broadcast failed'
        return false
      }
    } catch (err) {
      sendError.value = err instanceof Error ? err.message : '發送時發生錯誤'
      return false
    } finally {
      isSending.value = false
    }
  }

  function setMessage(content: string) {
    message.value = content
    sendError.value = null
  }

  function setParseMode(mode: MessageParseMode) {
    parseMode.value = mode
  }

  function setSelectedGroups(groupIds: string[]) {
    selectedGroupIds.value = groupIds
    sendError.value = null
  }

  function addAttachment(attachment: Attachment) {
    attachments.value.push(attachment)
  }

  function removeAttachment(index: number) {
    attachments.value.splice(index, 1)
  }

  function clearMessage() {
    message.value = ''
    parseMode.value = ParseMode.Plain
    attachments.value = []
    sendError.value = null
  }

  function clearAll() {
    message.value = ''
    parseMode.value = ParseMode.Plain
    selectedGroupIds.value = []
    attachments.value = []
    sendError.value = null
  }

  async function loadHistory() {
    isLoadingHistory.value = true

    try {
      const response = await api.get<ApiResponse<BroadcastRecord[]>>('/broadcasts/history')

      if (response.data.success && response.data.data) {
        broadcasts.value = response.data.data
      }
    } catch (err) {
      console.error('載入歷史記錄失敗:', err)
    } finally {
      isLoadingHistory.value = false
    }
  }

  function clearError() {
    sendError.value = null
  }

  return {
    // State
    message,
    parseMode,
    selectedGroupIds,
    attachments,
    isSending,
    sendError,
    lastBroadcast,
    broadcasts,
    isLoadingHistory,
    // Getters
    canSend,
    selectedGroupCount,
    // Actions
    sendBroadcast,
    setMessage,
    setParseMode,
    setSelectedGroups,
    addAttachment,
    removeAttachment,
    clearMessage,
    clearAll,
    loadHistory,
    clearError,
  }
})
