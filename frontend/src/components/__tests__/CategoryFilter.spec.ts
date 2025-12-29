import { describe, it, expect, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import CategoryFilter from '@/components/categories/CategoryFilter.vue'
import type { Category } from '@/types/models'

describe('CategoryFilter', () => {
  let wrapper: VueWrapper
  let selectedIds: string[]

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
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
    {
      id: 'cat-3',
      name: '內部群組',
      color: '#F59E0B',
      createdBy: 'admin',
      createdAt: new Date('2024-01-03'),
      updatedAt: new Date('2024-01-03'),
    },
  ]

  beforeEach(() => {
    setActivePinia(createPinia())
    selectedIds = []

    wrapper = mount(CategoryFilter, {
      props: {
        categories: mockCategories,
        selectedCategoryIds: selectedIds,
        onChange: (ids: string[]) => {
          selectedIds = ids
        },
        onClear: () => {
          selectedIds = []
        },
      },
    })
  })

  describe('基本顯示', () => {
    it('應該渲染分類篩選元件', () => {
      expect(wrapper.exists()).toBe(true)
    })

    it('應該顯示所有分類選項', () => {
      const categoryButtons = wrapper.findAll('[data-testid^="category-"]')
      expect(categoryButtons.length).toBeGreaterThanOrEqual(3)
    })

    it('應該顯示分類名稱', () => {
      const categoryButton = wrapper.find('[data-testid="category-cat-1"]')
      expect(categoryButton.exists()).toBe(true)
      expect(categoryButton.text()).toContain('技術群組')
    })

    it('當沒有分類時應該顯示提示', async () => {
      await wrapper.setProps({
        categories: [],
      })

      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('尚未建立任何分類')
    })
  })

  describe('分類選擇', () => {
    it('點擊分類按鈕應該發送 change 事件', async () => {
      const categoryButton = wrapper.find('[data-testid="category-cat-1"]')
      await categoryButton.trigger('click')

      expect(wrapper.emitted('change')).toBeTruthy()
      expect(wrapper.emitted('change')?.[0]).toEqual([['cat-1']])
    })

    it('可以同時選擇多個分類', async () => {
      const cat1Button = wrapper.find('[data-testid="category-cat-1"]')
      const cat2Button = wrapper.find('[data-testid="category-cat-2"]')

      await cat1Button.trigger('click')
      await cat2Button.trigger('click')

      const changeEvents = wrapper.emitted('change')
      expect(changeEvents).toBeTruthy()
      expect(changeEvents?.length).toBeGreaterThanOrEqual(2)
    })
  })

  describe('視覺樣式', () => {
    it('應該顯示分類顏色標籤', () => {
      const colorBadge = wrapper.find('[data-testid="category-color-cat-1"]')

      expect(colorBadge.exists()).toBe(true)
      // 顏色會被轉換成 RGB 格式
      expect(colorBadge.attributes('style')).toBeTruthy()
    })
  })

  describe('全選/清除功能', () => {
    it('應該有全選按鈕', () => {
      const selectAllButton = wrapper.find('[data-testid="select-all-button"]')
      expect(selectAllButton.exists()).toBe(true)
    })

    it('點擊全選應該發送所有分類 ID', async () => {
      const selectAllButton = wrapper.find('[data-testid="select-all-button"]')
      await selectAllButton.trigger('click')

      const changeEvents = wrapper.emitted('change')
      expect(changeEvents).toBeTruthy()
      const lastEvent = changeEvents?.[changeEvents.length - 1]
      expect(lastEvent).toBeTruthy()
      expect(lastEvent?.[0]).toHaveLength(3)
    })

    it('選擇分類後應該顯示清除按鈕', async () => {
      // 更新 props 模擬已選擇狀態
      await wrapper.setProps({
        selectedCategoryIds: ['cat-1'],
      })
      await wrapper.vm.$nextTick()

      const clearButton = wrapper.find('[data-testid="clear-all-button"]')
      expect(clearButton.exists()).toBe(true)
    })

    it('點擊清除應該發送 clear 事件', async () => {
      // 更新 props 模擬已選擇狀態
      await wrapper.setProps({
        selectedCategoryIds: ['cat-1', 'cat-2'],
      })
      await wrapper.vm.$nextTick()

      const clearButton = wrapper.find('[data-testid="clear-all-button"]')
      await clearButton.trigger('click')

      expect(wrapper.emitted('clear')).toBeTruthy()
    })
  })

  describe('計數顯示', () => {
    it('應該顯示已選分類數量', async () => {
      await wrapper.setProps({
        selectedCategoryIds: ['cat-1', 'cat-2'],
      })
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('已選擇 2 個')
    })

    it('未選擇時應該顯示適當提示', () => {
      expect(wrapper.text()).toContain('未選擇任何分類')
    })
  })

  describe('緊湊模式', () => {
    it('compact 模式應該使用較小的 padding', async () => {
      await wrapper.setProps({
        compact: true,
      })
      await wrapper.vm.$nextTick()

      const container = wrapper.find('[data-testid="category-filter"]')
      expect(container.classes()).toContain('p-2')
    })
  })

  describe('鍵盤導航', () => {
    it('分類按鈕應該可以用鍵盤聚焦', () => {
      const categoryButton = wrapper.find('[data-testid="category-cat-1"]')
      expect(categoryButton.attributes('tabindex')).toBe('0')
    })

    it('Enter 鍵應該觸發選擇', async () => {
      const categoryButton = wrapper.find('[data-testid="category-cat-1"]')
      await categoryButton.trigger('keypress', { key: 'Enter' })

      const changeEvents = wrapper.emitted('change')
      expect(changeEvents).toBeTruthy()
    })

    it('Space 鍵應該觸發選擇', async () => {
      const categoryButton = wrapper.find('[data-testid="category-cat-1"]')
      await categoryButton.trigger('keypress', { key: ' ' })

      const changeEvents = wrapper.emitted('change')
      expect(changeEvents).toBeTruthy()
    })
  })

  describe('輔助功能', () => {
    it('應該有適當的 ARIA 標籤', () => {
      const categoryButton = wrapper.find('[data-testid="category-cat-1"]')
      expect(categoryButton.attributes('aria-label')).toContain('技術群組')
      expect(categoryButton.attributes('aria-pressed')).toBeDefined()
    })

    it('選中狀態應該反映在 ARIA 屬性中', async () => {
      const categoryButton = wrapper.find('[data-testid="category-cat-1"]')

      // 初始狀態應該是未選中
      expect(categoryButton.attributes('aria-pressed')).toBe('false')

      // 更新為選中狀態
      await wrapper.setProps({
        selectedCategoryIds: ['cat-1'],
      })
      await wrapper.vm.$nextTick()

      expect(categoryButton.attributes('aria-pressed')).toBe('true')
    })
  })
})
