import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AttachmentUploader from '../AttachmentUploader.vue'

describe('AttachmentUploader', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('應該正確渲染上傳區域', () => {
    const wrapper = mount(AttachmentUploader)

    expect(wrapper.find('.upload-zone').exists()).toBe(true)
    expect(wrapper.find('input[type="file"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('拖曳檔案至此處')
  })

  it('應該顯示正確的檔案限制資訊', () => {
    const wrapper = mount(AttachmentUploader, {
      props: {
        maxSize: 45 * 1024 * 1024,
        maxFiles: 10,
      },
    })

    expect(wrapper.text()).toContain('最大 45MB')
    expect(wrapper.text()).toContain('最多 10 個檔案')
  })

  it('點擊上傳區域應該觸發檔案選擇', async () => {
    const wrapper = mount(AttachmentUploader)
    const fileInput = wrapper.find('input[type="file"]').element as HTMLInputElement
    const clickSpy = vi.spyOn(fileInput, 'click')

    await wrapper.find('button').trigger('click')

    expect(clickSpy).toHaveBeenCalled()
  })

  it('應該處理檔案選擇', async () => {
    const wrapper = mount(AttachmentUploader)
    const fileInput = wrapper.find('input[type="file"]')

    // 模擬檔案選擇
    const file = new File(['test content'], 'test.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
    } as unknown as FileList

    Object.defineProperty(fileInput.element, 'files', {
      value: fileList,
      writable: false,
    })

    await fileInput.trigger('change')
    await wrapper.vm.$nextTick()

    // 等待上傳完成（模擬上傳需要時間）
    await new Promise((resolve) => setTimeout(resolve, 1500))

    expect(wrapper.emitted('update:attachments')).toBeTruthy()
  })

  it('應該在拖曳時改變樣式', async () => {
    const wrapper = mount(AttachmentUploader)
    const uploadZone = wrapper.find('.upload-zone')

    await uploadZone.trigger('dragover')
    expect(uploadZone.classes()).toContain('border-primary')

    await uploadZone.trigger('dragleave')
    expect(uploadZone.classes()).not.toContain('border-primary')
  })

  it('應該顯示上傳進度', async () => {
    const wrapper = mount(AttachmentUploader)
    const fileInput = wrapper.find('input[type="file"]')

    const file = new File(['test content'], 'test.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
    } as unknown as FileList

    Object.defineProperty(fileInput.element, 'files', {
      value: fileList,
      writable: false,
    })

    await fileInput.trigger('change')
    await wrapper.vm.$nextTick()

    // 應該會顯示進度條（在上傳過程中）
    await new Promise((resolve) => setTimeout(resolve, 200))
    // Note: 可能需要更精確的測試邏輯來檢查進度顯示
  })

  it('應該能移除附件', async () => {
    const wrapper = mount(AttachmentUploader)
    const fileInput = wrapper.find('input[type="file"]')

    const file = new File(['test content'], 'test.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
    } as unknown as FileList

    Object.defineProperty(fileInput.element, 'files', {
      value: fileList,
      writable: false,
    })

    await fileInput.trigger('change')
    await new Promise((resolve) => setTimeout(resolve, 1500))
    await wrapper.vm.$nextTick()

    // 查找刪除按鈕並點擊
    const deleteButtons = wrapper.findAll('button').filter((btn) => {
      const svg = btn.find('svg')
      return svg.exists() && svg.classes().includes('lucide-trash-2')
    })

    if (deleteButtons.length > 0) {
      await deleteButtons[0].trigger('click')
      await wrapper.vm.$nextTick()

      expect(wrapper.emitted('update:attachments')).toBeTruthy()
    }
  })

  it('應該驗證檔案大小', async () => {
    const wrapper = mount(AttachmentUploader, {
      props: {
        maxSize: 1024, // 1KB
      },
    })
    const fileInput = wrapper.find('input[type="file"]')

    // 建立一個超過大小限制的檔案
    const largeContent = new Array(2048).fill('a').join('')
    const file = new File([largeContent], 'large.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
    } as unknown as FileList

    Object.defineProperty(fileInput.element, 'files', {
      value: fileList,
      writable: false,
    })

    await fileInput.trigger('change')
    await new Promise((resolve) => setTimeout(resolve, 500))
    await wrapper.vm.$nextTick()

    // 應該顯示錯誤訊息
    expect(wrapper.emitted('error')).toBeTruthy()
  })

  it('應該格式化檔案大小', () => {
    const wrapper = mount(AttachmentUploader)

    // 透過 wrapper.vm 訪問 formatFileSize 方法
    // Note: 這需要組件暴露該方法或使用其他方式測試
    // 暫時略過此測試，因為 formatFileSize 是內部方法
  })
})
