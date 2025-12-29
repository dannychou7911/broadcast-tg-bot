<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGroupsStore } from '@/stores/groups'
import { useFormValidation } from '@/composables/useFormValidation'
import { categorySchema } from '@/schemas/validation'
import type { Category } from '@/types/models'
import api from '@/services/api'
import { logger } from '@/utils/logger'

const groupsStore = useGroupsStore()

// 表單狀態
const isFormVisible = ref(false)
const isEditing = ref(false)
const editingCategoryId = ref<string | null>(null)
const isDeleting = ref(false)
const deletingCategory = ref<Category | null>(null)
const selectedGroupIds = ref<string[]>([])

// 預設顏色選項
const colorOptions = [
  '#4F46E5', // Indigo
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
]

// 表單驗證
const { values, errors, setFieldValue, validate, resetForm } = useFormValidation(categorySchema, {
  name: '',
  color: colorOptions[0],
  description: '',
})

// 計算分類統計
const categoryCount = computed(() => groupsStore.categories.length)

// 顯示新增表單
const showAddForm = () => {
  resetForm()
  setFieldValue('color', colorOptions[0])
  selectedGroupIds.value = []
  isEditing.value = false
  editingCategoryId.value = null
  isFormVisible.value = true
}

// 顯示編輯表單
const showEditForm = (category: Category) => {
  resetForm()
  setFieldValue('name', category.name)
  setFieldValue('color', category.color || colorOptions[0])
  setFieldValue('description', category.description || '')

  // 載入屬於此分類的群組
  selectedGroupIds.value = groupsStore.groups
    .filter((g) => g.categoryIds.includes(category.id))
    .map((g) => g.id)

  isEditing.value = true
  editingCategoryId.value = category.id
  isFormVisible.value = true
}

// 取消表單
const cancelForm = () => {
  resetForm()
  selectedGroupIds.value = []
  isFormVisible.value = false
  isEditing.value = false
  editingCategoryId.value = null
}

// 提交表單
const submitForm = async () => {
  const { valid } = await validate()
  if (!valid) return

  try {
    let categoryId: string

    if (isEditing.value && editingCategoryId.value) {
      // 編輯分類
      await api.patch(`/categories/${editingCategoryId.value}`, {
        name: values.name,
        color: values.color,
        description: values.description,
      })
      categoryId = editingCategoryId.value
    } else {
      // 新增分類
      const response = await api.post('/categories', {
        name: values.name,
        color: values.color,
        description: values.description,
      })
      categoryId = response.data.data.id
    }

    // 更新群組的分類關聯
    await api.post(`/categories/${categoryId}/assign-groups`, {
      groupIds: selectedGroupIds.value,
    })

    // 重新載入資料
    await Promise.all([groupsStore.fetchCategories(), groupsStore.fetchGroups()])
    cancelForm()
  } catch (err) {
    logger.error('儲存分類失敗:', err)
  }
}

// 顯示刪除確認
const showDeleteConfirm = (category: Category) => {
  deletingCategory.value = category
  isDeleting.value = true
}

// 取消刪除
const cancelDelete = () => {
  deletingCategory.value = null
  isDeleting.value = false
}

// 確認刪除
const confirmDelete = async () => {
  if (!deletingCategory.value) return

  try {
    await api.delete(`/categories/${deletingCategory.value.id}`)
    await groupsStore.fetchCategories()
    cancelDelete()
  } catch (err) {
    logger.error('刪除分類失敗:', err)
  }
}

// 選擇顏色
const selectColor = (color: string) => {
  setFieldValue('color', color.toUpperCase())
}

// 切換群組選擇
const toggleGroupSelection = (groupId: string) => {
  const index = selectedGroupIds.value.indexOf(groupId)
  if (index > -1) {
    selectedGroupIds.value.splice(index, 1)
  } else {
    selectedGroupIds.value.push(groupId)
  }
}

// 全選/取消全選群組
const toggleAllGroups = () => {
  if (selectedGroupIds.value.length === groupsStore.groups.length) {
    selectedGroupIds.value = []
  } else {
    selectedGroupIds.value = groupsStore.groups.map((g) => g.id)
  }
}
</script>

<template>
  <div class="rounded-lg bg-white p-6 shadow-sm ring-1 ring-gray-200">
    <!-- 標題列 -->
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h3 class="text-lg font-semibold text-gray-900">分類管理</h3>
        <p class="mt-1 text-sm text-gray-500">共 {{ categoryCount }} 個分類</p>
      </div>
      <button
        data-testid="add-category-button"
        class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        @click="showAddForm"
      >
        <span class="flex items-center gap-2">
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          新增分類
        </span>
      </button>
    </div>

    <!-- 分類列表 -->
    <div v-if="categoryCount > 0" class="space-y-2" data-testid="category-list">
      <div
        v-for="category in groupsStore.categories"
        :key="category.id"
        :data-testid="`category-item-${category.id}`"
        class="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
      >
        <div class="flex items-center gap-3">
          <div
            :data-testid="`category-color-${category.id}`"
            class="h-8 w-8 rounded-full"
            :style="{ backgroundColor: category.color || '#6B7280' }"
          />
          <div>
            <h4 class="font-medium text-gray-900">{{ category.name }}</h4>
            <p v-if="category.description" class="text-sm text-gray-500">
              {{ category.description }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            :data-testid="`edit-category-${category.id}`"
            class="rounded-md p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-indigo-600"
            title="編輯分類"
            @click="showEditForm(category)"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </button>
          <button
            :data-testid="`delete-category-${category.id}`"
            class="rounded-md p-2 text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
            title="刪除分類"
            @click="showDeleteConfirm(category)"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- 空狀態 -->
    <div v-else class="py-12 text-center">
      <svg
        class="mx-auto h-12 w-12 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
        />
      </svg>
      <p class="mt-2 text-sm text-gray-500">尚未建立任何分類</p>
      <p class="text-xs text-gray-400">點擊「新增分類」開始建立</p>
    </div>

    <!-- 新增/編輯表單 Modal -->
    <div
      v-if="isFormVisible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="cancelForm"
    >
      <div
        data-testid="category-form"
        class="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
        @click.stop
      >
        <h4 class="mb-4 text-lg font-semibold text-gray-900">
          {{ isEditing ? '編輯分類' : '新增分類' }}
        </h4>

        <form class="space-y-4" @submit.prevent="submitForm">
          <!-- 名稱 -->
          <div>
            <label class="block text-sm font-medium text-gray-700">分類名稱 *</label>
            <input
              name="name"
              type="text"
              :value="values.name"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              :class="{ 'border-red-500': errors.name }"
              placeholder="輸入分類名稱"
              @input="setFieldValue('name', ($event.target as HTMLInputElement).value)"
            />
            <p v-if="errors.name" class="mt-1 text-xs text-red-600">{{ errors.name }}</p>
          </div>

          <!-- 顏色選擇 -->
          <div>
            <label class="block text-sm font-medium text-gray-700">分類顏色</label>
            <div class="mt-2 flex flex-wrap gap-2">
              <button
                v-for="color in colorOptions"
                :key="color"
                type="button"
                :data-testid="`color-option-${color}`"
                class="h-8 w-8 rounded-full transition-transform hover:scale-110"
                :class="{ 'ring-2 ring-indigo-500 ring-offset-2': values.color === color }"
                :style="{ backgroundColor: color }"
                @click="selectColor(color)"
              />
            </div>
            <input
              name="color"
              type="color"
              :value="values.color"
              class="mt-2 h-10 w-20 cursor-pointer rounded border border-gray-300"
              @input="
                setFieldValue('color', ($event.target as HTMLInputElement).value.toUpperCase())
              "
            />
          </div>

          <!-- 描述 -->
          <div>
            <label class="block text-sm font-medium text-gray-700">描述</label>
            <textarea
              name="description"
              :value="values.description"
              rows="3"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="選填：輸入分類描述"
              @input="setFieldValue('description', ($event.target as HTMLTextAreaElement).value)"
            />
          </div>

          <!-- 群組選擇 -->
          <div>
            <div class="mb-2 flex items-center justify-between">
              <label class="block text-sm font-medium text-gray-700">選擇群組</label>
              <button
                type="button"
                class="text-xs text-indigo-600 hover:text-indigo-700"
                @click="toggleAllGroups"
              >
                {{ selectedGroupIds.length === groupsStore.groups.length ? '取消全選' : '全選' }}
              </button>
            </div>
            <div class="max-h-48 space-y-2 overflow-y-auto rounded-md border border-gray-300 p-3">
              <label
                v-for="group in groupsStore.groups"
                :key="group.id"
                class="flex cursor-pointer items-center gap-2 rounded p-2 transition-colors hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  :checked="selectedGroupIds.includes(group.id)"
                  class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  @change="toggleGroupSelection(group.id)"
                />
                <div class="flex-1">
                  <div class="text-sm font-medium text-gray-900">{{ group.name }}</div>
                  <div class="text-xs text-gray-500">{{ group.memberCount }} 成員</div>
                </div>
              </label>
              <div
                v-if="groupsStore.groups.length === 0"
                class="py-4 text-center text-sm text-gray-500"
              >
                尚無群組資料
              </div>
            </div>
            <p class="mt-1 text-xs text-gray-500">已選擇 {{ selectedGroupIds.length }} 個群組</p>
          </div>

          <!-- 按鈕 -->
          <div class="flex gap-3">
            <button
              type="submit"
              data-testid="submit-category"
              class="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              {{ isEditing ? '儲存' : '新增' }}
            </button>
            <button
              type="button"
              data-testid="cancel-form"
              class="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              @click="cancelForm"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 刪除確認 Modal -->
    <div
      v-if="isDeleting && deletingCategory"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="cancelDelete"
    >
      <div class="w-full max-w-md rounded-lg bg-white p-6 shadow-xl" @click.stop>
        <h4 class="mb-4 text-lg font-semibold text-gray-900">確定要刪除分類？</h4>
        <p class="mb-6 text-sm text-gray-600">
          確定要刪除分類「<span class="font-medium">{{ deletingCategory.name }}</span
          >」嗎？此操作無法復原。
        </p>

        <div class="flex gap-3">
          <button
            data-testid="confirm-delete"
            class="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
            @click="confirmDelete"
          >
            確定刪除
          </button>
          <button
            data-testid="cancel-delete"
            class="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            @click="cancelDelete"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
