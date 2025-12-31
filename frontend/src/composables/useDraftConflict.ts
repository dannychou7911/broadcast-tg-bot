import { ref, computed } from 'vue'
import type { Draft } from '@/types/models'
import { logger } from '@/utils/logger'

/**
 * 草稿衝突資訊
 */
export interface DraftConflict {
  /** 是否有衝突 */
  hasConflict: boolean
  /** 本地版本（當前編輯的草稿） */
  localVersion: Draft | null
  /** 伺服器版本（最新的草稿） */
  serverVersion: Draft | null
  /** 衝突類型 */
  conflictType: 'concurrent-edit' | 'version-mismatch' | null
}

/**
 * 衝突解決選項
 */
export type ConflictResolution = 'keep-local' | 'keep-server' | 'merge'

/**
 * 草稿衝突檢測 Composable
 *
 * 用於檢測並處理多使用者或多分頁同時編輯草稿時的衝突
 *
 * @example
 * ```ts
 * const { checkConflict, resolveConflict, currentConflict } = useDraftConflict()
 *
 * // 儲存前檢查衝突
 * const conflict = checkConflict(localDraft, serverDraft)
 * if (conflict.hasConflict) {
 *   // 顯示衝突解決對話框
 *   showConflictDialog(conflict)
 * }
 *
 * // 使用者選擇解決方式
 * const resolved = resolveConflict(conflict, 'keep-local')
 * ```
 */
export function useDraftConflict() {
  const currentConflict = ref<DraftConflict | null>(null)

  /**
   * 檢查草稿是否有衝突
   *
   * @param localDraft 本地草稿（當前編輯中的版本）
   * @param serverDraft 伺服器草稿（最新版本）
   * @returns 衝突資訊
   */
  const checkConflict = (localDraft: Draft, serverDraft: Draft | null): DraftConflict => {
    // 如果沒有伺服器版本，表示是新草稿，無衝突
    if (!serverDraft) {
      return {
        hasConflict: false,
        localVersion: localDraft,
        serverVersion: null,
        conflictType: null,
      }
    }

    // 檢查是否為同一個草稿
    if (localDraft.id !== serverDraft.id) {
      logger.error('[DraftConflict] 草稿 ID 不匹配', {
        localId: localDraft.id,
        serverId: serverDraft.id,
      })
      return {
        hasConflict: false,
        localVersion: localDraft,
        serverVersion: null,
        conflictType: null,
      }
    }

    // 檢查更新時間
    const localTime = new Date(localDraft.updatedAt).getTime()
    const serverTime = new Date(serverDraft.updatedAt).getTime()

    // 如果伺服器版本比本地新，可能有並行編輯
    if (serverTime > localTime) {
      // 檢查內容是否有實質差異
      const hasContentDiff =
        localDraft.content !== serverDraft.content ||
        JSON.stringify(localDraft.selectedGroupIds) !==
          JSON.stringify(serverDraft.selectedGroupIds) ||
        localDraft.parseMode !== serverDraft.parseMode

      if (hasContentDiff) {
        logger.warn('[DraftConflict] 檢測到並行編輯衝突', {
          localUpdatedAt: localDraft.updatedAt,
          serverUpdatedAt: serverDraft.updatedAt,
          timeDiff: serverTime - localTime,
        })

        const conflict: DraftConflict = {
          hasConflict: true,
          localVersion: localDraft,
          serverVersion: serverDraft,
          conflictType: 'concurrent-edit',
        }

        currentConflict.value = conflict
        return conflict
      }
    }

    // 無衝突
    return {
      hasConflict: false,
      localVersion: localDraft,
      serverVersion: serverDraft,
      conflictType: null,
    }
  }

  /**
   * 解決草稿衝突
   *
   * @param conflict 衝突資訊
   * @param resolution 解決方式
   * @returns 解決後的草稿
   */
  const resolveConflict = (
    conflict: DraftConflict,
    resolution: ConflictResolution
  ): Draft | null => {
    if (!conflict.hasConflict || !conflict.localVersion || !conflict.serverVersion) {
      logger.warn('[DraftConflict] 嘗試解決不存在的衝突')
      return null
    }

    let resolvedDraft: Draft

    switch (resolution) {
      case 'keep-local': {
        logger.info('[DraftConflict] 保留本地版本', {
          draftId: conflict.localVersion.id,
        })
        resolvedDraft = conflict.localVersion
        break
      }

      case 'keep-server': {
        logger.info('[DraftConflict] 保留伺服器版本', {
          draftId: conflict.serverVersion.id,
        })
        resolvedDraft = conflict.serverVersion
        break
      }

      case 'merge': {
        logger.info('[DraftConflict] 合併版本', {
          draftId: conflict.localVersion.id,
        })
        // 簡單的合併策略：
        // - 內容：使用本地版本
        // - 群組：合併兩者（去重）
        // - 解析模式：使用本地版本
        const mergedGroups = Array.from(
          new Set([
            ...conflict.localVersion.selectedGroupIds,
            ...conflict.serverVersion.selectedGroupIds,
          ])
        )

        resolvedDraft = {
          ...conflict.localVersion,
          selectedGroupIds: mergedGroups,
        }
        break
      }

      default:
        logger.error('[DraftConflict] 未知的解決方式', { resolution })
        return null
    }

    // 清除當前衝突
    currentConflict.value = null

    return resolvedDraft
  }

  /**
   * 清除當前衝突
   */
  const clearConflict = () => {
    currentConflict.value = null
    logger.debug('[DraftConflict] 清除衝突')
  }

  /**
   * 是否有待解決的衝突
   */
  const hasUnresolvedConflict = computed(() => {
    return currentConflict.value !== null && currentConflict.value.hasConflict
  })

  return {
    checkConflict,
    resolveConflict,
    clearConflict,
    currentConflict,
    hasUnresolvedConflict,
  }
}
