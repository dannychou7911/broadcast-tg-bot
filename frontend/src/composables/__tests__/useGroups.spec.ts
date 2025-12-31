import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGroups } from '../useGroups'
import { useGroupsStore } from '@/stores/groups'

vi.mock('@/services/api')

describe('useGroups', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('應該正確初始化狀態', () => {
    const { groups, categories, selectedCategoryIds, searchQuery, isLoading, error } = useGroups()

    expect(groups.value).toEqual([])
    expect(categories.value).toEqual([])
    expect(selectedCategoryIds.value).toEqual([])
    expect(searchQuery.value).toBe('')
    expect(isLoading.value).toBe(false)
    expect(error.value).toBeNull()
  })

  it('應該能設定搜尋字串', () => {
    const { searchQuery, setSearchQuery } = useGroups()

    setSearchQuery('test')

    expect(searchQuery.value).toBe('test')
  })

  it('應該能選擇和取消選擇分類', () => {
    const { selectedCategoryIds, selectCategory } = useGroups()

    // 選擇分類
    selectCategory('cat-1')
    expect(selectedCategoryIds.value).toEqual(['cat-1'])

    // 再選擇一個分類
    selectCategory('cat-2')
    expect(selectedCategoryIds.value).toEqual(['cat-1', 'cat-2'])

    // 取消選擇
    selectCategory('cat-1')
    expect(selectedCategoryIds.value).toEqual(['cat-2'])
  })

  it('應該能清除分類選擇', () => {
    const { selectedCategoryIds, selectCategory, clearCategorySelection } = useGroups()

    selectCategory('cat-1')
    selectCategory('cat-2')
    expect(selectedCategoryIds.value).toEqual(['cat-1', 'cat-2'])

    clearCategorySelection()
    expect(selectedCategoryIds.value).toEqual([])
  })

  it('filteredGroups 應該根據搜尋和分類過濾', () => {
    const { filteredGroups, setSearchQuery } = useGroups()
    const store = useGroupsStore()

    // 設定測試資料
    store.$patch({
      groups: [
        {
          id: 'g1',
          name: 'Test Group 1',
          memberCount: 100,
          isActive: true,
          categoryIds: ['cat-1'],
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
        },
        {
          id: 'g2',
          name: 'Another Group',
          memberCount: 50,
          isActive: true,
          categoryIds: ['cat-2'],
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
        },
        {
          id: 'g3',
          name: 'Test Group 2',
          memberCount: 75,
          isActive: false,
          categoryIds: ['cat-1'],
          joinedAt: new Date(),
          lastUpdatedAt: new Date(),
        },
      ],
    })

    // 不過濾時，應該只顯示 active 的群組
    expect(filteredGroups.value.length).toBe(2)

    // 搜尋
    setSearchQuery('test')
    expect(filteredGroups.value.length).toBe(1)
    expect(filteredGroups.value[0].name).toBe('Test Group 1')
  })

  it('selectedCategories 應該返回選中的分類', () => {
    const { selectedCategories, selectCategory } = useGroups()
    const store = useGroupsStore()

    store.$patch({
      categories: [
        { id: 'cat-1', name: '新聞', color: '#ff0000', groupCount: 10 },
        { id: 'cat-2', name: '公告', color: '#00ff00', groupCount: 5 },
      ],
    })

    selectCategory('cat-1')

    expect(selectedCategories.value).toHaveLength(1)
    expect(selectedCategories.value[0].id).toBe('cat-1')
  })
})
