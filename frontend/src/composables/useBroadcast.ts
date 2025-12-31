import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useBroadcastStore } from '@/stores/broadcast'
import { SendStatus } from '@/types/models'
import type { MessageParseMode } from '@/types/models'

/**
 * 廣播功能 Composable
 *
 * 提供廣播相關的狀態和方法，簡化元件中的廣播邏輯
 *
 * @example
 * ```ts
 * const { message, parseMode, selectedGroupIds, canSend, sendBroadcast } = useBroadcast()
 *
 * // 設定訊息
 * setMessage('Hello World')
 *
 * // 發送廣播
 * if (canSend.value) {
 *   await sendBroadcast()
 * }
 * ```
 */
export function useBroadcast() {
  const store = useBroadcastStore()

  // 使用 storeToRefs 確保響應式
  const { message, parseMode, selectedGroupIds, isSending, sendingResults, sendError } =
    storeToRefs(store)

  // 計算屬性
  const canSend = computed(() => store.canSend)
  const hasError = computed(() => !!sendError.value)
  const failedGroupIds = computed(() =>
    sendingResults.value.filter((r) => r.status === SendStatus.Failed).map((r) => r.groupId)
  )

  // 方法
  const setMessage = (content: string) => {
    store.setMessage(content)
  }

  const setParseMode = (mode: MessageParseMode) => {
    store.setParseMode(mode)
  }

  const setSelectedGroups = (groupIds: string[]) => {
    store.setSelectedGroups(groupIds)
  }

  const sendBroadcast = async () => {
    return await store.sendBroadcast()
  }

  const retryFailedGroups = async (groupIds: string[]) => {
    return await store.retryFailedGroups(groupIds)
  }

  const clearAll = () => {
    store.clearAll()
  }

  const clearError = () => {
    store.clearError()
  }

  return {
    // 狀態
    message,
    parseMode,
    selectedGroupIds,
    isSending,
    sendingResults,

    // 計算屬性
    canSend,
    sendError,
    hasError,
    failedGroupIds,

    // 方法
    setMessage,
    setParseMode,
    setSelectedGroups,
    sendBroadcast,
    retryFailedGroups,
    clearAll,
    clearError,
  }
}
