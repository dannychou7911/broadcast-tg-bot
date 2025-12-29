<script setup lang="ts">
import { onMounted } from 'vue'
import MainLayout from '@/components/layout/MainLayout.vue'
import { useGroupsStore } from '@/stores/groups'
import CategoryManager from '@/components/categories/CategoryManager.vue'
import CategoryFilter from '@/components/categories/CategoryFilter.vue'

const groupsStore = useGroupsStore()

// 載入群組和分類資料
onMounted(async () => {
  await Promise.all([groupsStore.fetchGroups(), groupsStore.fetchCategories()])
})

// 處理分類篩選變更
const handleCategoryChange = (categoryIds: string[]) => {
  groupsStore.setSelectedCategories(categoryIds)
}

// 清除分類篩選
const handleClearCategories = () => {
  groupsStore.clearFilters()
}
</script>

<template>
  <MainLayout>
    <div class="space-y-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">群組管理</h2>
        <p class="mt-1 text-sm text-gray-600">管理 Telegram 群組和分類</p>
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <!-- 左側：分類管理 -->
        <div class="lg:col-span-1">
          <CategoryManager />
        </div>

        <!-- 右側：群組列表與篩選 -->
        <div class="space-y-6 lg:col-span-2">
          <!-- 分類篩選 -->
          <CategoryFilter
            :categories="groupsStore.categories"
            :selected-category-ids="groupsStore.selectedCategoryIds"
            @change="handleCategoryChange"
            @clear="handleClearCategories"
          />

          <!-- 群組列表 -->
          <div class="rounded-lg bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <div class="mb-4 flex items-center justify-between">
              <h3 class="text-lg font-semibold text-gray-900">群組列表</h3>
              <div class="text-sm text-gray-500">
                共 {{ groupsStore.filteredGroups.length }} 個群組
              </div>
            </div>

            <!-- 搜尋框 -->
            <div class="mb-4">
              <input
                v-model="groupsStore.searchQuery"
                type="text"
                placeholder="搜尋群組名稱..."
                class="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <!-- 群組清單 -->
            <div v-if="groupsStore.filteredGroups.length > 0" class="space-y-2">
              <div
                v-for="group in groupsStore.filteredGroups"
                :key="group.id"
                class="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
              >
                <div class="flex items-center gap-3">
                  <!-- 群組圖示 -->
                  <div
                    class="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100"
                  >
                    <svg
                      class="h-5 w-5 text-indigo-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </div>

                  <div>
                    <h4 class="font-medium text-gray-900">{{ group.name }}</h4>
                    <div class="mt-1 flex items-center gap-2 text-xs text-gray-500">
                      <span>{{ group.memberCount }} 成員</span>
                      <span v-if="!group.isActive" class="text-red-600">• 已停用</span>
                    </div>
                  </div>
                </div>

                <!-- 分類標籤 -->
                <div v-if="group.categoryIds.length > 0" class="flex flex-wrap gap-1">
                  <span
                    v-for="categoryId in group.categoryIds"
                    :key="categoryId"
                    class="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700"
                  >
                    <span
                      class="h-2 w-2 rounded-full"
                      :style="{
                        backgroundColor:
                          groupsStore.getCategoryById(categoryId)?.color || '#6B7280',
                      }"
                    />
                    {{ groupsStore.getCategoryById(categoryId)?.name }}
                  </span>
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
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <p class="mt-2 text-sm text-gray-500">找不到符合條件的群組</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>
