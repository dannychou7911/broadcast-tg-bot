import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useFileUpload } from '../useFileUpload'

describe('useFileUpload', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('應該正確初始化狀態', () => {
    const { attachments, isUploading, hasErrors, totalSize } = useFileUpload()

    expect(attachments.value).toEqual([])
    expect(isUploading.value).toBe(false)
    expect(hasErrors.value).toBe(false)
    expect(totalSize.value).toBe(0)
  })

  it('應該使用預設選項', () => {
    const { maxSize, maxFiles, accept } = useFileUpload()

    expect(maxSize).toBe(45 * 1024 * 1024) // 45MB
    expect(maxFiles).toBe(10)
    expect(accept).toBe('image/*,video/*,application/pdf')
  })

  it('應該使用自訂選項', () => {
    const { maxSize, maxFiles, accept } = useFileUpload({
      maxSize: 10 * 1024 * 1024,
      maxFiles: 5,
      accept: 'image/*',
    })

    expect(maxSize).toBe(10 * 1024 * 1024)
    expect(maxFiles).toBe(5)
    expect(accept).toBe('image/*')
  })

  it('應該能上傳檔案', async () => {
    const { attachments, uploadFiles } = useFileUpload()

    const file = new File(['test content'], 'test.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file
      },
    } as unknown as FileList

    const result = await uploadFiles(fileList)

    expect(result.success).toBe(1)
    expect(result.failed).toBe(0)
    expect(attachments.value).toHaveLength(1)
    expect(attachments.value[0].filename).toBe('test.png')
  })

  it('應該驗證檔案大小', async () => {
    const { uploadFiles, errors } = useFileUpload({
      maxSize: 100, // 100 bytes
    })

    const largeContent = new Array(200).fill('a').join('')
    const file = new File([largeContent], 'large.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file
      },
    } as unknown as FileList

    const result = await uploadFiles(fileList)

    expect(result.success).toBe(0)
    expect(result.failed).toBe(1)
    expect(errors.value).toHaveLength(1)
    expect(errors.value[0].error).toContain('檔案大小超過限制')
  })

  it('應該驗證檔案數量限制', async () => {
    const { uploadFiles, errors, attachments } = useFileUpload({
      maxFiles: 2,
    })

    // 先上傳 2 個檔案
    const file1 = new File(['content1'], 'test1.png', { type: 'image/png' })
    const file2 = new File(['content2'], 'test2.png', { type: 'image/png' })
    const fileList1 = {
      0: file1,
      1: file2,
      length: 2,
      item: (index: number) => [file1, file2][index],
      [Symbol.iterator]: function* () {
        yield file1
        yield file2
      },
    } as unknown as FileList

    await uploadFiles(fileList1)
    expect(attachments.value).toHaveLength(2)

    // 嘗試上傳第 3 個檔案
    const file3 = new File(['content3'], 'test3.png', { type: 'image/png' })
    const fileList2 = {
      0: file3,
      length: 1,
      item: () => file3,
      [Symbol.iterator]: function* () {
        yield file3
      },
    } as unknown as FileList

    const result = await uploadFiles(fileList2)

    expect(result.failed).toBe(1)
    expect(errors.value.length).toBeGreaterThan(0)
    expect(errors.value[errors.value.length - 1].error).toContain('附件數量已達上限')
  })

  it('應該正確識別檔案類型', async () => {
    const { attachments, uploadFiles } = useFileUpload()

    const imageFile = new File(['image'], 'image.png', { type: 'image/png' })
    const videoFile = new File(['video'], 'video.mp4', { type: 'video/mp4' })
    const pdfFile = new File(['pdf'], 'doc.pdf', { type: 'application/pdf' })

    const fileList = {
      0: imageFile,
      1: videoFile,
      2: pdfFile,
      length: 3,
      item: (index: number) => [imageFile, videoFile, pdfFile][index],
      [Symbol.iterator]: function* () {
        yield imageFile
        yield videoFile
        yield pdfFile
      },
    } as unknown as FileList

    await uploadFiles(fileList)

    expect(attachments.value[0].type).toBe('image')
    expect(attachments.value[1].type).toBe('video')
    expect(attachments.value[2].type).toBe('document')
  })

  it('應該能移除附件', async () => {
    const { attachments, uploadFiles, removeAttachment } = useFileUpload()

    const file = new File(['test'], 'test.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file
      },
    } as unknown as FileList

    await uploadFiles(fileList)
    expect(attachments.value).toHaveLength(1)

    const attachmentId = attachments.value[0].id
    removeAttachment(attachmentId)

    expect(attachments.value).toHaveLength(0)
  })

  it('應該能清除所有附件', async () => {
    const { attachments, uploadFiles, clearAttachments } = useFileUpload()

    const file1 = new File(['test1'], 'test1.png', { type: 'image/png' })
    const file2 = new File(['test2'], 'test2.png', { type: 'image/png' })
    const fileList = {
      0: file1,
      1: file2,
      length: 2,
      item: (index: number) => [file1, file2][index],
      [Symbol.iterator]: function* () {
        yield file1
        yield file2
      },
    } as unknown as FileList

    await uploadFiles(fileList)
    expect(attachments.value).toHaveLength(2)

    clearAttachments()

    expect(attachments.value).toHaveLength(0)
  })

  it('應該能清除錯誤', async () => {
    const { uploadFiles, errors, clearErrors } = useFileUpload({
      maxSize: 10,
    })

    const file = new File(['too large content'], 'test.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file
      },
    } as unknown as FileList

    await uploadFiles(fileList)
    expect(errors.value.length).toBeGreaterThan(0)

    clearErrors()

    expect(errors.value).toHaveLength(0)
  })

  it('應該追蹤上傳進度', async () => {
    const { uploadFiles, isUploading, uploadingFiles } = useFileUpload()

    const file = new File(['test'], 'test.png', { type: 'image/png' })
    const fileList = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file
      },
    } as unknown as FileList

    const uploadPromise = uploadFiles(fileList)

    // 在上傳過程中應該顯示進度
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(isUploading.value || uploadingFiles.value.size > 0).toBeTruthy()

    await uploadPromise

    // 上傳完成後應該清除進度
    expect(isUploading.value).toBe(false)
  })

  it('應該計算總大小', async () => {
    const { attachments, uploadFiles, totalSize } = useFileUpload()

    const file1 = new File(['12345'], 'test1.png', { type: 'image/png' })
    const file2 = new File(['67890'], 'test2.png', { type: 'image/png' })
    const fileList = {
      0: file1,
      1: file2,
      length: 2,
      item: (index: number) => [file1, file2][index],
      [Symbol.iterator]: function* () {
        yield file1
        yield file2
      },
    } as unknown as FileList

    await uploadFiles(fileList)

    expect(totalSize.value).toBe(file1.size + file2.size)
  })
})
