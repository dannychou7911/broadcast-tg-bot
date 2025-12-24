import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AppHeader from '../layout/AppHeader.vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

describe('AppHeader.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders header title', () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<div>Home</div>' } }],
    })

    const wrapper = mount(AppHeader, {
      global: {
        plugins: [router],
      },
    })

    expect(wrapper.text()).toContain('Telegram 群組廣播系統')
  })

  it('logout button triggers handleLogout', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div>Home</div>' } },
        { path: '/login', component: { template: '<div>Login</div>' } },
      ],
    })

    const wrapper = mount(AppHeader, {
      global: {
        plugins: [router],
      },
    })

    const authStore = useAuthStore()
    const logoutSpy = vi.spyOn(authStore, 'logout')

    const logoutButton = wrapper.find('button')
    await logoutButton.trigger('click')

    expect(logoutSpy).toHaveBeenCalled()
  })
})
