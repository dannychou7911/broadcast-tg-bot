import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useDraftsStore } from '../drafts'
import type { SaveDraftDto } from '@/types/models'
import { MessageParseMode } from '@/types/models'

describe('DraftsStore - 未儲存草稿恢復功能', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    // 清除 localStorage
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('應該能儲存未儲存草稿到 localStorage', () => {
    const draftsStore = useDraftsStore()

    const draftData: SaveDraftDto = {
      title: '測試草稿',
      content: '這是測試內容',
      parseMode: MessageParseMode.Markdown,
      selectedGroupIds: ['group-1', 'group-2'],
    }

    draftsStore.saveUnsavedDraft(draftData)

    // 檢查 localStorage
    const saved = localStorage.getItem('broadcast_unsaved_draft')
    expect(saved).toBeTruthy()
    expect(JSON.parse(saved!)).toEqual(draftData)

    // 檢查 store 狀態
    expect(draftsStore.unsavedDraft).toEqual(draftData)
  })

  it('應該能從 localStorage 載入未儲存草稿', () => {
    const draftsStore = useDraftsStore()

    const draftData: SaveDraftDto = {
      title: '測試草稿',
      content: '這是測試內容',
      parseMode: MessageParseMode.Plain,
      selectedGroupIds: ['group-1'],
    }

    // 直接寫入 localStorage（模擬之前儲存的資料）
    localStorage.setItem('broadcast_unsaved_draft', JSON.stringify(draftData))

    // 載入草稿
    const loaded = draftsStore.loadUnsavedDraft()

    expect(loaded).toEqual(draftData)
    expect(draftsStore.unsavedDraft).toEqual(draftData)
  })

  it('應該能清除 localStorage 中的未儲存草稿', () => {
    const draftsStore = useDraftsStore()

    const draftData: SaveDraftDto = {
      title: '測試草稿',
      content: '這是測試內容',
      parseMode: MessageParseMode.HTML,
      selectedGroupIds: ['group-1', 'group-2', 'group-3'],
    }

    // 先儲存
    draftsStore.saveUnsavedDraft(draftData)
    expect(localStorage.getItem('broadcast_unsaved_draft')).toBeTruthy()

    // 清除
    draftsStore.clearUnsavedDraft()

    // 驗證已清除
    expect(localStorage.getItem('broadcast_unsaved_draft')).toBeNull()
    expect(draftsStore.unsavedDraft).toBeNull()
  })

  it('localStorage 中沒有資料時，載入應該回傳 null', () => {
    const draftsStore = useDraftsStore()

    const loaded = draftsStore.loadUnsavedDraft()

    expect(loaded).toBeNull()
    expect(draftsStore.unsavedDraft).toBeNull()
  })

  it('localStorage 資料損壞時，應該正常處理', () => {
    const draftsStore = useDraftsStore()

    // 寫入無效的 JSON
    localStorage.setItem('broadcast_unsaved_draft', 'invalid json {')

    const loaded = draftsStore.loadUnsavedDraft()

    expect(loaded).toBeNull()
    expect(draftsStore.unsavedDraft).toBeNull()
  })

  it('應該正確處理包含特殊字元的草稿內容', () => {
    const draftsStore = useDraftsStore()

    const draftData: SaveDraftDto = {
      title: '特殊字元測試 "引號" \'單引號\'',
      content: '包含換行\n和特殊符號 <>&"\'',
      parseMode: MessageParseMode.Markdown,
      selectedGroupIds: ['group-1'],
    }

    draftsStore.saveUnsavedDraft(draftData)
    const loaded = draftsStore.loadUnsavedDraft()

    expect(loaded).toEqual(draftData)
  })

  it('應該正確處理空陣列的 selectedGroupIds', () => {
    const draftsStore = useDraftsStore()

    const draftData: SaveDraftDto = {
      title: '空群組測試',
      content: '測試內容',
      parseMode: MessageParseMode.Plain,
      selectedGroupIds: [],
    }

    draftsStore.saveUnsavedDraft(draftData)
    const loaded = draftsStore.loadUnsavedDraft()

    expect(loaded).toEqual(draftData)
    expect(loaded?.selectedGroupIds).toEqual([])
  })
})
