import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useDraftConflict } from '../useDraftConflict'
import type { Draft } from '@/types/models'

// Mock logger
vi.mock('@/utils/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  },
}))

describe('useDraftConflict', () => {
  const createMockDraft = (overrides: Partial<Draft> = {}): Draft => ({
    id: 'draft-1',
    title: '測試草稿',
    content: '測試內容',
    parseMode: 'markdown',
    selectedGroupIds: ['group-1', 'group-2'],
    attachments: [],
    createdBy: 'user-1',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
    status: 'draft',
    lastModifiedBy: 'user-1',
    ...overrides,
  })

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('應該正確初始化', () => {
    const { currentConflict, hasUnresolvedConflict } = useDraftConflict()

    expect(currentConflict.value).toBeNull()
    expect(hasUnresolvedConflict.value).toBe(false)
  })

  it('新草稿不應有衝突', () => {
    const { checkConflict } = useDraftConflict()
    const localDraft = createMockDraft()

    const result = checkConflict(localDraft, null)

    expect(result.hasConflict).toBe(false)
    expect(result.localVersion).toBe(localDraft)
    expect(result.serverVersion).toBeNull()
    expect(result.conflictType).toBeNull()
  })

  it('相同的草稿不應有衝突', () => {
    const { checkConflict } = useDraftConflict()
    const draft = createMockDraft()

    const result = checkConflict(draft, draft)

    expect(result.hasConflict).toBe(false)
  })

  it('應該檢測到並行編輯衝突', () => {
    const { checkConflict, currentConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      content: '本地內容',
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      content: '伺服器內容',
      updatedAt: new Date('2024-01-01T11:00:00Z'), // 比本地新
    })

    const result = checkConflict(localDraft, serverDraft)

    expect(result.hasConflict).toBe(true)
    expect(result.conflictType).toBe('concurrent-edit')
    expect(result.localVersion).toBe(localDraft)
    expect(result.serverVersion).toBe(serverDraft)
    expect(currentConflict.value).toEqual(result)
  })

  it('不同 ID 的草稿不應檢查衝突', () => {
    const { checkConflict } = useDraftConflict()

    const localDraft = createMockDraft({ id: 'draft-1' })
    const serverDraft = createMockDraft({ id: 'draft-2' })

    const result = checkConflict(localDraft, serverDraft)

    expect(result.hasConflict).toBe(false)
  })

  it('應該檢測群組選擇變更', () => {
    const { checkConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      selectedGroupIds: ['group-1'],
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      selectedGroupIds: ['group-1', 'group-2'],
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    })

    const result = checkConflict(localDraft, serverDraft)

    expect(result.hasConflict).toBe(true)
    expect(result.conflictType).toBe('concurrent-edit')
  })

  it('應該檢測解析模式變更', () => {
    const { checkConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      parseMode: 'markdown',
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      parseMode: 'html',
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    })

    const result = checkConflict(localDraft, serverDraft)

    expect(result.hasConflict).toBe(true)
  })

  it('保留本地版本應該返回本地草稿', () => {
    const { checkConflict, resolveConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      content: '本地內容',
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      content: '伺服器內容',
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    })

    const conflict = checkConflict(localDraft, serverDraft)
    const resolved = resolveConflict(conflict, 'keep-local')

    expect(resolved).toEqual(localDraft)
  })

  it('保留伺服器版本應該返回伺服器草稿', () => {
    const { checkConflict, resolveConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      content: '本地內容',
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      content: '伺服器內容',
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    })

    const conflict = checkConflict(localDraft, serverDraft)
    const resolved = resolveConflict(conflict, 'keep-server')

    expect(resolved).toEqual(serverDraft)
  })

  it('合併版本應該合併群組', () => {
    const { checkConflict, resolveConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      content: '本地內容',
      selectedGroupIds: ['group-1', 'group-2'],
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      content: '伺服器內容',
      selectedGroupIds: ['group-2', 'group-3'],
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    })

    const conflict = checkConflict(localDraft, serverDraft)
    const resolved = resolveConflict(conflict, 'merge')

    expect(resolved).toBeDefined()
    expect(resolved?.selectedGroupIds).toHaveLength(3)
    expect(resolved?.selectedGroupIds).toContain('group-1')
    expect(resolved?.selectedGroupIds).toContain('group-2')
    expect(resolved?.selectedGroupIds).toContain('group-3')
    // 合併時使用本地的內容
    expect(resolved?.content).toBe('本地內容')
  })

  it('解決衝突後應該清除 currentConflict', () => {
    const { checkConflict, resolveConflict, currentConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      content: '本地內容',
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      content: '伺服器內容',
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    })

    const conflict = checkConflict(localDraft, serverDraft)
    expect(currentConflict.value).not.toBeNull()

    resolveConflict(conflict, 'keep-local')
    expect(currentConflict.value).toBeNull()
  })

  it('嘗試解決無衝突應該返回 null', () => {
    const { checkConflict, resolveConflict } = useDraftConflict()

    const draft = createMockDraft()
    const conflict = checkConflict(draft, draft)

    const resolved = resolveConflict(conflict, 'keep-local')
    expect(resolved).toBeNull()
  })

  it('clearConflict 應該清除當前衝突', () => {
    const { checkConflict, clearConflict, currentConflict, hasUnresolvedConflict } =
      useDraftConflict()

    const localDraft = createMockDraft({
      content: '本地內容',
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      content: '伺服器內容',
      updatedAt: new Date('2024-01-01T11:00:00Z'),
    })

    checkConflict(localDraft, serverDraft)
    expect(hasUnresolvedConflict.value).toBe(true)

    clearConflict()
    expect(currentConflict.value).toBeNull()
    expect(hasUnresolvedConflict.value).toBe(false)
  })

  it('應該忽略時間更新但內容相同的情況', () => {
    const { checkConflict } = useDraftConflict()

    const localDraft = createMockDraft({
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    })

    const serverDraft = createMockDraft({
      updatedAt: new Date('2024-01-01T11:00:00Z'), // 時間更新
      // 但內容完全相同
    })

    const result = checkConflict(localDraft, serverDraft)

    expect(result.hasConflict).toBe(false)
  })
})
