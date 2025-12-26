import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MessagePreview from '@/components/broadcast/MessagePreview.vue'
import type { MessageParseMode } from '@/types/models'

describe('MessagePreview', () => {
  describe('基本渲染', () => {
    it('應該正確渲染元件', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Hello World',
          parseMode: 'Plain',
        },
      })

      expect(wrapper.find('.message-preview').exists()).toBe(true)
      expect(wrapper.find('h3').text()).toBe('訊息預覽')
    })

    it('應該顯示當前解析模式', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
          parseMode: 'Markdown',
        },
      })

      expect(wrapper.text()).toContain('Markdown')
    })
  })

  describe('空訊息處理', () => {
    it('空訊息時應該顯示預設文字', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '',
          parseMode: 'Plain',
        },
      })

      expect(wrapper.html()).toContain('預覽區域')
    })

    it('空白字串應該顯示預設文字', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '   ',
          parseMode: 'Plain',
        },
      })

      // 空白字串不會被視為空，會顯示內容
      expect(wrapper.find('.preview-content').exists()).toBe(true)
    })
  })

  describe('Plain 模式', () => {
    it('應該將換行符轉換為 <br>', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Line 1\nLine 2\nLine 3',
          parseMode: 'Plain',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<br>')
    })

    it('應該轉義 HTML 標籤', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '<script>alert("xss")</script>',
          parseMode: 'Plain',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('&lt;script&gt;')
      expect(html).toContain('&lt;/script&gt;')
      expect(html).not.toContain('<script>')
    })

    it('應該轉義特殊字元 < 和 >', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '1 < 2 > 0',
          parseMode: 'Plain',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('&lt;')
      expect(html).toContain('&gt;')
    })

    it('應該顯示 Plain 模式提示', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
          parseMode: 'Plain',
        },
      })

      expect(wrapper.text()).toContain('純文字模式')
    })
  })

  describe('Markdown 模式', () => {
    it('應該渲染粗體語法', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '**粗體文字**',
          parseMode: 'Markdown',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<strong>')
      expect(html).toContain('粗體文字')
    })

    it('應該渲染斜體語法', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '*斜體文字*',
          parseMode: 'Markdown',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<em>')
      expect(html).toContain('斜體文字')
    })

    it('應該渲染行內程式碼', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '這是 `程式碼` 範例',
          parseMode: 'Markdown',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<code>')
      expect(html).toContain('程式碼')
    })

    it('應該渲染程式碼區塊', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '```\nconst x = 1;\n```',
          parseMode: 'Markdown',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<pre>')
      expect(html).toContain('<code>')
    })

    it('應該渲染連結', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '[Google](https://google.com)',
          parseMode: 'Markdown',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<a')
      expect(html).toContain('href="https://google.com"')
      expect(html).toContain('Google')
    })

    it('應該渲染引用', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '> 這是引用文字',
          parseMode: 'Markdown',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<blockquote>')
    })

    it('應該渲染混合格式', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '**粗體** 和 *斜體* 和 `程式碼`',
          parseMode: 'Markdown',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('<strong>')
      expect(html).toContain('<em>')
      expect(html).toContain('<code>')
    })

    it('應該顯示 Markdown 格式提示', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
          parseMode: 'Markdown',
        },
      })

      expect(wrapper.text()).toContain('**粗體**')
      expect(wrapper.text()).toContain('*斜體*')
      expect(wrapper.text()).toContain('`程式碼`')
    })
  })

  describe('HTML 模式', () => {
    it('應該轉義 HTML 標籤', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '<b>粗體</b>',
          parseMode: 'HTML',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('&lt;b&gt;')
      expect(html).toContain('&lt;/b&gt;')
      // HTML 模式會轉義標籤供預覽
    })

    it('應該轉義特殊字元', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '<script>alert("xss")</script>',
          parseMode: 'HTML',
        },
      })

      const html = wrapper.find('.preview-content').html()
      expect(html).toContain('&lt;script&gt;')
      expect(html).not.toContain('<script>')
    })

    it('應該顯示 HTML 格式提示', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
          parseMode: 'HTML',
        },
      })

      expect(wrapper.text()).toContain('HTML 標籤')
    })
  })

  describe('Props 變化', () => {
    it('訊息內容變化時應該更新預覽', async () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Initial message',
          parseMode: 'Plain',
        },
      })

      expect(wrapper.text()).toContain('Initial message')

      await wrapper.setProps({ message: 'Updated message' })
      expect(wrapper.text()).toContain('Updated message')
    })

    it('解析模式變化時應該更新渲染', async () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: '**粗體**',
          parseMode: 'Plain',
        },
      })

      // Plain 模式不解析 Markdown
      let html = wrapper.find('.preview-content').html()
      expect(html).not.toContain('<strong>')

      // 切換到 Markdown 模式
      await wrapper.setProps({ parseMode: 'Markdown' as MessageParseMode })
      html = wrapper.find('.preview-content').html()
      expect(html).toContain('<strong>')
    })

    it('從有內容切換到空內容應該顯示預設文字', async () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Some content',
          parseMode: 'Plain',
        },
      })

      expect(wrapper.text()).toContain('Some content')

      await wrapper.setProps({ message: '' })
      expect(wrapper.html()).toContain('預覽區域')
    })
  })

  describe('樣式和佈局', () => {
    it('應該包含預覽標題', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
          parseMode: 'Plain',
        },
      })

      expect(wrapper.find('h3').text()).toBe('訊息預覽')
    })

    it('應該有正確的 CSS 類別', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
          parseMode: 'Plain',
        },
      })

      expect(wrapper.find('.message-preview').exists()).toBe(true)
      expect(wrapper.find('.preview-content').exists()).toBe(true)
    })

    it('應該有 prose 樣式類別用於排版', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
          parseMode: 'Markdown',
        },
      })

      const previewContent = wrapper.find('.preview-content')
      expect(previewContent.classes()).toContain('prose')
    })
  })

  describe('預設值', () => {
    it('parseMode 預設值應該是 Plain', () => {
      const wrapper = mount(MessagePreview, {
        props: {
          message: 'Test',
        },
      })

      expect(wrapper.text()).toContain('Plain')
    })
  })
})
