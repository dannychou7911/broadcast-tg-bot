import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import SendingProgress from '../broadcast/SendingProgress.vue'
import { SendStatus } from '@/types/models'
import type { GroupSendResult } from '@/types/models'

describe('SendingProgress.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  // 測試用的模擬資料
  const createMockResults = (overrides?: Partial<GroupSendResult>[]): GroupSendResult[] => {
    const defaults: GroupSendResult[] = [
      {
        groupId: '1',
        groupName: '測試群組 1',
        status: SendStatus.Success,
        sentAt: new Date(),
      },
      {
        groupId: '2',
        groupName: '測試群組 2',
        status: SendStatus.Success,
        sentAt: new Date(),
      },
      {
        groupId: '3',
        groupName: '測試群組 3',
        status: SendStatus.Failed,
        sentAt: null,
        errorMessage: 'Bot 不在群組中',
      },
      {
        groupId: '4',
        groupName: '測試群組 4',
        status: SendStatus.Pending,
        sentAt: null,
      },
      {
        groupId: '5',
        groupName: '測試群組 5',
        status: SendStatus.Sending,
        sentAt: null,
      },
    ]

    if (overrides && overrides.length > 0) {
      return overrides.map((override, index) => ({
        groupId: defaults[index]?.groupId || `${index + 1}`,
        groupName: defaults[index]?.groupName || `群組 ${index + 1}`,
        status: defaults[index]?.status || SendStatus.Pending,
        sentAt: defaults[index]?.sentAt || null,
        ...override,
      }))
    }

    return defaults
  }

  describe('基本渲染', () => {
    it('應該渲染標題', () => {
      const wrapper = mount(SendingProgress, {
        props: {
          results: [],
          isActive: false,
        },
      })

      expect(wrapper.find('h3').text()).toBe('發送進度')
    })

    it('當 isActive 為 true 時應該顯示「發送中」指示器', () => {
      const wrapper = mount(SendingProgress, {
        props: {
          results: createMockResults(),
          isActive: true,
        },
      })

      expect(wrapper.text()).toContain('發送中...')
    })

    it('當 results 為空時應該顯示「尚無發送記錄」', () => {
      const wrapper = mount(SendingProgress, {
        props: {
          results: [],
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('尚無發送記錄')
    })
  })

  describe('進度計算', () => {
    it('應該正確計算統計資料', () => {
      const results = createMockResults()
      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      // 驗證統計數字顯示
      const text = wrapper.text()
      expect(text).toContain('5') // 總計
      expect(text).toContain('2') // 成功 (group 1, 2)
      expect(text).toContain('1') // 失敗 (group 3)
      expect(text).toContain('2') // 進行中 (group 4 pending + group 5 sending)
    })

    it('應該正確計算進度百分比', () => {
      // 2 成功 + 1 失敗 = 3 完成 / 5 總計 = 60%
      const results = createMockResults()
      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('60%')
    })

    it('當所有群組都完成時進度應該是 100%', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '群組 1',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
        {
          groupId: '2',
          groupName: '群組 2',
          status: SendStatus.Failed,
          sentAt: null,
          errorMessage: '錯誤',
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('100%')
    })

    it('當沒有結果時進度應該是 0%', () => {
      const wrapper = mount(SendingProgress, {
        props: {
          results: [],
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('0%')
    })
  })

  describe('群組狀態顯示', () => {
    it('應該顯示所有群組', () => {
      const results = createMockResults()
      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      results.forEach((result) => {
        expect(wrapper.text()).toContain(result.groupName)
      })
    })

    it('應該顯示失敗群組的錯誤訊息', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '失敗群組',
          status: SendStatus.Failed,
          sentAt: null,
          errorMessage: 'Bot 權限不足',
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('Bot 權限不足')
    })

    it('應該為成功狀態顯示正確的文字和樣式', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '成功群組',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('成功')
      // 檢查綠色樣式類別
      expect(wrapper.html()).toContain('bg-green-100')
      expect(wrapper.html()).toContain('text-green-800')
    })

    it('應該為失敗狀態顯示正確的文字和樣式', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '失敗群組',
          status: SendStatus.Failed,
          sentAt: null,
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('失敗')
      // 檢查紅色樣式類別
      expect(wrapper.html()).toContain('bg-red-100')
      expect(wrapper.html()).toContain('text-red-800')
    })

    it('應該為發送中狀態顯示正確的文字和樣式', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '發送中群組',
          status: SendStatus.Sending,
          sentAt: null,
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('發送中')
      // 檢查藍色樣式類別
      expect(wrapper.html()).toContain('bg-blue-100')
      expect(wrapper.html()).toContain('text-blue-800')
    })

    it('應該為等待中狀態顯示正確的文字和樣式', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '等待群組',
          status: SendStatus.Pending,
          sentAt: null,
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('等待中')
      // 檢查灰色樣式類別
      expect(wrapper.html()).toContain('bg-gray-100')
      expect(wrapper.html()).toContain('text-gray-600')
    })
  })

  describe('重試功能', () => {
    it('當有失敗群組且非發送中時應該顯示重試按鈕', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '成功群組',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
        {
          groupId: '2',
          groupName: '失敗群組',
          status: SendStatus.Failed,
          sentAt: null,
          errorMessage: '錯誤',
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('重試失敗的群組')
    })

    it('當正在發送中時不應該顯示重試按鈕', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '失敗群組',
          status: SendStatus.Failed,
          sentAt: null,
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: true, // 正在發送中
        },
      })

      expect(wrapper.text()).not.toContain('重試失敗的群組')
    })

    it('當沒有失敗群組時不應該顯示重試按鈕', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '成功群組',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).not.toContain('重試失敗的群組')
    })

    it('點擊重試按鈕應該觸發 retry 事件並傳遞失敗的群組 IDs', async () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '成功群組',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
        {
          groupId: '2',
          groupName: '失敗群組 1',
          status: SendStatus.Failed,
          sentAt: null,
        },
        {
          groupId: '3',
          groupName: '失敗群組 2',
          status: SendStatus.Failed,
          sentAt: null,
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      // 找到所有按鈕，取包含「重試失敗的群組」文字的按鈕
      const buttons = wrapper.findAll('button')
      const retryButton = buttons.find((btn) => btn.text().includes('重試失敗的群組'))
      expect(retryButton).toBeDefined()

      await retryButton!.trigger('click')

      // 驗證事件被觸發
      expect(wrapper.emitted('retry')).toBeTruthy()

      // 驗證傳遞的參數包含兩個失敗群組的 ID
      const emittedEvents = wrapper.emitted('retry')
      expect(emittedEvents).toHaveLength(1)
      expect(emittedEvents![0]).toEqual([['2', '3']])
    })

    it('應該顯示失敗群組的數量', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '失敗群組 1',
          status: SendStatus.Failed,
          sentAt: null,
        },
        {
          groupId: '2',
          groupName: '失敗群組 2',
          status: SendStatus.Failed,
          sentAt: null,
        },
        {
          groupId: '3',
          groupName: '失敗群組 3',
          status: SendStatus.Failed,
          sentAt: null,
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      expect(wrapper.text()).toContain('3')
      expect(wrapper.text()).toContain('個群組發送失敗')
    })
  })

  describe('進度條', () => {
    it('進度條寬度應該與進度百分比一致', () => {
      const results: GroupSendResult[] = [
        {
          groupId: '1',
          groupName: '成功',
          status: SendStatus.Success,
          sentAt: new Date(),
        },
        {
          groupId: '2',
          groupName: '等待',
          status: SendStatus.Pending,
          sentAt: null,
        },
      ]

      const wrapper = mount(SendingProgress, {
        props: {
          results,
          isActive: false,
        },
      })

      // 1 成功 / 2 總計 = 50%
      const progressBar = wrapper.find('[role="progressbar"]')
      expect(progressBar.attributes('style')).toContain('width: 50%')
      expect(progressBar.attributes('aria-valuenow')).toBe('50')
    })
  })
})
