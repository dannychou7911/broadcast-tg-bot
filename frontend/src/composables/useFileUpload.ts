import { ref, computed } from 'vue'
import type { Attachment, AttachmentType } from '@/types/models'
import { logger } from '@/utils/logger'

interface UploadOptions {
  maxSize?: number // bytes, default 45MB
  accept?: string // MIME types
  maxFiles?: number
}

interface FileUploadError {
  file: File
  error: string
}

/**
 * 檔案上傳 Composable
 *
 * 提供檔案上傳功能，包含檔案驗證、預覽、進度追蹤
 *
 * @example
 * ```ts
 * const { attachments, uploadFiles, removeAttachment, isUploading } = useFileUpload({
 *   maxSize: 45 * 1024 * 1024, // 45MB
 *   maxFiles: 10
 * })
 *
 * const handleFiles = async (files: FileList) => {
 *   await uploadFiles(files)
 * }
 * ```
 */
export function useFileUpload(options: UploadOptions = {}) {
  const {
    maxSize = 45 * 1024 * 1024,
    maxFiles = 10,
    accept = 'image/*,video/*,application/pdf',
  } = options

  const attachments = ref<Attachment[]>([])
  const uploadingFiles = ref<Map<string, number>>(new Map()) // fileId -> progress
  const errors = ref<FileUploadError[]>([])

  const isUploading = computed(() => uploadingFiles.value.size > 0)
  const hasErrors = computed(() => errors.value.length > 0)
  const totalSize = computed(() => attachments.value.reduce((sum, att) => sum + att.size, 0))

  /**
   * 驗證檔案
   */
  function validateFile(file: File): string | null {
    // 檔案大小檢查
    if (file.size > maxSize) {
      return `檔案大小超過限制（最大 ${(maxSize / 1024 / 1024).toFixed(0)}MB）`
    }

    // 檔案數量檢查
    if (attachments.value.length >= maxFiles) {
      return `附件數量已達上限（${maxFiles} 個）`
    }

    // 總大小檢查
    if (totalSize.value + file.size > maxSize) {
      return `附件總大小超過限制`
    }

    return null
  }

  /**
   * 取得檔案類型
   */
  function getAttachmentType(mimeType: string): AttachmentType {
    if (mimeType.startsWith('image/')) {
      return 'image'
    } else if (mimeType.startsWith('video/')) {
      return 'video'
    } else {
      return 'document'
    }
  }

  /**
   * 模擬檔案上傳（實際專案中會上傳到伺服器）
   */
  async function simulateUpload(file: File, fileId: string): Promise<string> {
    return new Promise((resolve) => {
      let progress = 0
      const interval = setInterval(() => {
        progress += 10
        uploadingFiles.value.set(fileId, progress)

        if (progress >= 100) {
          clearInterval(interval)
          uploadingFiles.value.delete(fileId)
          // 實際專案中，這裡會返回伺服器的檔案 URL
          resolve(URL.createObjectURL(file))
        }
      }, 100)
    })
  }

  /**
   * 上傳檔案
   */
  async function uploadFiles(files: FileList | File[]) {
    errors.value = []
    const fileArray = Array.from(files)

    logger.info('[useFileUpload] 開始上傳檔案', {
      count: fileArray.length,
      totalSize: fileArray.reduce((sum, f) => sum + f.size, 0),
    })

    for (const file of fileArray) {
      const error = validateFile(file)
      if (error) {
        errors.value.push({ file, error })
        logger.warn('[useFileUpload] 檔案驗證失敗', {
          filename: file.name,
          error,
        })
        continue
      }

      const fileId = `${file.name}-${Date.now()}`

      try {
        uploadingFiles.value.set(fileId, 0)

        // 上傳檔案（這裡是模擬，實際會呼叫 API）
        const url = await simulateUpload(file, fileId)

        // 建立附件物件
        const attachment: Attachment = {
          id: fileId,
          type: getAttachmentType(file.type),
          filename: file.name,
          size: file.size,
          url,
          mimeType: file.type,
          uploadedAt: new Date(),
        }

        attachments.value.push(attachment)

        logger.info('[useFileUpload] 檔案上傳成功', {
          filename: file.name,
          size: file.size,
          type: attachment.type,
        })
      } catch (err) {
        uploadingFiles.value.delete(fileId)
        errors.value.push({
          file,
          error: err instanceof Error ? err.message : '上傳失敗',
        })
        logger.error('[useFileUpload] 檔案上傳失敗', {
          filename: file.name,
          error: err,
        })
      }
    }

    return {
      success: attachments.value.length,
      failed: errors.value.length,
    }
  }

  /**
   * 移除附件
   */
  function removeAttachment(attachmentId: string) {
    const index = attachments.value.findIndex((a) => a.id === attachmentId)
    if (index > -1) {
      const attachment = attachments.value[index]
      // 釋放 Blob URL
      if (attachment.url.startsWith('blob:')) {
        URL.revokeObjectURL(attachment.url)
      }
      attachments.value.splice(index, 1)
      logger.debug('[useFileUpload] 移除附件', { attachmentId })
    }
  }

  /**
   * 清除所有附件
   */
  function clearAttachments() {
    // 釋放所有 Blob URLs
    attachments.value.forEach((att) => {
      if (att.url.startsWith('blob:')) {
        URL.revokeObjectURL(att.url)
      }
    })
    attachments.value = []
    errors.value = []
    logger.debug('[useFileUpload] 清除所有附件')
  }

  /**
   * 清除錯誤
   */
  function clearErrors() {
    errors.value = []
  }

  return {
    // 狀態
    attachments,
    uploadingFiles,
    errors,

    // 計算屬性
    isUploading,
    hasErrors,
    totalSize,

    // 設定
    maxSize,
    maxFiles,
    accept,

    // 方法
    uploadFiles,
    removeAttachment,
    clearAttachments,
    clearErrors,
  }
}
