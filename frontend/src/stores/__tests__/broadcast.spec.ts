import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useBroadcastStore } from '@/stores/broadcast'
import { MessageParseMode } from '@/types/models'
import api from '@/services/api'

vi.mock('@/services/api')

describe('broadcastStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('初始狀態', () => {
    it('應該有正確的初始值', () => {
      const store = useBroadcastStore()

      expect(store.message).toBe('')
      expect(store.parseMode).toBe(MessageParseMode.Plain)
      expect(store.selectedGroupIds).toEqual([])
      expect(store.attachments).toEqual([])
      expect(store.isSending).toBe(false)
      expect(store.sendError).toBeNull()
    })
  })

  describe('訊息管理', () => {
    it('應該能設定訊息內容', () => {
      const store = useBroadcastStore()
      const testMessage = '測試廣播訊息'

      store.setMessage(testMessage)

      expect(store.message).toBe(testMessage)
    })

    it('應該能切換解析模式', () => {
      const store = useBroadcastStore()

      store.setParseMode(MessageParseMode.Markdown)
      expect(store.parseMode).toBe(MessageParseMode.Markdown)

      store.setParseMode(MessageParseMode.HTML)
      expect(store.parseMode).toBe(MessageParseMode.HTML)
    })

    it('應該能清空訊息', () => {
      const store = useBroadcastStore()

      store.setMessage('測試訊息')
      store.setParseMode(MessageParseMode.Markdown)
      store.clearMessage()

      expect(store.message).toBe('')
      expect(store.parseMode).toBe(MessageParseMode.Plain)
    })
  })

  describe('群組選擇', () => {
    it('應該能設定選擇的群組', () => {
      const store = useBroadcastStore()
      const groupIds = ['group-1', 'group-2', 'group-3']

      store.setSelectedGroups(groupIds)

      expect(store.selectedGroupIds).toEqual(groupIds)
      expect(store.selectedGroupCount).toBe(3)
    })

    it('應該能清空群組選擇', () => {
      const store = useBroadcastStore()

      store.setSelectedGroups(['group-1', 'group-2'])
      store.setSelectedGroups([])

      expect(store.selectedGroupIds).toEqual([])
      expect(store.selectedGroupCount).toBe(0)
    })
  })

  describe('發送條件驗證', () => {
    it('canSend 應該在條件滿足時返回 true', () => {
      const store = useBroadcastStore()

      store.setMessage('測試訊息')
      store.setSelectedGroups(['group-1'])

      expect(store.canSend).toBe(true)
    })

    it('canSend 應該在訊息為空時返回 false', () => {
      const store = useBroadcastStore()

      store.setMessage('')
      store.setSelectedGroups(['group-1'])

      expect(store.canSend).toBe(false)
    })

    it('canSend 應該在未選擇群組時返回 false', () => {
      const store = useBroadcastStore()

      store.setMessage('測試訊息')
      store.setSelectedGroups([])

      expect(store.canSend).toBe(false)
    })

    it('canSend 應該在發送中時返回 false', () => {
      const store = useBroadcastStore()

      store.setMessage('測試訊息')
      store.setSelectedGroups(['group-1'])
      store.isSending = true

      expect(store.canSend).toBe(false)
    })
  })

  describe('發送廣播', () => {
    it('成功發送應該返回 true 並清空表單', async () => {
      const store = useBroadcastStore()
      const mockResponse = {
        data: {
          success: true,
          data: {
            id: 'broadcast-1',
            senderId: 'user-1',
            senderName: 'Admin',
            sentAt: new Date(),
            messageSnapshot: {
              content: '測試訊息',
              parseMode: MessageParseMode.Plain,
              attachments: [],
            },
            totalGroups: 2,
            successCount: 2,
            failedCount: 0,
            results: [],
            overallStatus: 'completed',
            createdAt: new Date(),
            completedAt: new Date(),
          },
        },
      }

      vi.mocked(api.post).mockResolvedValueOnce(mockResponse)

      store.setMessage('測試訊息')
      store.setSelectedGroups(['group-1', 'group-2'])

      const result = await store.sendBroadcast()

      expect(result).toBe(true)
      expect(store.message).toBe('')
      expect(store.parseMode).toBe(MessageParseMode.Plain)
      expect(store.isSending).toBe(false)
      expect(store.sendError).toBeNull()
    })

    it('發送失敗應該返回 false 並設定錯誤', async () => {
      const store = useBroadcastStore()
      const mockResponse = {
        data: {
          success: false,
          error: {
            code: 'SEND_FAILED',
            message: 'Broadcast failed',
          },
        },
      }

      vi.mocked(api.post).mockResolvedValueOnce(mockResponse)

      store.setMessage('測試訊息')
      store.setSelectedGroups(['group-1'])

      const result = await store.sendBroadcast()

      expect(result).toBe(false)
      expect(store.sendError).toBe('Broadcast failed')
    })

    it('網路錯誤應該被捕捉', async () => {
      const store = useBroadcastStore()

      vi.mocked(api.post).mockRejectedValueOnce(new Error('Network error'))

      store.setMessage('測試訊息')
      store.setSelectedGroups(['group-1'])

      const result = await store.sendBroadcast()

      expect(result).toBe(false)
      expect(store.sendError).toContain('Network error')
    })
  })

  describe('clearAll', () => {
    it('應該清空所有狀態', () => {
      const store = useBroadcastStore()

      store.setMessage('測試訊息')
      store.setParseMode(MessageParseMode.Markdown)
      store.setSelectedGroups(['group-1', 'group-2'])
      store.sendError = '測試錯誤'

      store.clearAll()

      expect(store.message).toBe('')
      expect(store.parseMode).toBe(MessageParseMode.Plain)
      expect(store.selectedGroupIds).toEqual([])
      expect(store.sendError).toBeNull()
    })
  })
})
