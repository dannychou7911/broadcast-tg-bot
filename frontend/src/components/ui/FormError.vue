<script setup lang="ts">
defineProps<{
  error?: string
}>()
</script>

<template>
  <transition
    enter-active-class="transition duration-150 ease-out"
    enter-from-class="opacity-0 transform translate-y-1"
    enter-to-class="opacity-100 transform translate-y-0"
    leave-active-class="transition duration-100 ease-in"
    leave-from-class="opacity-100 transform translate-y-0"
    leave-to-class="opacity-0 transform translate-y-1"
  >
    <p v-if="error" class="mt-1 text-sm text-red-600">
      {{ error }}
    </p>
  </transition>
</template>
