import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useGroupsStore } from '@/stores/groups'

/**
 * 群組管理 Composable
 *
 * 提供群組相關的狀態和方法，簡化群組選擇和分類管理邏輯
 *
 * @example
 * ```ts
 * const { groups, categories, searchQuery, filteredGroups, selectCategory } = useGroups()
 *
 * // 選擇分類
 * selectCategory('news')
 *
 * // 搜尋群組
 * searchQuery.value = 'test'
 * ```
 */
export function useGroups() {
  const store = useGroupsStore()

  // 使用 storeToRefs 確保響應式
  const { groups, categories, selectedCategoryIds, searchQuery, isLoading, error } =
    storeToRefs(store)

  // 計算屬性
  const filteredGroups = computed(() => store.filteredGroups)
  const selectedCategories = computed(() =>
    categories.value.filter((c) => selectedCategoryIds.value.includes(c.id))
  )

  // 方法
  const fetchGroups = async () => {
    return await store.fetchGroups()
  }

  const fetchCategories = async () => {
    return await store.fetchCategories()
  }

  const selectCategory = (categoryId: string) => {
    const currentSelection = [...selectedCategoryIds.value]
    const index = currentSelection.indexOf(categoryId)
    if (index > -1) {
      currentSelection.splice(index, 1)
    } else {
      currentSelection.push(categoryId)
    }
    store.setSelectedCategories(currentSelection)
  }

  const clearCategorySelection = () => {
    store.setSelectedCategories([])
  }

  const setSearchQuery = (query: string) => {
    store.setSearchQuery(query)
  }

  const refreshGroups = async () => {
    return await store.fetchGroups()
  }

  return {
    // 狀態
    groups,
    categories,
    selectedCategoryIds,
    searchQuery,
    isLoading,
    error,

    // 計算屬性
    filteredGroups,
    selectedCategories,

    // 方法
    fetchGroups,
    fetchCategories,
    selectCategory,
    clearCategorySelection,
    setSearchQuery,
    refreshGroups,
  }
}
