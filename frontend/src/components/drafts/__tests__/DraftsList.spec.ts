import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import DraftsList from '../DraftsList.vue'
import { useDraftsStore } from '@/stores/drafts'
import { DraftStatus } from '@/types/models'
import type { Draft, ApiResponse } from '@/types/models'
import { createRouter, createMemoryHistory } from 'vue-router'

const API_BASE = '/api'

// Setup MSW server
const server = setupServer()

beforeEach(() => {
  server.listen({ onUnhandledRequest: 'bypass' })
})

afterEach(() => server.resetHandlers())

afterAll(() => server.close())

// Mock router
const mockRouter = createRouter({
  history: createMemoryHistory(),
  routes: [
    {
      path: '/broadcast',
      name: 'broadcast',
      component: { template: '<div>Broadcast</div>' },
    },
  ],
})

// Mock drafts data
const mockActiveDrafts: Draft[] = [
  {
    id: 'draft-1',
    title: '測試草稿 1',
    content: '這是測試草稿的內容',
    parseMode: 'plain' as const,
    selectedGroupIds: ['group-1', 'group-2'],
    status: DraftStatus.Draft,
    attachments: [],
    createdBy: 'user-1',
    createdAt: new Date('2024-01-15T10:00:00Z'),
    updatedAt: new Date('2024-01-15T10:30:00Z'),
    lastModifiedBy: 'user-1',
  },
  {
    id: 'draft-2',
    title: '測試草稿 2',
    content: '另一個草稿內容',
    parseMode: 'Markdown' as const,
    selectedGroupIds: ['group-3'],
    status: DraftStatus.Draft,
    attachments: [],
    createdBy: 'user-1',
    createdAt: new Date('2024-01-14T09:00:00Z'),
    updatedAt: new Date('2024-01-14T09:15:00Z'),
    lastModifiedBy: 'user-1',
  },
]

const mockSentDrafts: Draft[] = [
  {
    id: 'draft-3',
    title: '已發送草稿',
    content: '這是已發送的內容',
    parseMode: 'HTML' as const,
    selectedGroupIds: ['group-1'],
    status: DraftStatus.Sent,
    attachments: [],
    createdBy: 'user-1',
    createdAt: new Date('2024-01-13T08:00:00Z'),
    updatedAt: new Date('2024-01-13T08:05:00Z'),
    broadcastRecordId: 'broadcast-123',
    lastModifiedBy: 'user-1',
  },
]

describe('DraftsList', () => {
  beforeEach(() => {
    setActivePinia(createPinia())

    // Setup default mock handler for drafts API
    server.use(
      http.get(`${API_BASE}/drafts`, () => {
        const response: ApiResponse<Draft[]> = {
          success: true,
          data: [],
        }
        return HttpResponse.json(response)
      })
    )
  })

  describe('標籤切換', () => {
    it('預設應該顯示草稿標籤', () => {
      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      const tabs = wrapper.find('[data-testid="drafts-tabs"]')
      const activeButton = tabs.findAll('button')[0]

      expect(activeButton.classes()).toContain('border-indigo-600')
      expect(activeButton.classes()).toContain('text-indigo-600')
    })

    it('點擊已發送標籤應該切換到已發送視圖', async () => {
      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      const tabs = wrapper.find('[data-testid="drafts-tabs"]')
      const sentButton = tabs.findAll('button')[1]

      await sentButton.trigger('click')

      expect(sentButton.classes()).toContain('border-indigo-600')
      expect(sentButton.classes()).toContain('text-indigo-600')
    })

    it('應該顯示正確的草稿數量', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: [...mockActiveDrafts, ...mockSentDrafts],
          }
          return HttpResponse.json(response)
        })
      )

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      // Wait for initial data fetch
      await vi.waitFor(() => {
        const tabs = wrapper.find('[data-testid="drafts-tabs"]')
        const buttons = tabs.findAll('button')
        expect(buttons[0].text()).toContain('2') // 草稿數量
        expect(buttons[1].text()).toContain('1') // 已發送數量
      })
    })
  })

  describe('載入狀態', () => {
    it('載入中時應該顯示載入指示器', () => {
      const draftsStore = useDraftsStore()
      draftsStore.isLoading = true

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      expect(wrapper.text()).toContain('載入草稿中...')
      expect(wrapper.find('.animate-spin').exists()).toBe(true)
    })

    it('載入完成後應該隱藏載入指示器', () => {
      const draftsStore = useDraftsStore()
      draftsStore.isLoading = false

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      expect(wrapper.text()).not.toContain('載入草稿中...')
      expect(wrapper.find('.animate-spin').exists()).toBe(false)
    })
  })

  describe('錯誤處理', () => {
    it('發生錯誤時應該顯示錯誤訊息', () => {
      const draftsStore = useDraftsStore()
      draftsStore.error = '載入草稿失敗'
      draftsStore.isLoading = false

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      expect(wrapper.text()).toContain('載入草稿失敗')
    })
  })

  describe('空狀態', () => {
    it('沒有草稿時應該顯示空狀態訊息', () => {
      const draftsStore = useDraftsStore()
      draftsStore.drafts = []
      draftsStore.isLoading = false

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      expect(wrapper.text()).toContain('尚無草稿')
      expect(wrapper.text()).toContain('開始撰寫訊息並儲存草稿')
    })

    it('已發送標籤下沒有草稿時應該顯示對應的空狀態', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: mockActiveDrafts,
          }
          return HttpResponse.json(response)
        })
      )

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      // Wait for data to load
      await vi.waitFor(() => {
        expect(wrapper.text()).toContain('測試草稿 1')
      })

      const tabs = wrapper.find('[data-testid="drafts-tabs"]')
      const sentButton = tabs.findAll('button')[1]
      await sentButton.trigger('click')

      expect(wrapper.text()).toContain('尚無已發送的草稿')
    })
  })

  describe('草稿列表顯示', () => {
    it('應該顯示所有草稿項目', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: mockActiveDrafts,
          }
          return HttpResponse.json(response)
        })
      )

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      await vi.waitFor(() => {
        expect(wrapper.text()).toContain('測試草稿 1')
        expect(wrapper.text()).toContain('測試草稿 2')
      })
    })

    it('切換到已發送標籤應該只顯示已發送的草稿', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: [...mockActiveDrafts, ...mockSentDrafts],
          }
          return HttpResponse.json(response)
        })
      )

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      // Wait for data to load
      await vi.waitFor(() => {
        expect(wrapper.text()).toContain('測試草稿 1')
      })

      const tabs = wrapper.find('[data-testid="drafts-tabs"]')
      const sentButton = tabs.findAll('button')[1]
      await sentButton.trigger('click')

      expect(wrapper.text()).toContain('已發送草稿')
      expect(wrapper.text()).not.toContain('測試草稿 1')
      expect(wrapper.text()).not.toContain('測試草稿 2')
    })
  })

  describe('載入草稿', () => {
    it('點擊載入按鈕應該導航到廣播頁面並帶上草稿 ID', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: mockActiveDrafts,
          }
          return HttpResponse.json(response)
        })
      )

      const pushSpy = vi.spyOn(mockRouter, 'push')

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      // Wait for data to load
      await vi.waitFor(() => {
        expect(wrapper.text()).toContain('測試草稿 1')
      })

      // Trigger the load event through the component instance
      const component = wrapper.vm as { handleLoadDraft: (id: string) => void }
      component.handleLoadDraft('draft-1')

      expect(pushSpy).toHaveBeenCalledWith({
        name: 'broadcast',
        query: { draftId: 'draft-1' },
      })
    })
  })

  describe('刪除草稿', () => {
    it('點擊刪除按鈕應該顯示確認對話框', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: mockActiveDrafts,
          }
          return HttpResponse.json(response)
        })
      )

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      // Wait for data to load
      await vi.waitFor(() => {
        expect(wrapper.text()).toContain('測試草稿 1')
      })

      // Trigger delete through component method
      const component = wrapper.vm as { showDeleteConfirm: (draft: Draft) => void }
      component.showDeleteConfirm(mockActiveDrafts[0])
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('確定要刪除草稿？')
      expect(wrapper.text()).toContain('測試草稿 1')
    })

    it('確認刪除應該呼叫 deleteDraft', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: mockActiveDrafts,
          }
          return HttpResponse.json(response)
        }),
        http.delete(`${API_BASE}/drafts/:id`, () => {
          return HttpResponse.json({ success: true, data: null })
        })
      )

      const draftsStore = useDraftsStore()
      const deleteSpy = vi.spyOn(draftsStore, 'deleteDraft')

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      // Wait for data to load
      await vi.waitFor(() => {
        expect(wrapper.text()).toContain('測試草稿 1')
      })

      // Trigger delete through component method
      const component = wrapper.vm as { showDeleteConfirm: (draft: Draft) => void }
      component.showDeleteConfirm(mockActiveDrafts[0])
      await wrapper.vm.$nextTick()

      // 點擊確認按鈕
      const confirmButton = wrapper.find('[data-testid="confirm-delete-draft"]')
      await confirmButton.trigger('click')

      await vi.waitFor(() => {
        expect(deleteSpy).toHaveBeenCalledWith('draft-1')
      })
    })

    it('取消刪除應該關閉確認對話框', async () => {
      server.use(
        http.get(`${API_BASE}/drafts`, () => {
          const response: ApiResponse<Draft[]> = {
            success: true,
            data: mockActiveDrafts,
          }
          return HttpResponse.json(response)
        })
      )

      const wrapper = mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      // Wait for data to load
      await vi.waitFor(() => {
        expect(wrapper.text()).toContain('測試草稿 1')
      })

      // Trigger delete through component method
      const component = wrapper.vm as { showDeleteConfirm: (draft: Draft) => void }
      component.showDeleteConfirm(mockActiveDrafts[0])
      await wrapper.vm.$nextTick()

      // 點擊取消按鈕
      const cancelButton = wrapper.find('[data-testid="cancel-delete-draft"]')
      await cancelButton.trigger('click')
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).not.toContain('確定要刪除草稿？')
    })
  })

  describe('掛載時行為', () => {
    it('應該在掛載時載入草稿', () => {
      const draftsStore = useDraftsStore()
      const fetchSpy = vi.spyOn(draftsStore, 'fetchDrafts').mockResolvedValue()

      mount(DraftsList, {
        global: {
          plugins: [mockRouter],
        },
      })

      expect(fetchSpy).toHaveBeenCalled()
    })
  })
})
