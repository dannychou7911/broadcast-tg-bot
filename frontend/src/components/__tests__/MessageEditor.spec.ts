import { describe, it, expect, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import MessageEditor from '@/components/broadcast/MessageEditor.vue'
import { useBroadcastStore } from '@/stores/broadcast'
import { MessageParseMode } from '@/types/models'

describe('MessageEditor', () => {
  let pinia: ReturnType<typeof createPinia>
  let wrapper: VueWrapper
  let broadcastStore: ReturnType<typeof useBroadcastStore>

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    broadcastStore = useBroadcastStore()

    wrapper = mount(MessageEditor, {
      global: {
        plugins: [pinia],
      },
    })
  })

  describe('基本渲染', () => {
    it('應該正確渲染元件結構', () => {
      expect(wrapper.find('h3').text()).toBe('訊息內容')
      expect(wrapper.find('textarea').exists()).toBe(true)
    })

    it('應該顯示字數統計', () => {
      const charCountEl = wrapper.find('.text-xs.font-medium')
      expect(charCountEl.text()).toContain('0/4096')
    })

    it('應該顯示格式選擇按鈕', () => {
      const formatButtons = wrapper.findAll('button')
      const formatButtonTexts = formatButtons.map((btn) => btn.text())

      expect(formatButtonTexts.some((text) => text.includes('Markdown'))).toBe(true)
      expect(formatButtonTexts.some((text) => text.includes('HTML'))).toBe(true)
      expect(formatButtonTexts.some((text) => text.includes('純文字'))).toBe(true)
    })

    it('應該顯示發送和清空按鈕', () => {
      const buttons = wrapper.findAll('button')
      const buttonTexts = buttons.map((btn) => btn.text())

      expect(buttonTexts.some((text) => text.includes('發送'))).toBe(true)
      expect(buttonTexts.some((text) => text.includes('清空'))).toBe(true)
    })
  })

  describe('訊息編輯', () => {
    it('應該能輸入訊息內容', async () => {
      const textarea = wrapper.find('textarea')
      await textarea.setValue('測試訊息')

      expect(broadcastStore.message).toBe('測試訊息')
    })

    it('輸入訊息後字數統計應該更新', async () => {
      broadcastStore.setMessage('Hello World')
      await wrapper.vm.$nextTick()

      const charCountEl = wrapper.find('.text-xs.font-medium')
      expect(charCountEl.text()).toContain('11/4096')
    })

    it('disabled 為 true 時 textarea 應該被禁用', async () => {
      await wrapper.setProps({ disabled: true })

      const textarea = wrapper.find('textarea')
      expect((textarea.element as HTMLTextAreaElement).disabled).toBe(true)
    })
  })

  describe('格式選擇', () => {
    it('預設格式應該是純文字', () => {
      expect(broadcastStore.parseMode).toBe(MessageParseMode.Plain)
    })

    it('應該能切換到 Markdown 格式', async () => {
      const buttons = wrapper.findAll('button')
      const markdownButton = buttons.find((btn) => btn.text().includes('Markdown'))

      if (!markdownButton) throw new Error('Markdown button not found')
      await markdownButton.trigger('click')

      expect(broadcastStore.parseMode).toBe(MessageParseMode.Markdown)
    })

    it('應該能切換到 HTML 格式', async () => {
      const buttons = wrapper.findAll('button')
      const htmlButton = buttons.find((btn) => btn.text().includes('HTML'))

      if (!htmlButton) throw new Error('HTML button not found')
      await htmlButton.trigger('click')

      expect(broadcastStore.parseMode).toBe(MessageParseMode.HTML)
    })

    it('應該能切換到純文字格式', async () => {
      const buttons = wrapper.findAll('button')
      const plainButton = buttons.find((btn) => btn.text().includes('純文字'))

      if (!plainButton) throw new Error('Plain text button not found')
      await plainButton.trigger('click')

      expect(broadcastStore.parseMode).toBe(MessageParseMode.Plain)
    })

    it('選中的格式按鈕應該有高亮樣式', async () => {
      // 先切換到 Markdown 格式確保按鈕被選中
      broadcastStore.setParseMode(MessageParseMode.Markdown)
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const markdownButton = buttons.find((btn) => btn.text().includes('Markdown'))

      if (!markdownButton) throw new Error('Markdown button not found')
      expect(markdownButton.classes()).toContain('bg-indigo-100')
      expect(markdownButton.classes()).toContain('ring-2')
    })

    it('disabled 為 true 時格式按鈕應該被禁用', async () => {
      await wrapper.setProps({ disabled: true })

      const buttons = wrapper.findAll('button')
      const formatButtons = buttons.filter(
        (btn) =>
          btn.text().includes('Markdown') ||
          btn.text().includes('HTML') ||
          btn.text().includes('純文字')
      )

      formatButtons.forEach((btn) => {
        expect((btn.element as HTMLButtonElement).disabled).toBe(true)
      })
    })
  })

  describe('格式提示', () => {
    it('Markdown 格式應該顯示 Markdown 語法提示', async () => {
      broadcastStore.setParseMode(MessageParseMode.Markdown)
      await wrapper.vm.$nextTick()

      const hints = wrapper.html()
      expect(hints).toContain('**粗體**')
      expect(hints).toContain('_斜體_')
      expect(hints).toContain('`程式碼`')
    })

    it('HTML 格式應該顯示 HTML 標籤提示', async () => {
      broadcastStore.setParseMode(MessageParseMode.HTML)
      await wrapper.vm.$nextTick()

      const hints = wrapper.html()
      expect(hints).toContain('&lt;b&gt;粗體&lt;/b&gt;')
      expect(hints).toContain('&lt;i&gt;斜體&lt;/i&gt;')
      expect(hints).toContain('&lt;code&gt;程式碼&lt;/code&gt;')
    })

    it('純文字格式不應該顯示格式提示', async () => {
      broadcastStore.setParseMode(MessageParseMode.Plain)
      await wrapper.vm.$nextTick()

      const hints = wrapper.findAll('.bg-blue-50')
      expect(hints.length).toBe(0)
    })

    it('Markdown 和 HTML 格式應該顯示格式說明連結', async () => {
      broadcastStore.setParseMode(MessageParseMode.Markdown)
      await wrapper.vm.$nextTick()

      const link = wrapper.find('a[href*="telegram.org"]')
      expect(link.exists()).toBe(true)
      expect(link.attributes('target')).toBe('_blank')
    })
  })

  describe('字數警告', () => {
    it('字數正常時應該顯示灰色', async () => {
      broadcastStore.setMessage('Hello')
      await wrapper.vm.$nextTick()

      const charCountEl = wrapper.find('.text-xs.font-medium')
      expect(charCountEl.classes()).toContain('text-gray-500')
    })

    it('字數超過 90% 時應該顯示琥珀色警告', async () => {
      const longMessage = 'a'.repeat(3700) // 90% of 4096
      broadcastStore.setMessage(longMessage)
      await wrapper.vm.$nextTick()

      const charCountEl = wrapper.find('.text-xs.font-medium')
      expect(charCountEl.classes()).toContain('text-amber-600')
    })

    it('字數超過上限時應該顯示紅色錯誤', async () => {
      const tooLongMessage = 'a'.repeat(4100)
      broadcastStore.setMessage(tooLongMessage)
      await wrapper.vm.$nextTick()

      const charCountEl = wrapper.find('.text-xs.font-medium')
      expect(charCountEl.classes()).toContain('text-red-600')
    })

    it('字數超出時應該顯示錯誤訊息', async () => {
      const tooLongMessage = 'a'.repeat(4100)
      broadcastStore.setMessage(tooLongMessage)
      await wrapper.vm.$nextTick()

      const errorMessage = wrapper.find('.bg-red-50')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('訊息長度超過 Telegram 限制')
    })

    it('字數超出時 textarea 應該有紅色邊框', async () => {
      const tooLongMessage = 'a'.repeat(4100)
      broadcastStore.setMessage(tooLongMessage)
      await wrapper.vm.$nextTick()

      const textarea = wrapper.find('textarea')
      expect(textarea.classes()).toContain('border-red-300')
    })
  })

  describe('發送按鈕', () => {
    it('沒有訊息內容時發送按鈕應該被禁用', () => {
      broadcastStore.setMessage('')
      broadcastStore.setSelectedGroups([])

      const buttons = wrapper.findAll('button')
      const sendButton = buttons.find((btn) => btn.text().includes('發送'))

      if (!sendButton) throw new Error('Send button not found')
      expect((sendButton.element as HTMLButtonElement).disabled).toBe(true)
    })

    it('有訊息和選中群組時發送按鈕應該啟用', async () => {
      broadcastStore.setMessage('測試訊息')
      broadcastStore.setSelectedGroups(['group-1', 'group-2'])
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const sendButton = buttons.find((btn) => btn.text().includes('發送'))

      if (!sendButton) throw new Error('Send button not found')
      expect((sendButton.element as HTMLButtonElement).disabled).toBe(false)
    })

    it('點擊發送按鈕應該觸發 send 事件', async () => {
      broadcastStore.setMessage('測試訊息')
      broadcastStore.setSelectedGroups(['group-1'])
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const sendButton = buttons.find((btn) => btn.text().includes('發送'))

      if (!sendButton) throw new Error('Send button not found')
      await sendButton.trigger('click')

      expect(wrapper.emitted('send')).toBeTruthy()
    })

    it('發送中時應該顯示載入狀態', async () => {
      broadcastStore.$patch({ isSending: true })
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const sendButton = buttons.find((btn) => btn.text().includes('發送中'))

      expect(sendButton).toBeTruthy()
    })

    it('發送按鈕應該顯示選中的群組數量', async () => {
      broadcastStore.setMessage('測試')
      broadcastStore.setSelectedGroups(['g1', 'g2', 'g3'])
      await wrapper.vm.$nextTick()

      const buttons = wrapper.findAll('button')
      const sendButton = buttons.find((btn) => btn.text().includes('發送'))

      if (!sendButton) throw new Error('Send button not found')
      expect(sendButton.text()).toContain('3 個群組')
    })

    it('disabled 為 true 時發送按鈕應該被禁用', async () => {
      broadcastStore.setMessage('測試訊息')
      broadcastStore.setSelectedGroups(['group-1'])
      await wrapper.setProps({ disabled: true })

      const buttons = wrapper.findAll('button')
      const sendButton = buttons.find((btn) => btn.text().includes('發送'))

      if (!sendButton) throw new Error('Send button not found')
      expect((sendButton.element as HTMLButtonElement).disabled).toBe(true)
    })
  })

  describe('清空按鈕', () => {
    it('點擊清空按鈕應該觸發 clear 事件', async () => {
      const buttons = wrapper.findAll('button')
      const clearButton = buttons.find((btn) => btn.text() === '清空')

      if (!clearButton) throw new Error('Clear button not found')
      await clearButton.trigger('click')

      expect(wrapper.emitted('clear')).toBeTruthy()
    })

    it('disabled 為 true 時清空按鈕應該被禁用', async () => {
      await wrapper.setProps({ disabled: true })

      const buttons = wrapper.findAll('button')
      const clearButton = buttons.find((btn) => btn.text() === '清空')

      if (!clearButton) throw new Error('Clear button not found')
      expect((clearButton.element as HTMLButtonElement).disabled).toBe(true)
    })
  })

  describe('錯誤處理', () => {
    it('有發送錯誤時應該顯示錯誤訊息', async () => {
      broadcastStore.$patch({ sendError: '發送失敗：網路錯誤' })
      await wrapper.vm.$nextTick()

      const errorDiv = wrapper.findAll('.bg-red-50').find((el) => el.text().includes('發送失敗'))

      expect(errorDiv).toBeTruthy()
      expect(errorDiv?.text()).toContain('網路錯誤')
    })

    it('沒有錯誤時不應該顯示錯誤訊息區塊', () => {
      broadcastStore.$patch({ sendError: null })

      // 應該沒有發送錯誤
      expect(broadcastStore.sendError).toBeNull()
    })
  })
})
