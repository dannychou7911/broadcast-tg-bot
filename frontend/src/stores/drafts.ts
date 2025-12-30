import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Draft, SaveDraftDto, ApiResponse } from '@/types/models'
import { DraftStatus } from '@/types/models'
import api from '@/services/api'
import { logger } from '@/utils/logger'

// localStorage key for unsaved draft
const UNSAVED_DRAFT_KEY = 'broadcast_unsaved_draft'

export const useDraftsStore = defineStore('drafts', () => {
  // State
  const drafts = ref<Draft[]>([])
  const isLoading = ref(false)
  const isSaving = ref(false)
  const error = ref<string | null>(null)
  const unsavedDraft = ref<SaveDraftDto | null>(null)

  // Getters
  const activeDrafts = computed(() => drafts.value.filter((d) => d.status === DraftStatus.Draft))

  const sentDrafts = computed(() => drafts.value.filter((d) => d.status === DraftStatus.Sent))

  const draftCount = computed(() => activeDrafts.value.length)

  const getDraftById = (id: string) => drafts.value.find((d) => d.id === id)

  // Actions
  async function fetchDrafts() {
    isLoading.value = true
    error.value = null

    try {
      const response = await api.get<ApiResponse<Draft[]>>('/drafts')

      if (response.data.success && response.data.data) {
        drafts.value = response.data.data
        logger.info('[DraftsStore] 草稿載入成功', { count: drafts.value.length })
      } else {
        error.value = '載入草稿失敗'
        logger.error('[DraftsStore] API 回應不成功', response.data)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '載入草稿時發生錯誤'
      error.value = message
      logger.error('[DraftsStore] 載入草稿時發生錯誤', { error: err })
    } finally {
      isLoading.value = false
    }
  }

  async function saveDraft(draftData: SaveDraftDto): Promise<Draft | null> {
    isSaving.value = true
    error.value = null

    try {
      logger.info('[DraftsStore] 儲存草稿', {
        title: draftData.title,
        contentLength: draftData.content.length,
        groupCount: draftData.selectedGroupIds.length,
      })

      const response = await api.post<ApiResponse<Draft>>('/drafts', draftData)

      if (response.data.success && response.data.data) {
        const newDraft = response.data.data
        drafts.value.push(newDraft)
        logger.info('[DraftsStore] 草稿儲存成功', { draftId: newDraft.id })
        return newDraft
      } else {
        error.value = '儲存草稿失敗'
        logger.error('[DraftsStore] API 回應不成功', response.data)
        return null
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '儲存草稿時發生錯誤'
      error.value = message
      logger.error('[DraftsStore] 儲存草稿時發生錯誤', { error: err })
      return null
    } finally {
      isSaving.value = false
    }
  }

  async function updateDraft(id: string, draftData: Partial<SaveDraftDto>): Promise<boolean> {
    isSaving.value = true
    error.value = null

    try {
      logger.info('[DraftsStore] 更新草稿', { draftId: id })

      const response = await api.patch<ApiResponse<Draft>>(`/drafts/${id}`, draftData)

      if (response.data.success && response.data.data) {
        const index = drafts.value.findIndex((d) => d.id === id)
        if (index !== -1) {
          drafts.value[index] = response.data.data
          logger.info('[DraftsStore] 草稿更新成功', { draftId: id })
        }
        return true
      } else {
        error.value = '更新草稿失敗'
        logger.error('[DraftsStore] API 回應不成功', response.data)
        return false
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '更新草稿時發生錯誤'
      error.value = message
      logger.error('[DraftsStore] 更新草稿時發生錯誤', { error: err })
      return false
    } finally {
      isSaving.value = false
    }
  }

  async function deleteDraft(id: string): Promise<boolean> {
    error.value = null

    try {
      logger.info('[DraftsStore] 刪除草稿', { draftId: id })

      const response = await api.delete<ApiResponse<null>>(`/drafts/${id}`)

      if (response.data.success) {
        const index = drafts.value.findIndex((d) => d.id === id)
        if (index !== -1) {
          drafts.value.splice(index, 1)
          logger.info('[DraftsStore] 草稿刪除成功', { draftId: id })
        }
        return true
      } else {
        error.value = '刪除草稿失敗'
        logger.error('[DraftsStore] API 回應不成功', response.data)
        return false
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '刪除草稿時發生錯誤'
      error.value = message
      logger.error('[DraftsStore] 刪除草稿時發生錯誤', { error: err })
      return false
    }
  }

  /**
   * 儲存未送出的草稿到 localStorage
   * 用於關閉瀏覽器後恢復編輯中的內容
   */
  function saveUnsavedDraft(draftData: SaveDraftDto) {
    try {
      localStorage.setItem(UNSAVED_DRAFT_KEY, JSON.stringify(draftData))
      unsavedDraft.value = draftData
      logger.info('[DraftsStore] 未儲存草稿已保存到 localStorage')
    } catch (err) {
      logger.error('[DraftsStore] 儲存未儲存草稿失敗', { error: err })
    }
  }

  /**
   * 從 localStorage 載入未送出的草稿
   * 在登入後自動呼叫
   */
  function loadUnsavedDraft(): SaveDraftDto | null {
    try {
      const saved = localStorage.getItem(UNSAVED_DRAFT_KEY)
      if (saved) {
        const draftData = JSON.parse(saved) as SaveDraftDto
        unsavedDraft.value = draftData
        logger.info('[DraftsStore] 已從 localStorage 載入未儲存草稿')
        return draftData
      }
    } catch (err) {
      logger.error('[DraftsStore] 載入未儲存草稿失敗', { error: err })
    }
    return null
  }

  /**
   * 清除 localStorage 中的未儲存草稿
   * 在草稿正式儲存或發送後呼叫
   */
  function clearUnsavedDraft() {
    try {
      localStorage.removeItem(UNSAVED_DRAFT_KEY)
      unsavedDraft.value = null
      logger.info('[DraftsStore] 已清除 localStorage 中的未儲存草稿')
    } catch (err) {
      logger.error('[DraftsStore] 清除未儲存草稿失敗', { error: err })
    }
  }

  async function markAsSent(id: string, broadcastRecordId: string): Promise<boolean> {
    error.value = null

    try {
      logger.info('[DraftsStore] 標記草稿為已發送', { draftId: id, broadcastRecordId })

      const response = await api.patch<ApiResponse<Draft>>(`/drafts/${id}`, {
        status: DraftStatus.Sent,
        broadcastRecordId,
      })

      if (response.data.success && response.data.data) {
        const index = drafts.value.findIndex((d) => d.id === id)
        if (index !== -1) {
          drafts.value[index] = response.data.data
          logger.info('[DraftsStore] 草稿標記為已發送', { draftId: id })
        }
        return true
      } else {
        logger.error('[DraftsStore] 標記失敗', response.data)
        return false
      }
    } catch (err) {
      logger.error('[DraftsStore] 標記草稿時發生錯誤', { error: err })
      return false
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    // State
    drafts,
    isLoading,
    isSaving,
    error,
    unsavedDraft,
    // Getters
    activeDrafts,
    sentDrafts,
    draftCount,
    getDraftById,
    // Actions
    fetchDrafts,
    saveDraft,
    updateDraft,
    deleteDraft,
    markAsSent,
    clearError,
    saveUnsavedDraft,
    loadUnsavedDraft,
    clearUnsavedDraft,
  }
})
