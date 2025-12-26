import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  SendBroadcastDto,
  BroadcastRecord,
  MessageParseMode,
  Attachment,
  ApiResponse,
  GroupSendResult,
} from '@/types/models'
import { MessageParseMode as ParseMode, SendStatus } from '@/types/models'
import api from '@/services/api'
import { logger } from '@/utils/logger'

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

  // State - 即時發送進度 (用於 SendingProgress 元件)
  const sendingResults = ref<GroupSendResult[]>([])

  // State - 歷史記錄
  const broadcasts = ref<BroadcastRecord[]>([])
  const isLoadingHistory = ref(false)

  // Getters
  const canSend = computed(() => {
    const hasMessage = message.value.trim() !== ''
    const hasGroups = selectedGroupIds.value.length > 0
    const validMessageLength = message.value.length <= 4096
    const validGroupCount = selectedGroupIds.value.length <= 100
    return hasMessage && hasGroups && validMessageLength && validGroupCount && !isSending.value
  })

  const selectedGroupCount = computed(() => selectedGroupIds.value.length)

  // Actions
  async function sendBroadcast() {
    logger.info('[BroadcastStore] 開始發送廣播', {
      messageLength: message.value.length,
      parseMode: parseMode.value,
      groupCount: selectedGroupIds.value.length,
      attachmentCount: attachments.value.length,
    })

    if (!canSend.value) {
      logger.warn('[BroadcastStore] 無法發送：驗證失敗', {
        hasMessage: message.value.trim() !== '',
        hasGroups: selectedGroupIds.value.length > 0,
        isSending: isSending.value,
      })
      sendError.value = '請輸入訊息內容並選擇至少一個群組'
      return false
    }

    isSending.value = true
    sendError.value = null

    // 初始化發送結果（使用 groupsStore 取得群組名稱）
    try {
      const { useGroupsStore } = await import('./groups')
      const groupsStore = useGroupsStore()

      sendingResults.value = selectedGroupIds.value.map((id) => {
        const group = groupsStore.getGroupById(id)
        return {
          groupId: id,
          groupName: group?.name || `群組 ${id}`,
          status: SendStatus.Pending,
          sentAt: null,
        }
      })
    } catch (err) {
      console.warn('無法取得群組資訊:', err)
      // 退回到僅使用 ID
      sendingResults.value = selectedGroupIds.value.map((id) => ({
        groupId: id,
        groupName: `群組 ${id}`,
        status: SendStatus.Pending,
        sentAt: null,
      }))
    }

    try {
      const payload: SendBroadcastDto = {
        content: message.value,
        parseMode: parseMode.value,
        groupIds: selectedGroupIds.value,
        attachments: attachments.value,
      }

      const response = await api.post<ApiResponse<BroadcastRecord>>('/broadcasts', payload)

      if (response.data.success && response.data.data) {
        logger.info('[BroadcastStore] 廣播發送成功', {
          broadcastId: response.data.data.id,
          groupCount: response.data.data.results?.length || 0,
          timestamp: response.data.data.createdAt,
        })

        lastBroadcast.value = response.data.data

        // 更新發送結果（從後端回應）
        if (response.data.data.results) {
          sendingResults.value = response.data.data.results
          const successCount = response.data.data.results.filter(
            (r) => r.status === SendStatus.Success
          ).length
          const failedCount = response.data.data.results.filter(
            (r) => r.status === SendStatus.Failed
          ).length
          logger.debug('[BroadcastStore] 發送結果統計', {
            total: response.data.data.results.length,
            success: successCount,
            failed: failedCount,
          })
        }

        // 發送成功後清空表單
        clearMessage()

        return true
      } else {
        logger.error('[BroadcastStore] 廣播發送失敗：API 回應不成功', response.data)
        sendError.value = 'Broadcast failed'
        return false
      }
    } catch (err) {
      logger.error('[BroadcastStore] 廣播發送時發生錯誤', {
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      })
      sendError.value = err instanceof Error ? err.message : '發送時發生錯誤'
      return false
    } finally {
      isSending.value = false
      logger.debug('[BroadcastStore] 發送流程結束', { isSending: isSending.value })
    }
  }

  function setMessage(content: string) {
    logger.debug('[BroadcastStore] 設定訊息內容', {
      length: content.length,
      previousLength: message.value.length,
    })
    message.value = content
    sendError.value = null
  }

  function setParseMode(mode: MessageParseMode) {
    logger.debug('[BroadcastStore] 變更訊息格式', {
      from: parseMode.value,
      to: mode,
    })
    parseMode.value = mode
  }

  function setSelectedGroups(groupIds: string[]) {
    logger.debug('[BroadcastStore] 更新選擇的群組', {
      count: groupIds.length,
      previousCount: selectedGroupIds.value.length,
      groupIds,
    })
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
    sendingResults.value = []
  }

  function clearSendingResults() {
    sendingResults.value = []
  }

  async function loadHistory() {
    logger.info('[BroadcastStore] 開始載入廣播歷史記錄')
    isLoadingHistory.value = true

    try {
      const response = await api.get<ApiResponse<BroadcastRecord[]>>('/broadcasts/history')

      if (response.data.success && response.data.data) {
        broadcasts.value = response.data.data
        logger.info('[BroadcastStore] 歷史記錄載入成功', {
          count: response.data.data.length,
        })
      } else {
        logger.warn('[BroadcastStore] 歷史記錄載入失敗：API 回應不成功', response.data)
      }
    } catch (err) {
      logger.error('[BroadcastStore] 載入歷史記錄時發生錯誤', {
        error: err instanceof Error ? err.message : String(err),
      })
    } finally {
      isLoadingHistory.value = false
      logger.debug('[BroadcastStore] 歷史記錄載入流程結束')
    }
  }

  function clearError() {
    sendError.value = null
  }

  async function retryFailedGroups(groupIds: string[]) {
    logger.info('[BroadcastStore] 重試失敗的群組', {
      groupCount: groupIds.length,
      groupIds,
    })

    if (groupIds.length === 0) {
      logger.warn('[BroadcastStore] 重試失敗：沒有群組需要重試')
      return false
    }

    isSending.value = true
    sendError.value = null

    // 更新這些群組的狀態為發送中
    sendingResults.value = sendingResults.value.map((result) =>
      groupIds.includes(result.groupId) ? { ...result, status: SendStatus.Sending } : result
    )

    try {
      const payload: SendBroadcastDto = {
        content: message.value,
        parseMode: parseMode.value,
        groupIds,
        attachments: attachments.value,
      }

      const response = await api.post<ApiResponse<BroadcastRecord>>('/broadcasts', payload)

      if (response.data.success && response.data.data?.results) {
        // 更新重試群組的結果
        const retryResults = response.data.data.results
        const successCount = retryResults.filter((r) => r.status === SendStatus.Success).length
        const failedCount = retryResults.filter((r) => r.status === SendStatus.Failed).length

        logger.info('[BroadcastStore] 重試完成', {
          total: retryResults.length,
          success: successCount,
          failed: failedCount,
        })

        sendingResults.value = sendingResults.value.map((result) => {
          const updated = retryResults.find((r) => r.groupId === result.groupId)
          return updated || result
        })

        return true
      } else {
        logger.error('[BroadcastStore] 重試失敗：API 回應不成功', response.data)
        sendError.value = '重試失敗'
        return false
      }
    } catch (err) {
      logger.error('[BroadcastStore] 重試時發生錯誤', {
        error: err instanceof Error ? err.message : String(err),
      })
      sendError.value = err instanceof Error ? err.message : '重試時發生錯誤'
      return false
    } finally {
      isSending.value = false
      logger.debug('[BroadcastStore] 重試流程結束')
    }
  }

  function clearSendingResults() {
    sendingResults.value = []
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
    sendingResults,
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
    retryFailedGroups,
    clearSendingResults,
  }
})
