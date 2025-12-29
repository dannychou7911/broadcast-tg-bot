<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()

const menuItems = [
  { name: '儀表板', path: '/dashboard', icon: '📊' },
  { name: '廣播發送', path: '/broadcast', icon: '📢' },
  { name: '群組管理', path: '/groups', icon: '👥' },
  { name: '草稿箱', path: '/drafts', icon: '📝' },
  { name: '發送歷史', path: '/history', icon: '📋' },
]

const isActive = (path: string) => {
  return computed(() => route.path === path)
}
</script>

<template>
  <aside class="w-64 bg-white shadow-sm">
    <nav class="space-y-1 p-4">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="flex items-center space-x-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors"
        :class="[
          isActive(item.path).value
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-gray-700 hover:bg-gray-50',
        ]"
      >
        <span class="text-xl">{{ item.icon }}</span>
        <span>{{ item.name }}</span>
      </router-link>
    </nav>
  </aside>
</template>
