import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useBroadcast } from '../useBroadcast'
import { useBroadcastStore } from '@/stores/broadcast'
import { MessageParseMode, SendStatus } from '@/types/models'

vi.mock('@/services/api')

describe('useBroadcast', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('應該正確初始化狀態', () => {
    const { message, parseMode, selectedGroupIds, isSending, canSend, sendingResults, sendError } =
      useBroadcast()

    expect(message.value).toBe('')
    expect(parseMode.value).toBe(MessageParseMode.Plain)
    expect(selectedGroupIds.value).toEqual([])
    expect(isSending.value).toBe(false)
    expect(canSend.value).toBe(false)
    expect(sendingResults.value).toEqual([])
    expect(sendError.value).toBeNull()
  })

  it('應該能設定訊息內容', () => {
    const { message, setMessage } = useBroadcast()

    setMessage('Hello World')

    expect(message.value).toBe('Hello World')
  })

  it('應該能設定解析模式', () => {
    const { parseMode, setParseMode } = useBroadcast()

    setParseMode(MessageParseMode.Markdown)

    expect(parseMode.value).toBe(MessageParseMode.Markdown)
  })

  it('應該能設定選中的群組', () => {
    const { selectedGroupIds, setSelectedGroups } = useBroadcast()

    setSelectedGroups(['group-1', 'group-2'])

    expect(selectedGroupIds.value).toEqual(['group-1', 'group-2'])
  })

  it('canSend 應該根據條件計算', () => {
    const { canSend, setMessage, setSelectedGroups } = useBroadcast()

    // 初始狀態不可發送
    expect(canSend.value).toBe(false)

    // 只有訊息
    setMessage('Test')
    expect(canSend.value).toBe(false)

    // 有訊息和群組
    setSelectedGroups(['group-1'])
    expect(canSend.value).toBe(true)
  })

  it('應該正確識別失敗的群組', () => {
    const { failedGroupIds } = useBroadcast()
    const store = useBroadcastStore()

    // 模擬發送結果
    store.$patch({
      sendingResults: [
        {
          groupId: 'group-1',
          groupName: 'Group 1',
          status: SendStatus.Success,
          sentAt: new Date().toISOString(),
        },
        {
          groupId: 'group-2',
          groupName: 'Group 2',
          status: SendStatus.Failed,
          sentAt: null,
        },
        {
          groupId: 'group-3',
          groupName: 'Group 3',
          status: SendStatus.Failed,
          sentAt: null,
        },
      ],
    })

    expect(failedGroupIds.value).toEqual(['group-2', 'group-3'])
  })

  it('應該能清除所有狀態', () => {
    const { message, setMessage, setSelectedGroups, clearAll } = useBroadcast()

    setMessage('Test')
    setSelectedGroups(['group-1'])
    clearAll()

    expect(message.value).toBe('')
  })

  it('應該能清除錯誤', () => {
    const { sendError, clearError } = useBroadcast()
    const store = useBroadcastStore()

    // 設定錯誤
    store.$patch({ sendError: 'Test error' })
    expect(sendError.value).toBe('Test error')

    clearError()
    expect(sendError.value).toBeNull()
  })
})
