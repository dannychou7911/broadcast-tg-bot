<script setup lang="ts">
import { computed } from 'vue'
import { useGroupsStore } from '@/stores/groups'
import { useAuthStore } from '@/stores/auth'
import { UserRole } from '@/types/models'
import SearchBar from '@/components/ui/SearchBar.vue'
import VirtualGroupList from './VirtualGroupList.vue'

const VIRTUAL_SCROLL_THRESHOLD = 100 // 超過 100 個群組時使用虛擬滾動

const props = defineProps<{
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const groupsStore = useGroupsStore()
const authStore = useAuthStore()

// 本地 computed 用於雙向綁定
const selectedIds = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

// 檢查使用者是否有權存取特定分類
const canAccessCategory = (categoryId: string): boolean => {
  const user = authStore.currentUser
  if (!user) return false

  // 管理員可以存取所有分類
  if (user.role === UserRole.Admin) return true

  // 一般使用者檢查 allowedCategoryIds
  if (user.allowedCategoryIds === null) return true // null 表示不限制
  return user.allowedCategoryIds.includes(categoryId)
}

// 過濾出使用者可存取的分類
const accessibleCategories = computed(() => {
  return groupsStore.categories.filter((category) => canAccessCategory(category.id))
})

// 切換分類
const toggleCategory = (categoryId: string) => {
  if (!canAccessCategory(categoryId)) return
  groupsStore.toggleCategory(categoryId)
}

// 全選/取消全選當前篩選結果
const selectAll = () => {
  selectedIds.value = groupsStore.filteredGroups.map((g) => g.id)
}

const deselectAll = () => {
  selectedIds.value = []
}

// 選擇分類內所有群組
const selectAllInCategory = (categoryId: string) => {
  if (!canAccessCategory(categoryId)) return

  const groupsInCategory = groupsStore.groupsByCategory.get(categoryId) || []
  const newSelection = new Set(selectedIds.value)
  groupsInCategory.forEach((group) => newSelection.add(group.id))
  selectedIds.value = Array.from(newSelection)
}

// 計算統計資訊
const stats = computed(() => ({
  total: groupsStore.groups.length,
  filtered: groupsStore.filteredGroups.length,
  selected: selectedIds.value.length,
}))

// 是否使用虛擬滾動
const useVirtualScroll = computed(() => stats.value.filtered > VIRTUAL_SCROLL_THRESHOLD)

// 取得分類名稱
const getCategoryName = (categoryId: string) => {
  return groupsStore.getCategoryById(categoryId)?.name || '未分類'
}
</script>

<template>
  <div
    data-testid="group-selector"
    role="region"
    aria-label="群組選擇"
    class="flex h-full flex-col rounded-lg bg-white shadow-sm ring-1 ring-gray-200"
  >
    <!-- 標題欄 -->
    <div class="border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-gray-900">選擇群組</h2>
        <div data-testid="group-stats" class="text-sm text-gray-500">
          {{ stats.selected }}/{{ stats.filtered }} 已選
        </div>
      </div>
    </div>

    <!-- 搜尋與篩選 -->
    <div class="space-y-4 border-b border-gray-200 px-6 py-4">
      <!-- 搜尋框 -->
      <SearchBar v-model="groupsStore.searchQuery" placeholder="搜尋群組名稱..." />

      <!-- 分類篩選 -->
      <div v-if="accessibleCategories.length > 0" class="space-y-2">
        <div class="flex flex-wrap gap-2" role="group" aria-label="分類篩選">
          <button
            v-for="category in accessibleCategories"
            :key="category.id"
            class="rounded-full px-3 py-1 text-xs font-medium transition-colors"
            :class="[
              groupsStore.selectedCategoryIds.includes(category.id)
                ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
            ]"
            :aria-pressed="groupsStore.selectedCategoryIds.includes(category.id)"
            :aria-label="`篩選 ${category.name} 分類`"
            @click="toggleCategory(category.id)"
          >
            {{ category.name }}
          </button>
        </div>

        <!-- 當有選中的分類時，顯示批次選擇按鈕 -->
        <div
          v-if="groupsStore.selectedCategoryIds.length > 0"
          class="flex flex-wrap gap-2 border-t border-gray-200 pt-2"
        >
          <button
            v-for="categoryId in groupsStore.selectedCategoryIds"
            :key="`select-${categoryId}`"
            class="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
            :data-testid="`select-all-in-category-${categoryId}`"
            @click="selectAllInCategory(categoryId)"
          >
            <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            選擇「{{ groupsStore.getCategoryById(categoryId)?.name }}」內所有群組
          </button>
        </div>
      </div>

      <!-- 快速操作 -->
      <div
        class="flex items-center justify-between text-xs"
        role="toolbar"
        aria-label="群組選擇工具列"
      >
        <div class="flex gap-2">
          <button
            class="text-indigo-600 hover:text-indigo-700 hover:underline"
            aria-label="全選所有群組"
            @click="selectAll"
          >
            全選
          </button>
          <span class="text-gray-300" aria-hidden="true">|</span>
          <button
            class="text-indigo-600 hover:text-indigo-700 hover:underline"
            aria-label="取消選擇所有群組"
            @click="deselectAll"
          >
            取消全選
          </button>
        </div>
        <span class="text-gray-500">共 {{ stats.total }} 個群組</span>
      </div>
    </div>

    <!-- 群組列表 -->
    <div class="flex-1 overflow-y-auto px-6 py-4">
      <!-- 載入中 -->
      <div v-if="groupsStore.isLoading" class="flex h-32 items-center justify-center">
        <div class="text-center">
          <div
            class="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600"
          />
          <p class="text-sm text-gray-500">載入群組中...</p>
        </div>
      </div>

      <!-- 錯誤訊息 -->
      <div v-else-if="groupsStore.error" class="rounded-lg bg-red-50 p-4">
        <p class="text-sm text-red-800">{{ groupsStore.error }}</p>
      </div>

      <!-- 無結果 -->
      <div
        v-else-if="groupsStore.filteredGroups.length === 0"
        class="flex h-32 items-center justify-center"
      >
        <div class="text-center">
          <svg
            class="mx-auto mb-2 h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p class="text-sm text-gray-500">找不到符合條件的群組</p>
        </div>
      </div>

      <!-- 群組列表 -->
      <div v-else-if="useVirtualScroll" class="h-full">
        <VirtualGroupList
          v-model="selectedIds"
          :groups="groupsStore.filteredGroups"
          :get-category-name="getCategoryName"
        />
      </div>

      <!-- 群組列表（一般模式）-->
      <div v-else class="space-y-1" role="list" aria-label="群組列表">
        <label
          v-for="group in groupsStore.filteredGroups"
          :key="group.id"
          class="flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-50"
          role="listitem"
        >
          <input
            v-model="selectedIds"
            type="checkbox"
            :value="group.id"
            :aria-label="`選擇 ${group.name} 群組`"
            class="h-4 w-4 rounded border-gray-300 text-indigo-600 transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          />
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="truncate font-medium text-gray-900">{{ group.name }}</span>
              <span
                v-if="group.categoryIds.length > 0"
                class="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                aria-label="分類"
              >
                {{ groupsStore.getCategoryById(group.categoryIds[0] || '')?.name || '未分類' }}
              </span>
            </div>
            <div class="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
              <span>{{ group.memberCount }} 成員</span>
              <span v-if="group.description" class="text-gray-400">{{ group.description }}</span>
            </div>
          </div>
        </label>
      </div>
    </div>

    <!-- 底部統計 -->
    <div class="border-t border-gray-200 px-6 py-3">
      <div class="flex items-center justify-between text-sm">
        <span class="text-gray-500">
          已選擇 <span class="font-semibold text-gray-900">{{ stats.selected }}</span> 個群組
        </span>
        <span v-if="stats.filtered < stats.total" class="text-gray-400">
          (已篩選 {{ stats.filtered }}/{{ stats.total }})
        </span>
      </div>
    </div>
  </div>
</template>
