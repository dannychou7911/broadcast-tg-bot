<script setup lang="ts">
import { ref, onMounted } from 'vue'
import MainLayout from '@/components/layout/MainLayout.vue'
import GroupSelector from '@/components/broadcast/GroupSelector.vue'
import MessageEditor from '@/components/broadcast/MessageEditor.vue'
import { useBroadcastStore } from '@/stores/broadcast'
import { useGroupsStore } from '@/stores/groups'
import { toast } from '@/components/ui/toast'

const broadcastStore = useBroadcastStore()
const groupsStore = useGroupsStore()

// 本地狀態 - 選中的群組 IDs
const selectedGroupIds = ref<string[]>([])

onMounted(async () => {
  await groupsStore.loadAll()
})

// 當群組選擇變更時，更新 store
const handleGroupSelection = (groupIds: string[]) => {
  broadcastStore.setSelectedGroups(groupIds)
}

const handleSend = async () => {
  const success = await broadcastStore.sendBroadcast()

  if (success) {
    // 發送成功，清空選擇的群組
    selectedGroupIds.value = []
    toast({
      title: '發送成功',
      description: `已成功發送至 ${broadcastStore.selectedGroupCount} 個群組`,
    })
  }
}

const handleClear = () => {
  broadcastStore.clearAll()
  selectedGroupIds.value = []
}
</script>

<template>
  <MainLayout>
    <div class="space-y-6">
      <!-- 頁面標題 -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">廣播發送</h2>
          <p class="mt-1 text-sm text-gray-500">選擇群組並編輯訊息內容，一鍵發送廣播</p>
        </div>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-gray-500">已選擇</span>
          <span class="rounded-full bg-indigo-100 px-3 py-1 font-semibold text-indigo-700">
            {{ broadcastStore.selectedGroupCount }}
          </span>
          <span class="text-gray-500">個群組</span>
        </div>
      </div>

      <!-- 雙欄佈局 -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <!-- 左側：群組選擇器 -->
        <GroupSelector v-model="selectedGroupIds" @update:model-value="handleGroupSelection" />

        <!-- 右側：訊息編輯器 -->
        <MessageEditor @send="handleSend" @clear="handleClear" />
      </div>
    </div>
  </MainLayout>
</template>
