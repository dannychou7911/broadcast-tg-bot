import { ref } from 'vue'
import { logger } from '@/utils/logger'

interface BroadcastRecord {
  message: string
  groupIds: string[]
  timestamp: number
}

/**
 * 重複發送檢測 Composable
 *
 * 檢測在指定時間內（預設 5 分鐘）向相同群組發送相同內容
 *
 * @example
 * ```ts
 * const { checkDuplicate, addRecord } = useDuplicateDetection()
 *
 * const result = checkDuplicate(message, groupIds)
 * if (result.isDuplicate) {
 *   // 顯示警告
 * }
 * ```
 */
export function useDuplicateDetection(timeWindowMs = 5 * 60 * 1000) {
  // 儲存最近的廣播記錄
  const recentBroadcasts = ref<BroadcastRecord[]>([])

  /**
   * 檢查是否為重複發送
   */
  function checkDuplicate(message: string, groupIds: string[]) {
    const now = Date.now()
    const normalizedMessage = message.trim().toLowerCase()

    // 清理過期記錄
    cleanupExpiredRecords(now)

    // 檢查是否有重複
    const duplicates = recentBroadcasts.value.filter((record) => {
      // 檢查訊息內容是否相同
      const isSameMessage = record.message === normalizedMessage

      // 檢查是否有重疊的群組
      const overlappingGroups = record.groupIds.filter((id) => groupIds.includes(id))
      const hasOverlap = overlappingGroups.length > 0

      // 檢查時間是否在窗口內
      const isWithinTimeWindow = now - record.timestamp < timeWindowMs

      return isSameMessage && hasOverlap && isWithinTimeWindow
    })

    if (duplicates.length > 0) {
      const mostRecent = duplicates[0]
      const timeAgo = Math.floor((now - mostRecent.timestamp) / 1000 / 60) // 分鐘

      // 找出重疊的群組
      const overlappingGroups = mostRecent.groupIds.filter((id) => groupIds.includes(id))

      logger.warn('[DuplicateDetection] 檢測到重複發送', {
        timeAgo,
        overlappingGroupsCount: overlappingGroups.length,
        totalGroups: groupIds.length,
      })

      return {
        isDuplicate: true,
        timeAgo,
        overlappingGroups,
        previousBroadcast: mostRecent,
      }
    }

    return {
      isDuplicate: false,
      timeAgo: 0,
      overlappingGroups: [],
      previousBroadcast: null,
    }
  }

  /**
   * 添加廣播記錄
   */
  function addRecord(message: string, groupIds: string[]) {
    const now = Date.now()
    const normalizedMessage = message.trim().toLowerCase()

    recentBroadcasts.value.unshift({
      message: normalizedMessage,
      groupIds: [...groupIds],
      timestamp: now,
    })

    logger.debug('[DuplicateDetection] 添加廣播記錄', {
      groupCount: groupIds.length,
    })

    // 清理過期記錄
    cleanupExpiredRecords(now)
  }

  /**
   * 清理過期的廣播記錄
   */
  function cleanupExpiredRecords(now: number) {
    const beforeCount = recentBroadcasts.value.length
    recentBroadcasts.value = recentBroadcasts.value.filter(
      (record) => now - record.timestamp < timeWindowMs
    )
    const afterCount = recentBroadcasts.value.length

    if (beforeCount !== afterCount) {
      logger.debug('[DuplicateDetection] 清理過期記錄', {
        removed: beforeCount - afterCount,
        remaining: afterCount,
      })
    }
  }

  /**
   * 清除所有記錄
   */
  function clearRecords() {
    recentBroadcasts.value = []
    logger.debug('[DuplicateDetection] 清除所有記錄')
  }

  /**
   * 取得記錄數量
   */
  function getRecordCount() {
    return recentBroadcasts.value.length
  }

  return {
    checkDuplicate,
    addRecord,
    clearRecords,
    getRecordCount,
  }
}
