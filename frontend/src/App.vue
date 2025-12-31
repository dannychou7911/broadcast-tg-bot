<script setup lang="ts">
import { Toaster } from '@/components/ui/toast'
import ErrorBoundary from '@/components/ErrorBoundary.vue'
</script>

<template>
  <Toaster />
  <ErrorBoundary>
    <router-view />
  </ErrorBoundary>
</template>
