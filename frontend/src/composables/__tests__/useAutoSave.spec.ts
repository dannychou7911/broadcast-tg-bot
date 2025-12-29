import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { nextTick } from 'vue'
import { useAutoSave } from '../useAutoSave'
import { useDraftsStore } from '@/stores/drafts'
import type { SaveDraftDto, Draft } from '@/types/models'
import { DraftStatus } from '@/types/models'

// Helper function to create mock draft
const createMockDraft = (overrides?: Partial<Draft>): Draft => ({
  id: 'draft-123',
  title: '測試草稿',
  content: '內容',
  parseMode: 'plain' as const,
  selectedGroupIds: ['group-1'],
  attachments: [],
  createdBy: 'user-1',
  lastModifiedBy: 'user-1',
  status: DraftStatus.Active,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

describe('useAutoSave', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  describe('基本功能', () => {
    it('應該正確初始化', () => {
      const getDraftData = vi.fn(() => ({
        title: '測試草稿',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData)

      expect(autoSave.lastSavedAt.value).toBeNull()
      expect(autoSave.currentDraftId.value).toBeNull()
      expect(autoSave.isSaving.value).toBe(false)
    })

    it('應該提供必要的方法', () => {
      const getDraftData = vi.fn(() => null)
      const autoSave = useAutoSave(getDraftData)

      expect(typeof autoSave.save).toBe('function')
      expect(typeof autoSave.start).toBe('function')
      expect(typeof autoSave.stop).toBe('function')
      expect(typeof autoSave.reset).toBe('function')
      expect(typeof autoSave.loadDraft).toBe('function')
      expect(typeof autoSave.triggerAutoSave).toBe('function')
    })
  })

  describe('手動儲存', () => {
    it('應該能手動儲存草稿', async () => {
      const draftsStore = useDraftsStore()
      const mockDraft = {
        id: 'draft-123',
        title: '測試草稿',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
        status: 'active' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      vi.spyOn(draftsStore, 'saveDraft').mockResolvedValue(mockDraft)

      const draftData: SaveDraftDto = {
        title: '測試草稿',
        content: '內容',
        parseMode: 'plain',
        selectedGroupIds: ['group-1'],
      }

      const getDraftData = vi.fn(() => draftData)
      const autoSave = useAutoSave(getDraftData, { enabled: false })

      const draftId = await autoSave.save()

      expect(getDraftData).toHaveBeenCalled()
      expect(draftsStore.saveDraft).toHaveBeenCalledWith(draftData)
      expect(draftId).toBe('draft-123')
      expect(autoSave.currentDraftId.value).toBe('draft-123')
      expect(autoSave.lastSavedAt.value).toBeInstanceOf(Date)
    })

    it('驗證失敗時應該跳過儲存', async () => {
      const draftsStore = useDraftsStore()
      const saveSpy = vi.spyOn(draftsStore, 'saveDraft')

      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const validate = vi.fn(() => false)
      const autoSave = useAutoSave(getDraftData, {
        validate,
        enabled: false,
      })

      const result = await autoSave.save()

      expect(validate).toHaveBeenCalled()
      expect(saveSpy).not.toHaveBeenCalled()
      expect(result).toBeNull()
    })

    it('沒有草稿資料時應該跳過儲存', async () => {
      const draftsStore = useDraftsStore()
      const saveSpy = vi.spyOn(draftsStore, 'saveDraft')

      const getDraftData = vi.fn(() => null)
      const autoSave = useAutoSave(getDraftData, { enabled: false })

      const result = await autoSave.save()

      expect(saveSpy).not.toHaveBeenCalled()
      expect(result).toBeNull()
    })

    it('正在儲存時應該忽略新的儲存請求', async () => {
      const draftsStore = useDraftsStore()

      let resolveFirstSave!: (value: Draft) => void

      // 讓第一次儲存延遲
      vi.spyOn(draftsStore, 'saveDraft').mockImplementation(() => {
        return new Promise((resolve) => {
          resolveFirstSave = resolve
        })
      })

      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData, { enabled: false })

      // 啟動第一次儲存
      const promise1 = autoSave.save()
      expect(autoSave.isSaving.value).toBe(true)

      // 立即嘗試第二次儲存
      const promise2 = autoSave.save()

      // 完成第一次儲存
      resolveFirstSave({
        id: 'draft-123',
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
        status: 'draft' as const,
        attachments: [],
        createdBy: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastModifiedBy: 'user-1',
      })

      const result1 = await promise1
      const result2 = await promise2

      expect(result1).toBe('draft-123')
      expect(result2).toBeNull() // 第二次被忽略
    }, 10000)
  })

  describe('更新現有草稿', () => {
    it('有 currentDraftId 時應該更新而不是建立新草稿', async () => {
      const draftsStore = useDraftsStore()
      vi.spyOn(draftsStore, 'updateDraft').mockResolvedValue(true)
      vi.spyOn(draftsStore, 'saveDraft')

      const draftData: SaveDraftDto = {
        title: '更新的草稿',
        content: '新內容',
        parseMode: 'Markdown',
        selectedGroupIds: ['group-2'],
      }

      const getDraftData = vi.fn(() => draftData)
      const autoSave = useAutoSave(getDraftData, { enabled: false })

      // 設定現有草稿 ID
      autoSave.loadDraft('existing-draft-123')

      const draftId = await autoSave.save()

      expect(draftsStore.updateDraft).toHaveBeenCalledWith('existing-draft-123', draftData)
      expect(draftsStore.saveDraft).not.toHaveBeenCalled()
      expect(draftId).toBe('existing-draft-123')
    })

    it('forceNew 為 true 時應該建立新草稿', async () => {
      const draftsStore = useDraftsStore()
      const mockDraft: Draft = {
        id: 'new-draft-456',
        title: '新草稿',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
        status: 'draft' as const,
        attachments: [],
        createdBy: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastModifiedBy: 'user-1',
      }

      vi.spyOn(draftsStore, 'saveDraft').mockResolvedValue(mockDraft)
      vi.spyOn(draftsStore, 'updateDraft')

      const draftData: SaveDraftDto = {
        title: '新草稿',
        content: '內容',
        parseMode: 'plain',
        selectedGroupIds: ['group-1'],
      }

      const getDraftData = vi.fn(() => draftData)
      const autoSave = useAutoSave(getDraftData, { enabled: false })

      // 設定現有草稿 ID
      autoSave.loadDraft('existing-draft-123')

      // 強制建立新草稿
      const draftId = await autoSave.save(true)

      expect(draftsStore.saveDraft).toHaveBeenCalledWith(draftData)
      expect(draftsStore.updateDraft).not.toHaveBeenCalled()
      expect(draftId).toBe('new-draft-456')
      expect(autoSave.currentDraftId.value).toBe('new-draft-456')
    })
  })

  describe('自動儲存', () => {
    it('啟用時應該自動開始定時儲存', async () => {
      const draftsStore = useDraftsStore()
      const mockDraft: Draft = {
        id: 'draft-123',
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
        status: 'draft' as const,
        attachments: [],
        createdBy: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastModifiedBy: 'user-1',
      }

      vi.spyOn(draftsStore, 'saveDraft').mockResolvedValue(mockDraft)

      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      useAutoSave(getDraftData, {
        interval: 1000,
        enabled: true,
      })

      // 等待定時器觸發
      await vi.advanceTimersByTimeAsync(1000)
      await nextTick()

      expect(draftsStore.saveDraft).toHaveBeenCalled()
    })

    it('應該能手動觸發自動儲存（帶防抖）', async () => {
      const draftsStore = useDraftsStore()
      const mockDraft: Draft = {
        id: 'draft-123',
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
        status: 'draft' as const,
        attachments: [],
        createdBy: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastModifiedBy: 'user-1',
      }

      vi.spyOn(draftsStore, 'saveDraft').mockResolvedValue(mockDraft)

      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData, {
        debounce: 500,
        enabled: true, // 需要啟用才能觸發自動儲存
      })

      // 連續觸發多次
      autoSave.triggerAutoSave()
      autoSave.triggerAutoSave()
      autoSave.triggerAutoSave()

      // 等待防抖延遲
      await vi.advanceTimersByTimeAsync(500)
      await nextTick()

      // 應該只儲存一次
      expect(draftsStore.saveDraft).toHaveBeenCalledTimes(1)
    })
  })

  describe('回調函式', () => {
    it('儲存成功時應該呼叫 onSaved', async () => {
      const draftsStore = useDraftsStore()
      const mockDraft: Draft = {
        id: 'draft-123',
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
        status: 'draft' as const,
        attachments: [],
        createdBy: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastModifiedBy: 'user-1',
      }

      vi.spyOn(draftsStore, 'saveDraft').mockResolvedValue(mockDraft)

      const onSaved = vi.fn()
      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData, {
        onSaved,
        enabled: false,
      })

      await autoSave.save()

      expect(onSaved).toHaveBeenCalledWith('draft-123')
    })

    it('儲存失敗時應該呼叫 onError', async () => {
      const draftsStore = useDraftsStore()
      vi.spyOn(draftsStore, 'saveDraft').mockResolvedValue(null)

      const onError = vi.fn()
      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData, {
        onError,
        enabled: false,
      })

      await autoSave.save()

      expect(onError).toHaveBeenCalledWith('儲存草稿失敗')
    })

    it('發生異常時應該呼叫 onError', async () => {
      const draftsStore = useDraftsStore()
      vi.spyOn(draftsStore, 'saveDraft').mockRejectedValue(new Error('網路錯誤'))

      const onError = vi.fn()
      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData, {
        onError,
        enabled: false,
      })

      await autoSave.save()

      expect(onError).toHaveBeenCalledWith('網路錯誤')
    })
  })

  describe('控制方法', () => {
    it('stop 應該停止自動儲存', async () => {
      const draftsStore = useDraftsStore()
      vi.spyOn(draftsStore, 'saveDraft').mockResolvedValue({
        id: 'draft-123',
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
        status: 'draft' as const,
        attachments: [],
        createdBy: 'user-1',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastModifiedBy: 'user-1',
      })

      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData, {
        interval: 1000,
        enabled: true,
      })

      autoSave.stop()

      // 等待定時器時間
      await vi.advanceTimersByTimeAsync(2000)
      await nextTick()

      // 不應該儲存
      expect(draftsStore.saveDraft).not.toHaveBeenCalled()
    })

    it('reset 應該清空狀態', async () => {
      const getDraftData = vi.fn(() => ({
        title: '測試',
        content: '內容',
        parseMode: 'plain' as const,
        selectedGroupIds: ['group-1'],
      }))

      const autoSave = useAutoSave(getDraftData, { enabled: false })

      autoSave.loadDraft('draft-123')
      autoSave.lastSavedAt.value = new Date()

      autoSave.reset()

      expect(autoSave.currentDraftId.value).toBeNull()
      expect(autoSave.lastSavedAt.value).toBeNull()
    })

    it('loadDraft 應該設定當前草稿 ID', () => {
      const getDraftData = vi.fn(() => null)
      const autoSave = useAutoSave(getDraftData, { enabled: false })

      autoSave.loadDraft('draft-456')

      expect(autoSave.currentDraftId.value).toBe('draft-456')
    })
  })
})
