<template>
  <Dialog :open="open" @update:open="$emit('update:open', $event)">
    <DialogContent class="sm:max-w-150">
      <DialogHeader>
        <DialogTitle class="flex items-center gap-2">
          <AlertTriangle class="h-5 w-5 text-orange-500" />
          草稿衝突
        </DialogTitle>
        <DialogDescription>
          此草稿在您編輯期間已被其他使用者或分頁修改。請選擇要保留的版本。
        </DialogDescription>
      </DialogHeader>

      <div v-if="conflict" class="space-y-4">
        <!-- 衝突類型提示 -->
        <div class="rounded-md bg-orange-50 p-3 text-sm text-orange-800">
          <p v-if="conflict.conflictType === 'concurrent-edit'">
            檢測到並行編輯：本地版本與伺服器版本不一致
          </p>
          <p v-else-if="conflict.conflictType === 'version-mismatch'">
            版本不匹配：伺服器版本比本地版本新
          </p>
        </div>

        <!-- 版本對比 -->
        <div class="grid gap-4 md:grid-cols-2">
          <!-- 本地版本 -->
          <div class="space-y-2">
            <h4 class="font-medium text-sm flex items-center gap-2">
              <FileEdit class="h-4 w-4" />
              本地版本（您的編輯）
            </h4>
            <div class="rounded-md border p-3 space-y-2">
              <div>
                <p class="text-xs text-muted-foreground">標題</p>
                <p class="text-sm font-medium">{{ conflict.localVersion?.title }}</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">內容</p>
                <p class="text-sm line-clamp-3">{{ conflict.localVersion?.content }}</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">選定群組</p>
                <p class="text-sm">{{ conflict.localVersion?.selectedGroupIds.length }} 個</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">最後修改</p>
                <p class="text-sm">{{ formatTime(conflict.localVersion?.updatedAt) }}</p>
              </div>
            </div>
          </div>

          <!-- 伺服器版本 -->
          <div class="space-y-2">
            <h4 class="font-medium text-sm flex items-center gap-2">
              <Server class="h-4 w-4" />
              伺服器版本（最新）
            </h4>
            <div class="rounded-md border p-3 space-y-2">
              <div>
                <p class="text-xs text-muted-foreground">標題</p>
                <p class="text-sm font-medium">{{ conflict.serverVersion?.title }}</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">內容</p>
                <p class="text-sm line-clamp-3">{{ conflict.serverVersion?.content }}</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">選定群組</p>
                <p class="text-sm">{{ conflict.serverVersion?.selectedGroupIds.length }} 個</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">最後修改</p>
                <p class="text-sm">{{ formatTime(conflict.serverVersion?.updatedAt) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter class="flex-col sm:flex-row gap-2">
        <Button variant="outline" @click="handleResolve('keep-server')">
          <Server class="h-4 w-4 mr-2" />
          使用伺服器版本
        </Button>
        <Button variant="outline" @click="handleResolve('merge')">
          <GitMerge class="h-4 w-4 mr-2" />
          合併版本
        </Button>
        <Button @click="handleResolve('keep-local')">
          <FileEdit class="h-4 w-4 mr-2" />
          保留本地版本
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { AlertTriangle, FileEdit, Server, GitMerge } from 'lucide-vue-next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { DraftConflict, ConflictResolution } from '@/composables/useDraftConflict'

interface Props {
  open: boolean
  conflict: DraftConflict | null
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'resolve', resolution: ConflictResolution): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const formatTime = (date: Date | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const handleResolve = (resolution: ConflictResolution) => {
  emit('resolve', resolution)
  emit('update:open', false)
}
</script>
