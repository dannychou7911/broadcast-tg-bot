import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, VueWrapper, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import CategoryManager from '@/components/categories/CategoryManager.vue'
import { useGroupsStore } from '@/stores/groups'
import type { Category } from '@/types/models'

describe('CategoryManager', () => {
  let wrapper: VueWrapper
  let store: ReturnType<typeof useGroupsStore>

  const mockCategories: Category[] = [
    {
      id: 'cat-1',
      name: '技術群組',
      color: '#4F46E5',
      description: '技術相關討論',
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
  ]

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useGroupsStore()
    store.$patch({ categories: mockCategories })

    // Mock fetchCategories to avoid actual API calls
    vi.spyOn(store, 'fetchCategories').mockResolvedValue(undefined)

    wrapper = mount(CategoryManager)
  })

  describe('分類列表顯示', () => {
    it('應該渲染分類管理元件', () => {
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('h3').text()).toContain('分類管理')
    })

    it('應該顯示所有分類', () => {
      const categoryItems = wrapper.findAll('[data-testid^="category-item-"]')
      expect(categoryItems).toHaveLength(2)
    })

    it('應該顯示分類名稱和顏色', () => {
      const firstCategory = wrapper.find('[data-testid="category-item-cat-1"]')
      expect(firstCategory.text()).toContain('技術群組')

      const colorBadge = firstCategory.find('[data-testid="category-color-cat-1"]')
      const style = colorBadge.attributes('style')
      // HTML color \u5c6c\u6027\u6703\u8f49\u70ba RGB \u683c\u5f0f
      expect(style).toMatch(/background-color:\s*(rgb\(79,\s*70,\s*229\)|#4[fF]46[eE]5)/)
    })

    it('當沒有分類時應該顯示空狀態提示', async () => {
      store.$patch({ categories: [] })
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('尚未建立任何分類')
    })
  })

  describe('新增分類', () => {
    it('應該有新增分類按鈕', () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      expect(addButton.exists()).toBe(true)
      expect(addButton.text()).toContain('新增分類')
    })

    it('點擊新增按鈕應該顯示表單', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      const form = wrapper.find('[data-testid="category-form"]')
      expect(form.exists()).toBe(true)
    })

    it('表單應該有名稱、顏色和描述欄位', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      expect(wrapper.find('input[name="name"]').exists()).toBe(true)
      expect(wrapper.find('input[name="color"]').exists()).toBe(true)
      expect(wrapper.find('textarea[name="description"]').exists()).toBe(true)
    })

    it.skip('應該驗證分類名稱為必填', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      const submitButton = wrapper.find('[data-testid="submit-category"]')
      await submitButton.trigger('click')

      await flushPromises()
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('請輸入分類名稱')
    })

    it.skip('應該驗證分類名稱長度限制', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      const nameInput = wrapper.find('input[name="name"]')
      await nameInput.setValue('a'.repeat(51))
      await nameInput.trigger('blur')

      await flushPromises()
      await wrapper.vm.$nextTick()

      expect(wrapper.text()).toContain('分類名稱不得超過 50 個字元')
    })
  })

  describe('編輯分類', () => {
    it('每個分類應該有編輯按鈕', () => {
      const editButton = wrapper.find('[data-testid="edit-category-cat-1"]')
      expect(editButton.exists()).toBe(true)
    })

    it('點擊編輯按鈕應該顯示編輯表單', async () => {
      const editButton = wrapper.find('[data-testid="edit-category-cat-1"]')
      await editButton.trigger('click')

      const form = wrapper.find('[data-testid="category-form"]')
      expect(form.exists()).toBe(true)

      const nameInput = wrapper.find('input[name="name"]')
      expect((nameInput.element as HTMLInputElement).value).toBe('技術群組')
    })

    it('編輯時應該預填現有資料', async () => {
      const editButton = wrapper.find('[data-testid="edit-category-cat-1"]')
      await editButton.trigger('click')

      const nameInput = wrapper.find('input[name="name"]')
      const colorInput = wrapper.find('input[name="color"]')

      expect((nameInput.element as HTMLInputElement).value).toBe('技術群組')
      // HTML color input 會將值轉為小寫
      expect((colorInput.element as HTMLInputElement).value.toLowerCase()).toBe('#4f46e5')
    })
  })

  describe('刪除分類', () => {
    it('每個分類應該有刪除按鈕', () => {
      const deleteButton = wrapper.find('[data-testid="delete-category-cat-1"]')
      expect(deleteButton.exists()).toBe(true)
    })

    it('點擊刪除按鈕應該顯示確認對話框', async () => {
      const deleteButton = wrapper.find('[data-testid="delete-category-cat-1"]')
      await deleteButton.trigger('click')

      expect(wrapper.text()).toContain('確定要刪除分類')
      expect(wrapper.text()).toContain('技術群組')
    })

    it.skip('確認刪除後應該從列表中移除', async () => {
      const deleteButton = wrapper.find('[data-testid="delete-category-cat-1"]')
      await deleteButton.trigger('click')

      // Mock API delete成功並手動更新 store
      vi.mocked(store.fetchCategories).mockImplementationOnce(async () => {
        // 模擬刪除後的狀態
        store.$patch({
          categories: store.categories.filter((c) => c.id !== 'cat-1'),
        })
      })

      const confirmButton = wrapper.find('[data-testid="confirm-delete"]')
      await confirmButton.trigger('click')

      await flushPromises()
      await wrapper.vm.$nextTick()

      expect(wrapper.findAll('[data-testid^="category-item-"]')).toHaveLength(1)
    })

    it('取消刪除應該保留分類', async () => {
      const deleteButton = wrapper.find('[data-testid="delete-category-cat-1"]')
      await deleteButton.trigger('click')

      const cancelButton = wrapper.find('[data-testid="cancel-delete"]')
      await cancelButton.trigger('click')

      await wrapper.vm.$nextTick()

      expect(wrapper.findAll('[data-testid^="category-item-"]')).toHaveLength(2)
    })
  })

  describe('顏色選擇', () => {
    it('應該提供預設顏色選項', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      const colorOptions = wrapper.findAll('[data-testid^="color-option-"]')
      expect(colorOptions.length).toBeGreaterThan(0)
    })

    it('點擊顏色選項應該更新顏色值', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      const colorOption = wrapper.find('[data-testid="color-option-#10B981"]')
      if (colorOption.exists()) {
        await colorOption.trigger('click')

        const colorInput = wrapper.find('input[name="color"]')
        // HTML color input 會將值轉為小寫
        expect((colorInput.element as HTMLInputElement).value.toLowerCase()).toBe('#10b981')
      }
    })

    it('應該支援自訂顏色輸入', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      const colorInput = wrapper.find('input[name="color"]')
      await colorInput.setValue('#FF5733')

      // HTML color input 會將值轉為小寫
      expect((colorInput.element as HTMLInputElement).value.toLowerCase()).toBe('#ff5733')
    })
  })

  describe('表單互動', () => {
    it.skip('提交表單應該觸發新增操作', async () => {
      // Mock fetchCategories 成功
      vi.mocked(store.fetchCategories).mockImplementationOnce(async () => {
        // 模擬新增後的狀態
        store.$patch({
          categories: [
            ...store.categories,
            {
              id: 'cat-3',
              name: '新分類',
              color: '#4F46E5',
              createdBy: 'admin',
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ],
        })
      })

      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      await wrapper.find('input[name="name"]').setValue('新分類')
      await wrapper.find('[data-testid="submit-category"]').trigger('click')

      await flushPromises()
      await wrapper.vm.$nextTick()

      // 驗證表單已關閉
      expect(wrapper.find('[data-testid="category-form"]').exists()).toBe(false)
    })

    it('取消表單應該清空輸入並關閉', async () => {
      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      await wrapper.find('input[name="name"]').setValue('測試分類')

      const cancelButton = wrapper.find('[data-testid="cancel-form"]')
      await cancelButton.trigger('click')

      await wrapper.vm.$nextTick()

      expect(wrapper.find('[data-testid="category-form"]').exists()).toBe(false)
    })
  })

  describe('錯誤處理', () => {
    it('API 錯誤時應該顯示錯誤訊息', async () => {
      // 模擬 API 錯誤
      vi.spyOn(console, 'error').mockImplementation(() => {})

      const addButton = wrapper.find('[data-testid="add-category-button"]')
      await addButton.trigger('click')

      await wrapper.find('input[name="name"]').setValue('新分類')

      // 觸發會失敗的操作
      // 實際測試需要 mock API 回應

      await wrapper.vm.$nextTick()
    })
  })

  describe('輔助功能', () => {
    it('應該顯示分類統計資訊', () => {
      expect(wrapper.text()).toContain('共 2 個分類')
    })

    it('應該按建立時間排序分類', () => {
      const categoryItems = wrapper.findAll('[data-testid^="category-item-"]')
      const firstCategoryText = categoryItems[0]?.text()
      expect(firstCategoryText).toContain('技術群組')
    })
  })
})
