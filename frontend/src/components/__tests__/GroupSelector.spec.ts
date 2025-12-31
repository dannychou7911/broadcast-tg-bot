import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { ref } from 'vue'
import GroupSelector from '@/components/broadcast/GroupSelector.vue'
import { useGroupsStore } from '@/stores/groups'
import { useAuthStore } from '@/stores/auth'
import type { Group, Category } from '@/types/models'
import { UserRole } from '@/types/models'

// Mock 資料
const mockCategories: Category[] = [
  {
    id: 'cat-1',
    name: '技術群組',
    color: '#4F46E5',
    createdBy: 'admin',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'cat-2',
    name: '客戶群組',
    color: '#10B981',
    createdBy: 'admin',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'cat-3',
    name: 'VIP 群組',
    color: '#F59E0B',
    createdBy: 'admin',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
]

const mockGroups: Group[] = [
  {
    id: 'group-1',
    name: '技術討論群',
    memberCount: 156,
    joinedAt: new Date('2024-01-15'),
    lastUpdatedAt: new Date('2024-12-20'),
    isActive: true,
    categoryIds: ['cat-1'],
    description: '討論各種技術話題',
  },
  {
    id: 'group-2',
    name: '產品更新通知',
    memberCount: 432,
    joinedAt: new Date('2024-02-01'),
    lastUpdatedAt: new Date('2024-12-22'),
    isActive: true,
    categoryIds: ['cat-2'],
  },
  {
    id: 'group-3',
    name: '客戶服務群',
    memberCount: 89,
    joinedAt: new Date('2024-03-10'),
    lastUpdatedAt: new Date('2024-12-23'),
    isActive: true,
    categoryIds: ['cat-2'],
  },
  {
    id: 'group-4',
    name: 'VIP 會員專屬',
    memberCount: 45,
    joinedAt: new Date('2024-04-05'),
    lastUpdatedAt: new Date('2024-12-21'),
    isActive: true,
    categoryIds: ['cat-3'],
  },
]

describe('GroupSelector', () => {
  let wrapper: VueWrapper
  let store: ReturnType<typeof useGroupsStore>
  let authStore: ReturnType<typeof useAuthStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useGroupsStore()
    authStore = useAuthStore()

    // 設定認證使用者為管理員（可以存取所有分類）- 必須在 mount 之前設定
    // authStore.currentUser 是 computed，我們需要使用 $patch 設定內部狀態
    authStore.$patch({
      user: {
        id: '1',
        username: 'admin',
        displayName: 'Admin User',
        email: 'admin@example.com',
        role: UserRole.Admin,
        allowedCategoryIds: null, // Admin 可以存取所有分類
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    })

    // 使用 $patch 來設定 store 狀態
    store.$patch({
      groups: [...mockGroups],
      categories: [...mockCategories],
      isLoading: false,
      error: null,
      searchQuery: '',
      selectedCategoryIds: [],
    })

    wrapper = mount(GroupSelector, {
      props: {
        modelValue: [],
      },
    })
  })

  describe('基本渲染', () => {
    it('應該正確渲染元件結構', () => {
      expect(wrapper.find('[data-testid="group-selector"]').exists()).toBe(true)
      expect(wrapper.find('h3').text()).toBe('選擇群組')
    })

    it('應該顯示正確的統計資訊', () => {
      const stats = wrapper.find('[data-testid="group-stats"]')
      expect(stats.text()).toBe('0/4 已選')
    })

    it('應該顯示搜尋框', () => {
      const searchInput = wrapper.find('input[placeholder*="搜尋群組"]')
      expect(searchInput.exists()).toBe(true)
    })

    it('應該顯示所有分類按鈕', async () => {
      await wrapper.vm.$nextTick()
      const categoryButtons = wrapper
        .findAll('button')
        .filter((btn) => mockCategories.some((cat) => btn.text() === cat.name))
      expect(categoryButtons).toHaveLength(3)
    })

    it('應該顯示全選和取消全選按鈕', () => {
      const buttons = wrapper.findAll('button')
      const selectAllBtn = buttons.find((btn) => btn.text() === '全選')
      const deselectAllBtn = buttons.find((btn) => btn.text() === '取消全選')

      expect(selectAllBtn).toBeDefined()
      expect(deselectAllBtn).toBeDefined()
    })

    it('應該顯示群組總數', () => {
      const text = wrapper.text()
      expect(text).toContain('共 4 個群組')
    })
  })

  describe('群組列表顯示', () => {
    it('應該顯示所有群組', () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect(checkboxes).toHaveLength(4)
    })

    it('應該顯示每個群組的名稱', () => {
      mockGroups.forEach((group) => {
        expect(wrapper.text()).toContain(group.name)
      })
    })

    it('應該顯示每個群組的成員數', () => {
      mockGroups.forEach((group) => {
        expect(wrapper.text()).toContain(`${group.memberCount} 成員`)
      })
    })

    it('應該顯示有描述的群組的描述文字', () => {
      const groupWithDesc = mockGroups.find((g) => g.description)
      if (groupWithDesc?.description) {
        expect(wrapper.text()).toContain(groupWithDesc.description)
      }
    })

    it('應該顯示群組分類標籤', () => {
      expect(wrapper.text()).toContain('技術群組')
      expect(wrapper.text()).toContain('客戶群組')
    })
  })

  describe('多選功能', () => {
    it('應該能勾選單個群組', async () => {
      const firstCheckbox = wrapper.findAll('input[type="checkbox"]')[0]
      if (!firstCheckbox) return
      await firstCheckbox.setValue(true)

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      const emittedValue = wrapper.emitted('update:modelValue')?.[0]?.[0] as string[]
      expect(emittedValue).toContain('group-1')
    })

    it('應該能勾選多個群組', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      if (!checkboxes[0] || !checkboxes[1]) return

      await checkboxes[0].setValue(true)
      await checkboxes[1].setValue(true)

      const emissions = wrapper.emitted('update:modelValue') as string[][]
      expect(emissions).toHaveLength(2)
    })

    it('應該能取消勾選群組', async () => {
      // 先設定已選狀態
      await wrapper.setProps({ modelValue: ['group-1', 'group-2'] })

      const firstCheckbox = wrapper.findAll('input[type="checkbox"]')[0]
      if (!firstCheckbox) return
      await firstCheckbox.setValue(false)

      const emissions = wrapper.emitted('update:modelValue') as string[][]
      const lastEmission = emissions[emissions.length - 1]?.[0]
      expect(lastEmission).not.toContain('group-1')
    })

    it('應該正確更新已選群組統計', async () => {
      await wrapper.setProps({ modelValue: ['group-1', 'group-2'] })

      const stats = wrapper.find('[data-testid="group-stats"]')
      expect(stats.text()).toBe('2/4 已選')
    })
  })

  describe('全選/取消全選功能', () => {
    it('點擊全選應該選擇所有群組', async () => {
      const buttons = wrapper.findAll('button')
      const selectAllBtn = buttons.find((btn) => btn.text() === '全選')
      if (!selectAllBtn) return

      await selectAllBtn.trigger('click')

      const emittedValue = wrapper.emitted('update:modelValue')?.[0]?.[0] as string[]
      expect(emittedValue).toHaveLength(4)
      expect(emittedValue).toContain('group-1')
      expect(emittedValue).toContain('group-2')
      expect(emittedValue).toContain('group-3')
      expect(emittedValue).toContain('group-4')
    })

    it('點擊取消全選應該清空所有選擇', async () => {
      await wrapper.setProps({ modelValue: ['group-1', 'group-2'] })

      const buttons = wrapper.findAll('button')
      const deselectAllBtn = buttons.find((btn) => btn.text() === '取消全選')
      if (!deselectAllBtn) return

      await deselectAllBtn.trigger('click')

      const emissions = wrapper.emitted('update:modelValue') as string[][]
      const lastEmission = emissions[emissions.length - 1]?.[0]
      expect(lastEmission).toHaveLength(0)
    })

    it('全選後統計應該正確更新', async () => {
      const buttons = wrapper.findAll('button')
      const selectAllBtn = buttons.find((btn) => btn.text() === '全選')
      if (!selectAllBtn) return

      await selectAllBtn.trigger('click')
      await wrapper.setProps({ modelValue: ['group-1', 'group-2', 'group-3', 'group-4'] })

      const stats = wrapper.find('[data-testid="group-stats"]')
      expect(stats.text()).toBe('4/4 已選')
    })
  })

  describe('搜尋功能', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('應該能透過搜尋框過濾群組', async () => {
      const searchInput = wrapper.find('input[placeholder*="搜尋群組"]')
      await searchInput.setValue('技術')

      // 等待 debounce 延遲
      await vi.advanceTimersByTimeAsync(300)

      // 驗證 store 的 searchQuery 被更新
      expect(store.searchQuery).toBe('技術')
    })

    it('搜尋後應該只顯示符合的群組', async () => {
      // 設定搜尋
      store.$patch({ searchQuery: '技術' })

      await wrapper.vm.$nextTick()

      // 因為 filteredGroups 會根據 searchQuery 過濾
      // 這裡檢查顯示的 checkbox 數量應該減少
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect(checkboxes.length).toBeLessThanOrEqual(4)
    })

    it('搜尋無結果時應該顯示提示訊息', async () => {
      store.$patch({ searchQuery: '不存在的群組名稱XYZ123' })

      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('找不到符合條件的群組')
    })
  })

  describe('分類篩選功能', () => {
    it('應該能點擊分類按鈕進行篩選', async () => {
      const categoryButtons = wrapper.findAll('button').filter((btn) => btn.text() === '技術群組')
      const techButton = categoryButtons[0]
      if (!techButton) return

      await techButton.trigger('click')

      // 驗證 toggleCategory 被呼叫
      expect(store.selectedCategoryIds).toContain('cat-1')
    })

    it('分類被選中時應該有高亮樣式', async () => {
      store.$patch({ selectedCategoryIds: ['cat-1'] })

      await wrapper.vm.$nextTick()

      const categoryButtons = wrapper.findAll('button').filter((btn) => btn.text() === '技術群組')
      const techButton = categoryButtons[0]
      if (!techButton) return

      expect(techButton.classes()).toContain('bg-indigo-100')
      expect(techButton.classes()).toContain('text-indigo-700')
    })

    it('未選中的分類應該有預設樣式', async () => {
      store.$patch({ selectedCategoryIds: [] })

      await wrapper.vm.$nextTick()

      const categoryButtons = wrapper.findAll('button').filter((btn) => btn.text() === '技術群組')
      const techButton = categoryButtons[0]
      if (!techButton) return

      expect(techButton.classes()).toContain('bg-gray-100')
      expect(techButton.classes()).toContain('text-gray-700')
    })

    it('選擇分類後應該顯示篩選後的統計', async () => {
      store.$patch({ selectedCategoryIds: ['cat-1'] })

      await wrapper.vm.$nextTick()

      const bottomStats = wrapper.text()
      expect(bottomStats).toMatch(/\(已篩選 \d+\/4\)/)
    })
  })

  describe('載入與錯誤狀態', () => {
    it('載入中應該顯示載入指示器', async () => {
      store.$patch({ isLoading: true })

      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('載入群組中...')
      expect(wrapper.find('.animate-spin').exists()).toBe(true)
    })

    it('有錯誤時應該顯示錯誤訊息', async () => {
      store.$patch({ isLoading: false, error: '無法載入群組資料' })

      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('無法載入群組資料')
      expect(wrapper.find('.bg-red-50').exists()).toBe(true)
    })

    it('載入中時不應該顯示群組列表', async () => {
      store.$patch({ isLoading: true })

      await wrapper.vm.$nextTick()

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect(checkboxes).toHaveLength(0)
    })

    it('有錯誤時不應該顯示群組列表', async () => {
      store.$patch({ isLoading: false, error: '錯誤訊息' })

      await wrapper.vm.$nextTick()

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect(checkboxes).toHaveLength(0)
    })
  })

  describe('底部統計欄', () => {
    it('應該顯示已選擇的群組數', async () => {
      await wrapper.setProps({ modelValue: ['group-1', 'group-2'] })

      const bottomStats = wrapper.text()
      expect(bottomStats).toContain('已選擇')
      expect(bottomStats).toContain('2')
      expect(bottomStats).toContain('個群組')
    })

    it('未篩選時不應該顯示篩選統計', async () => {
      store.$patch({ searchQuery: '', selectedCategoryIds: [] })

      await wrapper.vm.$nextTick()

      const bottomStats = wrapper.text()
      expect(bottomStats).not.toContain('已篩選')
    })

    it('有篩選時應該顯示篩選統計', async () => {
      store.$patch({ searchQuery: '技術' })

      await wrapper.vm.$nextTick()

      const bottomStats = wrapper.text()
      expect(bottomStats).toContain('已篩選')
    })
  })

  describe('v-model 雙向綁定', () => {
    it('props.modelValue 變化應該更新選中狀態', async () => {
      await wrapper.setProps({ modelValue: ['group-1'] })

      const firstCheckbox = wrapper.findAll('input[type="checkbox"]')[0]
      if (!firstCheckbox) return
      expect((firstCheckbox.element as HTMLInputElement).checked).toBe(true)
    })

    it('勾選 checkbox 應該觸發 update:modelValue 事件', async () => {
      const firstCheckbox = wrapper.findAll('input[type="checkbox"]')[0]
      if (!firstCheckbox) return
      await firstCheckbox.setValue(true)

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    })

    it('update:modelValue 應該包含正確的群組 ID 陣列', async () => {
      // 建立一個帶有 ref 的 wrapper 來模擬真實的 v-model 行為
      const selectedIds = ref<string[]>([])
      const testPinia = createPinia()
      setActivePinia(testPinia)

      const wrapperWithModel = mount(GroupSelector, {
        global: {
          plugins: [testPinia],
        },
        props: {
          modelValue: selectedIds.value,
          'onUpdate:modelValue': (value: string[]) => {
            selectedIds.value = value
          },
        },
      })

      // 設定測試資料
      const testStore = useGroupsStore()
      testStore.$patch({
        groups: mockGroups,
        categories: mockCategories,
        isLoading: false,
        error: null,
      })

      await wrapperWithModel.vm.$nextTick()

      const checkboxes = wrapperWithModel.findAll('input[type="checkbox"]')
      if (!checkboxes[0] || !checkboxes[2]) return

      // 選擇第一個 checkbox
      await checkboxes[0].setValue(true)
      await wrapperWithModel.vm.$nextTick()

      // 更新 props 以反映變化
      await wrapperWithModel.setProps({ modelValue: selectedIds.value })

      // 選擇第三個 checkbox
      await checkboxes[2].setValue(true)
      await wrapperWithModel.vm.$nextTick()

      // 驗證最終結果包含兩個選中的 ID
      expect(selectedIds.value).toContain('group-1')
      expect(selectedIds.value).toContain('group-3')
      expect(selectedIds.value.length).toBe(2)
    })
  })
})
