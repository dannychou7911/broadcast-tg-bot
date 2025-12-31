<script setup lang="ts">
import { ref, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'

interface Props {
  modelValue?: string
  placeholder?: string
  debounce?: number
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'search', value: string): void
  (e: 'clear'): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '搜尋...',
  debounce: 300,
})

const emit = defineEmits<Emits>()

const searchValue = ref(props.modelValue)
let debounceTimer: number | null = null

watch(
  () => props.modelValue,
  (newValue) => {
    searchValue.value = newValue
  }
)

watch(searchValue, (newValue) => {
  if (debounceTimer) {
    window.clearTimeout(debounceTimer)
  }

  debounceTimer = window.setTimeout(() => {
    emit('update:modelValue', newValue)
    emit('search', newValue)
  }, props.debounce)
})

const handleClear = () => {
  searchValue.value = ''
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<template>
  <div class="relative w-full">
    <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
    <input
      v-model="searchValue"
      type="text"
      :placeholder="placeholder"
      class="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 pl-9 pr-9 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 placeholder:text-gray-400"
      data-testid="search-input"
    />
    <button
      v-if="searchValue"
      type="button"
      data-testid="clear-button"
      class="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      @click="handleClear"
    >
      <X class="h-4 w-4" />
      <span class="sr-only">清除搜尋</span>
    </button>
  </div>
</template>
