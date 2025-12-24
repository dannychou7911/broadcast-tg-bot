import type { AxiosError } from 'axios'

export interface AppError {
  message: string
  code?: string
  statusCode?: number
  details?: unknown
}

/**
 * 統一錯誤處理函式
 */
export function handleError(error: unknown): AppError {
  if (isAxiosError(error)) {
    const responseData = error.response?.data as { message?: string } | undefined
    return {
      message: responseData?.message || error.message,
      code: error.code,
      statusCode: error.response?.status,
      details: error.response?.data,
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      details: error,
    }
  }

  return {
    message: '未知錯誤',
    details: error,
  }
}

/**
 * 型別守衛：檢查是否為 Axios 錯誤
 */
export function isAxiosError(error: unknown): error is AxiosError {
  return (error as AxiosError).isAxiosError === true
}

/**
 * 格式化錯誤訊息
 */
export function formatErrorMessage(error: AppError): string {
  if (error.statusCode) {
    return `[${error.statusCode}] ${error.message}`
  }
  return error.message
}

/**
 * 顯示錯誤通知（可與 UI 框架整合）
 */
export function showErrorNotification(error: AppError): void {
  // TODO: 整合 toast/notification 元件
  console.error('[Error]', formatErrorMessage(error))
}
