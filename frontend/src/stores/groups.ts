import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Group, Category, ApiResponse } from '@/types/models'
import api from '@/services/api'

export const useGroupsStore = defineStore('groups', () => {
  // State
  const groups = ref<Group[]>([])
  const categories = ref<Category[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Filters
  const searchQuery = ref('')
  const selectedCategoryIds = ref<string[]>([])
  const showInactiveGroups = ref(false)

  // Getters
  const filteredGroups = computed(() => {
    let result = groups.value

    // 過濾停用的群組
    if (!showInactiveGroups.value) {
      result = result.filter((g) => g.isActive)
    }

    // 搜尋過濾
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      result = result.filter((g) => g.name.toLowerCase().includes(query))
    }

    // 分類過濾
    if (selectedCategoryIds.value.length > 0) {
      result = result.filter((g) =>
        g.categoryIds.some((catId) => selectedCategoryIds.value.includes(catId))
      )
    }

    return result
  })

  const activeGroupCount = computed(() => groups.value.filter((g) => g.isActive).length)

  const groupsByCategory = computed(() => {
    const map = new Map<string, Group[]>()

    // 初始化所有分類
    categories.value.forEach((cat) => {
      map.set(cat.id, [])
    })

    // 未分類群組
    map.set('uncategorized', [])

    // 分配群組到分類
    filteredGroups.value.forEach((group) => {
      if (group.categoryIds.length === 0) {
        map.get('uncategorized')?.push(group)
      } else {
        group.categoryIds.forEach((catId) => {
          map.get(catId)?.push(group)
        })
      }
    })

    return map
  })

  // Actions
  async function fetchGroups() {
    isLoading.value = true
    error.value = null

    try {
      const response = await api.get<ApiResponse<Group[]>>('/groups')

      if (response.data.success && response.data.data) {
        groups.value = response.data.data
      } else {
        error.value = 'Failed to load groups'
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '載入群組時發生錯誤'
    } finally {
      isLoading.value = false
    }
  }

  async function fetchCategories() {
    try {
      const response = await api.get<ApiResponse<Category[]>>('/categories')

      if (response.data.success && response.data.data) {
        categories.value = response.data.data
      }
    } catch (err) {
      console.error('載入分類失敗:', err)
    }
  }

  async function loadAll() {
    await Promise.all([fetchGroups(), fetchCategories()])
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query
  }

  function setSelectedCategories(categoryIds: string[]) {
    selectedCategoryIds.value = categoryIds
  }

  function toggleCategory(categoryId: string) {
    const index = selectedCategoryIds.value.indexOf(categoryId)
    if (index > -1) {
      selectedCategoryIds.value.splice(index, 1)
    } else {
      selectedCategoryIds.value.push(categoryId)
    }
  }

  function clearFilters() {
    searchQuery.value = ''
    selectedCategoryIds.value = []
  }

  function getGroupById(id: string): Group | undefined {
    return groups.value.find((g) => g.id === id)
  }

  function getCategoryById(id: string): Category | undefined {
    return categories.value.find((c) => c.id === id)
  }

  return {
    // State
    groups,
    categories,
    isLoading,
    error,
    searchQuery,
    selectedCategoryIds,
    showInactiveGroups,
    // Getters
    filteredGroups,
    activeGroupCount,
    groupsByCategory,
    // Actions
    fetchGroups,
    fetchCategories,
    loadAll,
    setSearchQuery,
    setSelectedCategories,
    toggleCategory,
    clearFilters,
    getGroupById,
    getCategoryById,
  }
})
