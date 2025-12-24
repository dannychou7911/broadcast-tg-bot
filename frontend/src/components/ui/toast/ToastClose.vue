<script setup lang="ts">
import { type HTMLAttributes, computed } from 'vue'
import { ToastClose, type ToastCloseProps } from 'radix-vue'
import { X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps<ToastCloseProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = computed(() => {
  const { class: _, ...delegated } = props
  return delegated
})
</script>

<template>
  <ToastClose
    v-bind="delegatedProps"
    :class="
      cn(
        'absolute right-2 top-2 rounded-md p-1 text-green-700 opacity-70 transition-opacity hover:text-green-900 hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-green-500',
        props.class
      )
    "
  >
    <X class="h-5 w-5" />
  </ToastClose>
</template>
