import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useBroadcastStore } from '@/stores/broadcast'
import { MessageParseMode, SendStatus } from '@/types/models'
import api from '@/services/api'
import type { GroupSendResult } from '@/types/models'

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

    it('應該清空發送結果', () => {
      const store = useBroadcastStore()

      // 手動設定一些發送結果
      store.sendingResults = [
        {
          groupId: '1',
          groupName: '測試群組',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
      ]

      store.clearAll()

      expect(store.sendingResults).toEqual([])
    })
  })

  describe('發送進度追蹤 (sendingResults)', () => {
    it('初始狀態應該為空陣列', () => {
      const store = useBroadcastStore()

      expect(store.sendingResults).toEqual([])
    })

    it('發送時應該初始化 sendingResults', async () => {
      const store = useBroadcastStore()

      // Mock groupsStore
      vi.mock('@/stores/groups', () => ({
        useGroupsStore: () => ({
          getGroupById: (id: string) => ({
            id,
            name: `群組 ${id}`,
          }),
        }),
      }))

      const mockResults: GroupSendResult[] = [
        {
          groupId: 'group-1',
          groupName: '測試群組 1',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
        {
          groupId: 'group-2',
          groupName: '測試群組 2',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
      ]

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
            results: mockResults,
            overallStatus: 'completed',
            createdAt: new Date(),
            completedAt: new Date(),
          },
        },
      }

      vi.mocked(api.post).mockResolvedValueOnce(mockResponse)

      store.setMessage('測試訊息')
      store.setSelectedGroups(['group-1', 'group-2'])

      await store.sendBroadcast()

      // 驗證 sendingResults 被更新
      expect(store.sendingResults).toHaveLength(2)
      expect(store.sendingResults[0]?.groupId).toBe('group-1')
      expect(store.sendingResults[1]?.groupId).toBe('group-2')
    })

    it('clearSendingResults 應該清空發送結果', () => {
      const store = useBroadcastStore()

      store.sendingResults = [
        {
          groupId: '1',
          groupName: '測試群組',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
      ]

      store.clearSendingResults()

      expect(store.sendingResults).toEqual([])
    })
  })

  describe('重試失敗群組 (retryFailedGroups)', () => {
    it('應該能重試失敗的群組', async () => {
      const store = useBroadcastStore()

      // 設定初始發送結果
      const initialResults: GroupSendResult[] = [
        {
          groupId: 'group-1',
          groupName: '成功群組',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
        {
          groupId: 'group-2',
          groupName: '失敗群組 1',
          status: SendStatus.Failed,
          sentAt: null,
          errorMessage: '錯誤',
        },
        {
          groupId: 'group-3',
          groupName: '失敗群組 2',
          status: SendStatus.Failed,
          sentAt: null,
          errorMessage: '錯誤',
        },
      ]

      store.sendingResults = [...initialResults]
      store.setMessage('測試訊息')

      // Mock 重試成功
      const retryResults: GroupSendResult[] = [
        {
          groupId: 'group-2',
          groupName: '失敗群組 1',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
        {
          groupId: 'group-3',
          groupName: '失敗群組 2',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
      ]

      const mockResponse = {
        data: {
          success: true,
          data: {
            id: 'broadcast-2',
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
            results: retryResults,
            overallStatus: 'completed',
            createdAt: new Date(),
            completedAt: new Date(),
          },
        },
      }

      vi.mocked(api.post).mockResolvedValueOnce(mockResponse)

      const result = await store.retryFailedGroups(['group-2', 'group-3'])

      expect(result).toBe(true)
      // 驗證失敗群組的狀態被更新為成功
      expect(store.sendingResults[1]?.status).toBe(SendStatus.Success)
      expect(store.sendingResults[2]?.status).toBe(SendStatus.Success)
    })

    it('空的群組 IDs 應該返回 false', async () => {
      const store = useBroadcastStore()

      const result = await store.retryFailedGroups([])

      expect(result).toBe(false)
    })

    it('重試失敗應該設定錯誤訊息', async () => {
      const store = useBroadcastStore()

      store.sendingResults = [
        {
          groupId: 'group-1',
          groupName: '失敗群組',
          status: SendStatus.Failed,
          sentAt: null,
        },
      ]
      store.setMessage('測試訊息')

      vi.mocked(api.post).mockRejectedValueOnce(new Error('重試失敗'))

      const result = await store.retryFailedGroups(['group-1'])

      expect(result).toBe(false)
      expect(store.sendError).toContain('重試失敗')
    })

    it('重試時應該將群組狀態設為 Sending', async () => {
      const store = useBroadcastStore()

      store.sendingResults = [
        {
          groupId: 'group-1',
          groupName: '失敗群組',
          status: SendStatus.Failed,
          sentAt: null,
        },
      ]
      store.setMessage('測試訊息')

      // Mock 一個緩慢的 API 回應來檢查中間狀態
      vi.mocked(api.post).mockImplementation(async () => {
        // 在這個時間點檢查狀態
        const currentStatus = store.sendingResults[0]?.status
        expect(currentStatus).toBe(SendStatus.Sending)

        return {
          data: {
            success: true,
            data: {
              results: [
                {
                  groupId: 'group-1',
                  groupName: '失敗群組',
                  status: SendStatus.Success,
                  sentAt: new Date(),
                },
              ],
            },
          },
        }
      })

      await store.retryFailedGroups(['group-1'])
    })
  })
})
