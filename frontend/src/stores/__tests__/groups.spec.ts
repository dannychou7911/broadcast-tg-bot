import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGroupsStore } from '@/stores/groups'
import type { Group, Category } from '@/types/models'
import api from '@/services/api'

vi.mock('@/services/api')

describe('groupsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('初始狀態', () => {
    it('應該有正確的初始值', () => {
      const store = useGroupsStore()

      expect(store.groups).toEqual([])
      expect(store.categories).toEqual([])
      expect(store.isLoading).toBe(false)
      expect(store.error).toBeNull()
      expect(store.searchQuery).toBe('')
      expect(store.selectedCategoryIds).toEqual([])
    })
  })

  describe('載入群組', () => {
    it('成功載入應該更新 groups 狀態', async () => {
      const store = useGroupsStore()
      const mockGroups: Group[] = [
        {
          id: 'group-1',
          name: '測試群組 1',
          memberCount: 100,
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
          isActive: true,
          categoryIds: ['cat-1'],
        },
        {
          id: 'group-2',
          name: '測試群組 2',
          memberCount: 50,
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
          isActive: true,
          categoryIds: [],
        },
      ]

      const mockResponse = {
        data: {
          success: true,
          data: mockGroups,
        },
      }

      vi.mocked(api.get).mockResolvedValueOnce(mockResponse)

      await store.fetchGroups()

      expect(store.groups).toHaveLength(2)
      expect(store.groups[0]?.name).toBe('測試群組 1')
      expect(store.isLoading).toBe(false)
      expect(store.error).toBeNull()
    })

    it('載入失敗應該設定錯誤', async () => {
      const store = useGroupsStore()

      vi.mocked(api.get).mockRejectedValueOnce(new Error('Network error'))

      await store.fetchGroups()

      expect(store.error).toContain('Network error')
      expect(store.groups).toEqual([])
    })
  })

  describe('載入分類', () => {
    it('成功載入應該更新 categories 狀態', async () => {
      const store = useGroupsStore()
      const mockCategories: Category[] = [
        {
          id: 'cat-1',
          name: '客戶群組',
          createdBy: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
          color: '#3B82F6',
        },
        {
          id: 'cat-2',
          name: '內部群組',
          createdBy: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
          color: '#10B981',
        },
      ]

      const mockResponse = {
        data: {
          success: true,
          data: mockCategories,
        },
      }

      vi.mocked(api.get).mockResolvedValueOnce(mockResponse)

      await store.fetchCategories()

      expect(store.categories).toHaveLength(2)
      expect(store.categories[0]?.name).toBe('客戶群組')
    })
  })

  describe('搜尋與篩選', () => {
    beforeEach(async () => {
      const store = useGroupsStore()
      const mockGroups: Group[] = [
        {
          id: 'group-1',
          name: 'VIP 客戶群',
          memberCount: 100,
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
          isActive: true,
          categoryIds: ['cat-1'],
        },
        {
          id: 'group-2',
          name: '一般客戶群',
          memberCount: 200,
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
          isActive: true,
          categoryIds: ['cat-1'],
        },
        {
          id: 'group-3',
          name: '內部測試群',
          memberCount: 10,
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
          isActive: true,
          categoryIds: ['cat-2'],
        },
        {
          id: 'group-4',
          name: '停用群組',
          memberCount: 50,
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
          isActive: false,
          categoryIds: [],
        },
      ]

      const mockResponse = {
        data: {
          success: true,
          data: mockGroups,
        },
      }

      vi.mocked(api.get).mockResolvedValueOnce(mockResponse)
      await store.fetchGroups()
    })

    it('應該能透過名稱搜尋群組', () => {
      const store = useGroupsStore()

      store.setSearchQuery('VIP')

      expect(store.filteredGroups).toHaveLength(1)
      expect(store.filteredGroups[0]?.name).toBe('VIP 客戶群')
    })

    it('應該能依分類篩選群組', () => {
      const store = useGroupsStore()

      store.setSelectedCategories(['cat-1'])

      expect(store.filteredGroups).toHaveLength(2)
      expect(store.filteredGroups.every((g) => g.categoryIds.includes('cat-1'))).toBe(true)
    })

    it('應該能結合搜尋與分類篩選', () => {
      const store = useGroupsStore()

      store.setSearchQuery('客戶')
      store.setSelectedCategories(['cat-1'])

      expect(store.filteredGroups).toHaveLength(2)
      expect(store.filteredGroups[0]?.name).toContain('客戶')
    })

    it('預設應該隱藏停用的群組', () => {
      const store = useGroupsStore()

      expect(store.filteredGroups).toHaveLength(3)
      expect(store.filteredGroups.every((g) => g.isActive)).toBe(true)
    })

    it('showInactiveGroups 為 true 時應該顯示停用群組', () => {
      const store = useGroupsStore()

      store.showInactiveGroups = true

      expect(store.filteredGroups).toHaveLength(4)
    })
  })

  describe('分類操作', () => {
    it('toggleCategory 應該新增或移除分類', () => {
      const store = useGroupsStore()

      store.toggleCategory('cat-1')
      expect(store.selectedCategoryIds).toContain('cat-1')

      store.toggleCategory('cat-2')
      expect(store.selectedCategoryIds).toContain('cat-2')

      store.toggleCategory('cat-1')
      expect(store.selectedCategoryIds).not.toContain('cat-1')
      expect(store.selectedCategoryIds).toContain('cat-2')
    })
  })

  describe('clearFilters', () => {
    it('應該清空所有篩選條件', () => {
      const store = useGroupsStore()

      store.setSearchQuery('測試')
      store.setSelectedCategories(['cat-1', 'cat-2'])

      store.clearFilters()

      expect(store.searchQuery).toBe('')
      expect(store.selectedCategoryIds).toEqual([])
    })
  })

  describe('輔助方法', () => {
    it('getGroupById 應該返回對應的群組', async () => {
      const store = useGroupsStore()
      const mockGroups: Group[] = [
        {
          id: 'group-1',
          name: '測試群組',
          memberCount: 100,
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
          isActive: true,
          categoryIds: [],
        },
      ]

      const mockResponse = {
        data: {
          success: true,
          data: mockGroups,
        },
      }

      vi.mocked(api.get).mockResolvedValueOnce(mockResponse)
      await store.fetchGroups()

      const group = store.getGroupById('group-1')

      expect(group).toBeDefined()
      expect(group?.name).toBe('測試群組')
    })

    it('getCategoryById 應該返回對應的分類', async () => {
      const store = useGroupsStore()
      const mockCategories: Category[] = [
        {
          id: 'cat-1',
          name: '客戶群組',
          createdBy: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]

      const mockResponse = {
        data: {
          success: true,
          data: mockCategories,
        },
      }

      vi.mocked(api.get).mockResolvedValueOnce(mockResponse)
      await store.fetchCategories()

      const category = store.getCategoryById('cat-1')

      expect(category).toBeDefined()
      expect(category?.name).toBe('客戶群組')
    })
  })
})
