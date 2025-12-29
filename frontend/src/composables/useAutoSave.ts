import { ref, onUnmounted } from 'vue'
import { useDraftsStore } from '@/stores/drafts'
import type { SaveDraftDto } from '@/types/models'
import { logger } from '@/utils/logger'

export interface UseAutoSaveOptions {
  /**
   * 自動儲存間隔（毫秒），預設 30 秒
   */
  interval?: number

  /**
   * 防抖延遲（毫秒），預設 1 秒
   */
  debounce?: number

  /**
   * 是否啟用自動儲存
   */
  enabled?: boolean

  /**
   * 儲存前的驗證函式
   */
  validate?: () => boolean

  /**
   * 儲存成功的回調
   */
  onSaved?: (draftId: string) => void

  /**
   * 儲存失敗的回調
   */
  onError?: (error: string) => void
}

export function useAutoSave(
  getDraftData: () => SaveDraftDto | null,
  options: UseAutoSaveOptions = {}
) {
  const {
    interval = 30000, // 30 秒
    debounce = 1000, // 1 秒
    enabled = true,
    validate,
    onSaved,
    onError,
  } = options

  const draftsStore = useDraftsStore()

  const lastSavedAt = ref<Date | null>(null)
  const currentDraftId = ref<string | null>(null)
  const isSaving = ref(false)
  const autoSaveTimer = ref<number | null>(null)
  const debounceTimer = ref<number | null>(null)

  /**
   * 手動儲存草稿
   */
  async function save(forceNew = false): Promise<string | null> {
    if (isSaving.value) {
      logger.warn('[useAutoSave] 正在儲存中，跳過此次儲存')
      return null
    }

    // 驗證
    if (validate && !validate()) {
      logger.info('[useAutoSave] 驗證失敗，跳過儲存')
      return null
    }

    const draftData = getDraftData()
    if (!draftData) {
      logger.warn('[useAutoSave] 無草稿資料可儲存')
      return null
    }

    isSaving.value = true

    try {
      let draftId: string | null = null

      if (!forceNew && currentDraftId.value) {
        // 更新現有草稿
        const success = await draftsStore.updateDraft(currentDraftId.value, draftData)
        if (success) {
          draftId = currentDraftId.value
          logger.info('[useAutoSave] 草稿更新成功', { draftId })
        }
      } else {
        // 建立新草稿
        const draft = await draftsStore.saveDraft(draftData)
        if (draft) {
          draftId = draft.id
          currentDraftId.value = draftId
          logger.info('[useAutoSave] 新草稿建立成功', { draftId })
        }
      }

      if (draftId) {
        lastSavedAt.value = new Date()
        onSaved?.(draftId)
        return draftId
      } else {
        const error = '儲存草稿失敗'
        onError?.(error)
        return null
      }
    } catch (err) {
      const error = err instanceof Error ? err.message : '儲存草稿時發生錯誤'
      logger.error('[useAutoSave] 儲存草稿時發生錯誤', { error: err })
      onError?.(error)
      return null
    } finally {
      isSaving.value = false
    }
  }

  /**
   * 觸發自動儲存（帶防抖）
   */
  function triggerAutoSave() {
    if (!enabled) return

    // 清除現有的防抖計時器
    if (debounceTimer.value !== null) {
      clearTimeout(debounceTimer.value)
    }

    // 設定新的防抖計時器
    debounceTimer.value = window.setTimeout(() => {
      save()
    }, debounce)
  }

  /**
   * 啟動自動儲存
   */
  function start() {
    if (!enabled) return

    logger.info('[useAutoSave] 啟動自動儲存', { interval })

    // 清除現有計時器
    stop()

    // 設定自動儲存計時器
    autoSaveTimer.value = window.setInterval(() => {
      save()
    }, interval)
  }

  /**
   * 停止自動儲存
   */
  function stop() {
    if (autoSaveTimer.value !== null) {
      clearInterval(autoSaveTimer.value)
      autoSaveTimer.value = null
      logger.info('[useAutoSave] 停止自動儲存')
    }

    if (debounceTimer.value !== null) {
      clearTimeout(debounceTimer.value)
      debounceTimer.value = null
    }
  }

  /**
   * 重置自動儲存狀態
   */
  function reset() {
    stop()
    currentDraftId.value = null
    lastSavedAt.value = null
  }

  /**
   * 載入現有草稿
   */
  function loadDraft(draftId: string) {
    currentDraftId.value = draftId
    logger.info('[useAutoSave] 載入草稿', { draftId })
  }

  // 自動啟動（如果啟用）
  if (enabled) {
    start()
  }

  // 清理
  onUnmounted(() => {
    stop()
  })

  return {
    // State
    lastSavedAt,
    currentDraftId,
    isSaving,
    // Methods
    save,
    start,
    stop,
    reset,
    loadDraft,
    triggerAutoSave,
  }
}
