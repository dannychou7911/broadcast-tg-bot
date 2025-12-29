<script setup lang="ts">
import MainLayout from '@/components/layout/MainLayout.vue'
import DraftsList from '@/components/drafts/DraftsList.vue'
</script>

<template>
  <MainLayout>
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-900">草稿箱</h2>
      </div>

      <div class="rounded-lg bg-white p-6 shadow">
        <DraftsList />
      </div>
    </div>
  </MainLayout>
</template>
