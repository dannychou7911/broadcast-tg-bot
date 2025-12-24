<script setup lang="ts">
import AppHeader from './AppHeader.vue'
import Sidebar from './Sidebar.vue'
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />
    <div class="flex">
      <Sidebar />
      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
