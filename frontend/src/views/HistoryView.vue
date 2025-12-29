<script setup lang="ts">
import MainLayout from '@/components/layout/MainLayout.vue'
import OperationLog from '@/components/history/OperationLog.vue'
</script>

<template>
  <MainLayout>
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-900">發送歷史與操作日誌</h2>
      </div>

      <div class="rounded-lg bg-white p-6 shadow">
        <OperationLog />
      </div>
    </div>
  </MainLayout>
</template>
