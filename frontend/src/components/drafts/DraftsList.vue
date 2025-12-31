<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDraftsStore } from '@/stores/drafts'
import DraftItem from '@/components/drafts/DraftItem.vue'
import SearchBar from '@/components/ui/SearchBar.vue'
import type { Draft } from '@/types/models'

const router = useRouter()
const draftsStore = useDraftsStore()

const activeTab = ref<'active' | 'sent'>('active')
const isDeleting = ref(false)
const deletingDraft = ref<Draft | null>(null)
const searchQuery = ref('')

// 載入草稿
onMounted(() => {
  draftsStore.fetchDrafts()
})

// 處理載入草稿
const handleLoadDraft = (draftId: string) => {
  // 導航到廣播頁面並帶上草稿 ID
  router.push({
    name: 'broadcast',
    query: { draftId },
  })
}

// 顯示刪除確認
const showDeleteConfirm = (draft: Draft) => {
  deletingDraft.value = draft
  isDeleting.value = true
}

// 取消刪除
const cancelDelete = () => {
  deletingDraft.value = null
  isDeleting.value = false
}

// 確認刪除
const confirmDelete = async () => {
  if (!deletingDraft.value) return

  const success = await draftsStore.deleteDraft(deletingDraft.value.id)
  if (success) {
    cancelDelete()
  }
}

// 計算顯示的草稿
const displayedDrafts = computed(() => {
  const drafts = activeTab.value === 'active' ? draftsStore.activeDrafts : draftsStore.sentDrafts

  if (!searchQuery.value.trim()) {
    return drafts
  }

  const query = searchQuery.value.toLowerCase()
  return drafts.filter(
    (draft) =>
      draft.title.toLowerCase().includes(query) || draft.content.toLowerCase().includes(query)
  )
})
</script>

<template>
  <div class="space-y-4">
    <!-- 標籤切換 -->
    <div class="border-b border-gray-200">
      <nav class="-mb-px flex gap-4" data-testid="drafts-tabs">
        <button
          class="border-b-2 px-4 py-2 text-sm font-medium transition-colors"
          :class="
            activeTab === 'active'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
          "
          @click="activeTab = 'active'"
        >
          草稿 ({{ draftsStore.draftCount }})
        </button>
        <button
          class="border-b-2 px-4 py-2 text-sm font-medium transition-colors"
          :class="
            activeTab === 'sent'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
          "
          @click="activeTab = 'sent'"
        >
          已發送 ({{ draftsStore.sentDrafts.length }})
        </button>
      </nav>
    </div>

    <!-- 搜尋框 -->
    <SearchBar v-model="searchQuery" placeholder="搜尋草稿標題、內容或群組..." />

    <!-- 載入中 -->
    <div v-if="draftsStore.isLoading" class="flex items-center justify-center py-12">
      <div class="text-center">
        <div
          class="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600"
        />
        <p class="text-sm text-gray-500">載入草稿中...</p>
      </div>
    </div>

    <!-- 錯誤訊息 -->
    <div v-else-if="draftsStore.error" class="rounded-lg bg-red-50 p-4">
      <p class="text-sm text-red-800">{{ draftsStore.error }}</p>
    </div>

    <!-- 草稿列表 -->
    <div v-else-if="displayedDrafts.length > 0" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <DraftItem
        v-for="draft in displayedDrafts"
        :key="draft.id"
        :draft="draft"
        @load="handleLoadDraft"
        @delete="showDeleteConfirm(draft)"
      />
    </div>

    <!-- 空狀態 -->
    <div v-else class="flex flex-col items-center justify-center py-12">
      <svg
        class="mb-4 h-16 w-16 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      <h3 class="mb-1 text-lg font-medium text-gray-900">
        {{ activeTab === 'active' ? '尚無草稿' : '尚無已發送的草稿' }}
      </h3>
      <p class="text-sm text-gray-500">
        {{ activeTab === 'active' ? '開始撰寫訊息並儲存草稿' : '已發送的草稿會顯示在這裡' }}
      </p>
    </div>

    <!-- 刪除確認對話框 -->
    <div
      v-if="isDeleting && deletingDraft"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="cancelDelete"
    >
      <div class="w-full max-w-md rounded-lg bg-white p-6 shadow-xl" @click.stop>
        <h4 class="mb-4 text-lg font-semibold text-gray-900">確定要刪除草稿？</h4>
        <p class="mb-6 text-sm text-gray-600">
          確定要刪除草稿「<span class="font-medium">{{ deletingDraft.title }}</span
          >」嗎？此操作無法復原。
        </p>

        <div class="flex gap-3">
          <button
            data-testid="confirm-delete-draft"
            class="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
            @click="confirmDelete"
          >
            確定刪除
          </button>
          <button
            data-testid="cancel-delete-draft"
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
