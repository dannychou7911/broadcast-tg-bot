<script setup lang="ts">
import { computed } from 'vue'
import type { Category } from '@/types/models'

interface Props {
  categories?: Category[]
  selectedCategoryIds?: string[]
  compact?: boolean
}

interface Emits {
  (e: 'change', categoryIds: string[]): void
  (e: 'clear'): void
}

const props = withDefaults(defineProps<Props>(), {
  categories: () => [],
  selectedCategoryIds: () => [],
  compact: false,
})

const emit = defineEmits<Emits>()

// 已選擇數量
const selectedCount = computed(() => props.selectedCategoryIds.length)

// 檢查是否已選擇
const isSelected = (categoryId: string) => {
  return props.selectedCategoryIds.includes(categoryId)
}

// 切換分類選擇
const toggleCategory = (categoryId: string) => {
  const newSelection = isSelected(categoryId)
    ? props.selectedCategoryIds.filter((id) => id !== categoryId)
    : [...props.selectedCategoryIds, categoryId]

  emit('change', newSelection)
}

// 全選
const selectAll = () => {
  const allIds = props.categories.map((c) => c.id)
  emit('change', allIds)
}

// 清除選擇
const clearAll = () => {
  emit('clear')
}

// 處理鍵盤事件
const handleKeyPress = (event: Event, categoryId: string) => {
  const keyEvent = event as KeyboardEvent
  if (keyEvent.key === 'Enter' || keyEvent.key === ' ') {
    event.preventDefault()
    toggleCategory(categoryId)
  }
}
</script>

<template>
  <div class="rounded-lg bg-white p-4" :class="{ 'p-2': compact }" data-testid="category-filter">
    <!-- 標題列 -->
    <div class="mb-3 flex items-center justify-between">
      <div>
        <h4 class="text-sm font-medium text-gray-700">篩選分類</h4>
        <p v-if="selectedCount > 0" class="text-xs text-gray-500">已選擇 {{ selectedCount }} 個</p>
        <p v-else class="text-xs text-gray-500">未選擇任何分類</p>
      </div>

      <div class="flex gap-2">
        <button
          v-if="categories.length > 0"
          data-testid="select-all-button"
          class="rounded px-2 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
          @click="selectAll"
        >
          全選
        </button>
        <button
          v-if="selectedCount > 0"
          data-testid="clear-all-button"
          class="rounded px-2 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100"
          @click="clearAll"
        >
          清除
        </button>
      </div>
    </div>

    <!-- 分類清單 -->
    <div v-if="categories.length > 0" class="flex flex-wrap gap-2">
      <button
        v-for="category in categories"
        :key="category.id"
        :data-testid="`category-${category.id}`"
        class="group flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all"
        :class="{
          'border-indigo-500 bg-indigo-50 text-indigo-700': isSelected(category.id),
          'border-gray-300 bg-white text-gray-700 hover:border-gray-400': !isSelected(category.id),
        }"
        :aria-pressed="isSelected(category.id)"
        :aria-label="`篩選分類：${category.name}`"
        tabindex="0"
        @click="toggleCategory(category.id)"
        @keypress="handleKeyPress($event, category.id)"
      >
        <span
          :data-testid="`category-color-${category.id}`"
          class="h-3 w-3 rounded-full"
          :style="{ backgroundColor: category.color || '#6B7280' }"
        />
        <span>{{ category.name }}</span>
      </button>
    </div>

    <!-- 空狀態 -->
    <div v-else class="py-6 text-center text-sm text-gray-500">尚未建立任何分類</div>
  </div>
</template>
