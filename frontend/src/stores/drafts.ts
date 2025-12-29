import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Draft, SaveDraftDto, ApiResponse } from '@/types/models'
import { DraftStatus } from '@/types/models'
import api from '@/services/api'
import { logger } from '@/utils/logger'

export const useDraftsStore = defineStore('drafts', () => {
  // State
  const drafts = ref<Draft[]>([])
  const isLoading = ref(false)
  const isSaving = ref(false)
  const error = ref<string | null>(null)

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
  }
})
