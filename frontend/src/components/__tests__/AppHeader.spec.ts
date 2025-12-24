import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AppHeader from '../layout/AppHeader.vue'
import { createRouter, createMemoryHistory } from 'vue-router'

describe('AppHeader.vue', () => {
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

    // 模擬 localStorage
    const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem')

    const logoutButton = wrapper.find('button')
    await logoutButton.trigger('click')

    expect(removeItemSpy).toHaveBeenCalledWith('auth_token')
  })
})
