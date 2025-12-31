<script setup lang="ts">
import { RecycleScroller } from 'vue-virtual-scroller'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
import type { Group } from '@/types/models'

const props = defineProps<{
  groups: Group[]
  modelValue: string[]
  getCategoryName: (categoryId: string) => string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

// 虛擬滾動設定
const ITEM_HEIGHT = 60 // 每個項目的高度（像素）

const toggleGroup = (groupId: string) => {
  const isSelected = props.modelValue.includes(groupId)
  const newValue = isSelected
    ? props.modelValue.filter((id) => id !== groupId)
    : [...props.modelValue, groupId]
  emit('update:modelValue', newValue)
}
</script>

<template>
  <div class="virtual-group-list h-[600px]">
    <RecycleScroller :items="groups" :item-size="ITEM_HEIGHT" key-field="id" class="h-full">
      <template #default="{ item }">
        <label
          class="flex cursor-pointer items-center gap-3 rounded-lg p-3 transition-colors hover:bg-gray-50"
        >
          <input
            type="checkbox"
            :checked="modelValue.includes(item.id)"
            :value="item.id"
            class="h-4 w-4 rounded border-gray-300 text-indigo-600 transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            @change="toggleGroup(item.id)"
          />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="truncate font-medium text-gray-900">{{ item.name }}</span>
              <span
                v-if="item.categoryIds && item.categoryIds.length > 0"
                class="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
              >
                {{ getCategoryName(item.categoryIds[0] || '') }}
              </span>
            </div>
            <div class="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
              <span>{{ item.memberCount }} 成員</span>
              <span v-if="item.description" class="text-gray-400">{{ item.description }}</span>
            </div>
          </div>
        </label>
      </template>
    </RecycleScroller>
  </div>
</template>

<style scoped>
.virtual-group-list {
  overflow-y: auto;
}
</style>
