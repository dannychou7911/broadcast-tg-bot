# Phase 1: Data Model Design

**Date**: 2025-12-23
**Focus**: Frontend TypeScript Interfaces & Domain Models

## Overview

本文件定義前端使用的 TypeScript 資料模型,這些 interfaces 將用於:

1. Pinia stores 的狀態型別
2. API request/response 型別 (與 OpenAPI spec 對應)
3. 元件 props 與 emits 型別
4. Mock data 結構

**Note**: Phase 1 (Frontend-First) 僅定義前端所需型別,Phase 2 後端開發時可能需要調整以符合 Prisma schema。

## Core Domain Models

### 1. Group (群組)

```typescript
/**
 * Telegram 群組實體
 * 對應 spec.md 的 Key Entity: Group
 */
export interface Group {
  /** 唯一識別碼 (Telegram Chat ID) */
  id: string
  
  /** 群組顯示名稱 */
  name: string
  
  /** 群組成員數量 */
  memberCount: number
  
  /** Bot 加入群組的時間 */
  joinedAt: Date
  
  /** 群組資訊最後更新時間 */
  lastUpdatedAt: Date
  
  /** 群組是否仍然活躍 (Bot 未被移除) */
  isActive: boolean
  
  /** 所屬分類 ID 陣列 (多對多關係) */
  categoryIds: string[]
  
  /** Telegram 群組頭像 URL (optional) */
  avatarUrl?: string
  
  /** 群組描述 (optional) */
  description?: string
}

/**
 * 群組建立/更新請求 DTO
 */
export interface CreateGroupDto {
  name: string
  categoryIds?: string[]
}

export interface UpdateGroupDto {
  name?: string
  categoryIds?: string[]
}
```

### 2. Category (分類)

```typescript
/**
 * 群組分類實體
 * 對應 spec.md 的 Key Entity: Category
 */
export interface Category {
  /** 唯一識別碼 */
  id: string
  
  /** 分類名稱 */
  name: string
  
  /** 建立者 ID */
  createdBy: string
  
  /** 建立時間 */
  createdAt: Date
  
  /** 最後更新時間 */
  updatedAt: Date
  
  /** 分類顏色標籤 (hex color for UI) */
  color?: string
  
  /** 分類描述 */
  description?: string
}

/**
 * 分類建立/更新請求 DTO
 */
export interface CreateCategoryDto {
  name: string
  color?: string
  description?: string
}

export interface UpdateCategoryDto {
  name?: string
  color?: string
  description?: string
}
```

### 3. Message (訊息)

```typescript
/**
 * 訊息內容格式
 */
export enum MessageParseMode {
  MARKDOWN = 'Markdown',
  HTML = 'HTML',
  PLAIN = 'plain'
}

/**
 * 附件類型
 */
export enum AttachmentType {
  IMAGE = 'image',
  DOCUMENT = 'document',
  VIDEO = 'video'
}

/**
 * 訊息附件
 */
export interface Attachment {
  /** 附件唯一識別碼 */
  id: string
  
  /** 附件類型 */
  type: AttachmentType
  
  /** 檔案名稱 */
  filename: string
  
  /** 檔案大小 (bytes) */
  size: number
  
  /** 檔案 URL 或 Base64 (Frontend-First: 使用 Base64) */
  url: string
  
  /** MIME type */
  mimeType: string
  
  /** 上傳時間 */
  uploadedAt: Date
}

/**
 * 訊息實體
 * 對應 spec.md 的 Key Entity: Message
 */
export interface Message {
  /** 唯一識別碼 */
  id: string
  
  /** 訊息內容 */
  content: string
  
  /** 訊息解析模式 */
  parseMode: MessageParseMode
  
  /** 附件陣列 */
  attachments: Attachment[]
  
  /** 建立時間 */
  createdAt: Date
  
  /** 最後修改時間 */
  updatedAt: Date
  
  /** 發送時間 (null 表示尚未發送) */
  sentAt: Date | null
  
  /** 訊息狀態 */
  status: MessageStatus
  
  /** 建立者 ID */
  createdBy: string
}

/**
 * 訊息狀態
 */
export enum MessageStatus {
  DRAFT = 'draft',
  SENDING = 'sending',
  COMPLETED = 'completed',
  FAILED = 'failed'
}
```

### 4. BroadcastRecord (廣播記錄)

```typescript
/**
 * 單一群組發送結果
 */
export interface GroupSendResult {
  /** 群組 ID */
  groupId: string
  
  /** 群組名稱 (快照,避免群組被刪除後查不到) */
  groupName: string
  
  /** 發送狀態 */
  status: SendStatus
  
  /** 發送時間 */
  sentAt: Date | null
  
  /** 失敗原因 (當 status 為 FAILED 時) */
  errorMessage?: string
  
  /** Telegram Message ID (成功發送後的訊息 ID) */
  telegramMessageId?: number
}

/**
 * 發送狀態
 */
export enum SendStatus {
  PENDING = 'pending',
  SENDING = 'sending',
  SUCCESS = 'success',
  FAILED = 'failed'
}

/**
 * 廣播記錄實體
 * 對應 spec.md 的 Key Entity: Broadcast Record
 */
export interface BroadcastRecord {
  /** 唯一識別碼 */
  id: string
  
  /** 發送者 ID */
  senderId: string
  
  /** 發送者名稱 (快照) */
  senderName: string
  
  /** 發送時間 */
  sentAt: Date
  
  /** 訊息內容快照 */
  messageSnapshot: {
    content: string
    parseMode: MessageParseMode
    attachments: Attachment[]
  }
  
  /** 目標群組數量 */
  totalGroups: number
  
  /** 成功發送的群組數量 */
  successCount: number
  
  /** 失敗的群組數量 */
  failedCount: number
  
  /** 每個群組的發送結果 */
  results: GroupSendResult[]
  
  /** 整體狀態 */
  overallStatus: BroadcastStatus
  
  /** 建立時間 */
  createdAt: Date
  
  /** 完成時間 (null 表示尚未完成) */
  completedAt: Date | null
}

/**
 * 廣播整體狀態
 */
export enum BroadcastStatus {
  QUEUED = 'queued',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  PARTIAL_FAILURE = 'partial_failure',
  FAILED = 'failed'
}

/**
 * 發送廣播請求 DTO
 */
export interface SendBroadcastDto {
  /** 訊息內容 */
  content: string
  
  /** 訊息解析模式 */
  parseMode: MessageParseMode
  
  /** 目標群組 ID 陣列 */
  groupIds: string[]
  
  /** 附件陣列 */
  attachments?: Attachment[]
}

/**
 * 重試失敗群組請求 DTO
 */
export interface RetryBroadcastDto {
  /** 原始廣播記錄 ID */
  broadcastId: string
  
  /** 要重試的群組 ID 陣列 */
  groupIds: string[]
}
```

### 5. User (使用者)

```typescript
/**
 * 使用者權限等級
 */
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  READONLY = 'readonly'
}

/**
 * 使用者實體
 * 對應 spec.md 的 Key Entity: User
 */
export interface User {
  /** 唯一識別碼 */
  id: string
  
  /** 使用者帳號名稱 */
  username: string
  
  /** 顯示名稱 */
  displayName: string
  
  /** 權限等級 */
  role: UserRole
  
  /** 可訪問的分類 ID 陣列 (null 表示可訪問所有分類) */
  allowedCategoryIds: string[] | null
  
  /** 建立時間 */
  createdAt: Date
  
  /** 最後登入時間 */
  lastLoginAt: Date | null
  
  /** 使用者頭像 URL */
  avatarUrl?: string
  
  /** 電子郵件 */
  email?: string
}

/**
 * 使用者建立請求 DTO (管理員功能)
 */
export interface CreateUserDto {
  username: string
  password: string
  displayName: string
  role: UserRole
  allowedCategoryIds?: string[]
  email?: string
}

/**
 * 使用者更新請求 DTO
 */
export interface UpdateUserDto {
  displayName?: string
  role?: UserRole
  allowedCategoryIds?: string[]
  email?: string
}

/**
 * 登入請求 DTO
 */
export interface LoginDto {
  username: string
  password: string
}

/**
 * 登入回應 DTO
 */
export interface LoginResponseDto {
  /** JWT access token */
  accessToken: string
  
  /** JWT refresh token */
  refreshToken: string
  
  /** 使用者資訊 */
  user: User
  
  /** Token 過期時間 (秒) */
  expiresIn: number
}

/**
 * 修改密碼請求 DTO
 */
export interface ChangePasswordDto {
  oldPassword: string
  newPassword: string
}
```

### 6. Draft (草稿)

```typescript
/**
 * 草稿狀態
 */
export enum DraftStatus {
  DRAFT = 'draft',
  SENT = 'sent'
}

/**
 * 草稿實體
 * 對應 spec.md 的 Key Entity: Draft
 */
export interface Draft {
  /** 唯一識別碼 */
  id: string
  
  /** 草稿標題 */
  title: string
  
  /** 訊息內容 */
  content: string
  
  /** 訊息解析模式 */
  parseMode: MessageParseMode
  
  /** 已選群組 ID 陣列 */
  selectedGroupIds: string[]
  
  /** 附件陣列 */
  attachments: Attachment[]
  
  /** 建立者 ID */
  createdBy: string
  
  /** 建立時間 */
  createdAt: Date
  
  /** 最後修改時間 */
  updatedAt: Date
  
  /** 草稿狀態 */
  status: DraftStatus
  
  /** 如果已發送,關聯的廣播記錄 ID */
  broadcastRecordId?: string
  
  /** 最後修改者 ID (for conflict detection) */
  lastModifiedBy: string
}

/**
 * 草稿建立/更新請求 DTO
 */
export interface SaveDraftDto {
  title: string
  content: string
  parseMode: MessageParseMode
  selectedGroupIds: string[]
  attachments?: Attachment[]
}
```

## API Response Wrappers

### Standard API Response

```typescript
/**
 * 標準 API 成功回應
 */
export interface ApiResponse<T> {
  /** 回應資料 */
  data: T
  
  /** 成功訊息 */
  message?: string
  
  /** 時間戳 */
  timestamp: Date
}

/**
 * 標準 API 錯誤回應
 */
export interface ApiErrorResponse {
  /** 錯誤訊息 */
  error: string
  
  /** HTTP 狀態碼 */
  statusCode: number
  
  /** 詳細錯誤資訊 */
  details?: Record<string, unknown>
  
  /** 時間戳 */
  timestamp: Date
}

/**
 * 分頁查詢參數
 */
export interface PaginationQuery {
  /** 頁碼 (從 1 開始) */
  page: number
  
  /** 每頁筆數 */
  pageSize: number
  
  /** 排序欄位 */
  sortBy?: string
  
  /** 排序方向 */
  sortOrder?: 'asc' | 'desc'
}

/**
 * 分頁回應
 */
export interface PaginatedResponse<T> {
  /** 資料陣列 */
  data: T[]
  
  /** 分頁資訊 */
  pagination: {
    /** 當前頁碼 */
    currentPage: number
    
    /** 每頁筆數 */
    pageSize: number
    
    /** 總筆數 */
    totalItems: number
    
    /** 總頁數 */
    totalPages: number
    
    /** 是否有下一頁 */
    hasNext: boolean
    
    /** 是否有上一頁 */
    hasPrevious: boolean
  }
}
```

## Validation Rules

### Frontend Validation Constraints (Zod Schemas)

```typescript
import { z } from 'zod'

/**
 * 密碼驗證 schema (FR-013)
 * 至少 8 字元,必須包含英文字母和數字
 */
export const passwordSchema = z
  .string()
  .min(8, '密碼必須至少 8 字元')
  .regex(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]+$/, '密碼必須包含英文字母和數字')

/**
 * 使用者名稱驗證 schema
 * 3-50 字元,僅允許英數字、底線與連字號
 */
export const usernameSchema = z
  .string()
  .min(3, '使用者名稱至少 3 字元')
  .max(50, '使用者名稱不可超過 50 字元')
  .regex(/^[a-zA-Z0-9_-]+$/, '僅允許英數字、底線與連字號')

/**
 * 訊息內容驗證 schema (FR-018)
 * 不可超過 Telegram 4096 字元限制
 */
export const messageContentSchema = z
  .string()
  .min(1, '訊息內容不可為空')
  .max(4096, '訊息內容不可超過 4096 字元')

/**
 * 分類名稱驗證 schema
 */
export const categoryNameSchema = z
  .string()
  .min(1, '分類名稱不可為空')
  .max(50, '分類名稱不可超過 50 字元')

/**
 * 附件驗證 schema (FR-017)
 * 單一附件基本驗證
 */
export const attachmentSchema = z.object({
  id: z.string(),
  type: z.enum(['image', 'document', 'video']),
  filename: z.string(),
  size: z.number().positive(),
  url: z.string(),
  mimeType: z.string(),
  uploadedAt: z.date()
})

/**
 * 附件陣列驗證 (含總大小限制)
 */
export const attachmentsSchema = z
  .array(attachmentSchema)
  .refine(
    (attachments) => {
      const totalSize = attachments.reduce((sum, att) => sum + att.size, 0)
      return totalSize <= 45 * 1024 * 1024 // 45MB
    },
    { message: '所有附件總大小不可超過 45MB' }
  )

/**
 * 登入表單驗證 schema
 */
export const loginSchema = z.object({
  username: usernameSchema,
  password: passwordSchema
})

/**
 * 修改密碼表單驗證 schema
 */
export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, '請輸入舊密碼'),
  newPassword: passwordSchema,
  confirmPassword: z.string()
}).refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: '新密碼與確認密碼不一致',
    path: ['confirmPassword']
  }
)

/**
 * 草稿儲存表單驗證 schema
 */
export const saveDraftSchema = z.object({
  title: z.string().min(1, '草稿標題不可為空').max(100),
  content: messageContentSchema,
  parseMode: z.enum(['Markdown', 'HTML', 'plain']),
  selectedGroupIds: z.array(z.string()).min(1, '至少選擇一個群組'),
  attachments: attachmentsSchema.optional()
})

/**
 * 發送廣播表單驗證 schema
 */
export const sendBroadcastSchema = z.object({
  content: messageContentSchema,
  parseMode: z.enum(['Markdown', 'HTML', 'plain']),
  groupIds: z.array(z.string()).min(1, '至少選擇一個群組'),
  attachments: attachmentsSchema.optional()
})

/**
 * 建立分類表單驗證 schema
 */
export const createCategorySchema = z.object({
  name: categoryNameSchema,
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, '請輸入有效的顏色碼').optional(),
  description: z.string().max(200).optional()
})

/**
 * 建立使用者表單驗證 schema (管理員功能)
 */
export const createUserSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
  displayName: z.string().min(1, '顯示名稱不可為空'),
  role: z.enum(['admin', 'user', 'readonly']),
  allowedCategoryIds: z.array(z.string()).optional(),
  email: z.string().email('請輸入有效的電子郵件').optional()
})

/**
 * TypeScript 型別推導
 */
export type LoginForm = z.infer<typeof loginSchema>
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>
export type SaveDraftForm = z.infer<typeof saveDraftSchema>
export type SendBroadcastForm = z.infer<typeof sendBroadcastSchema>
export type CreateCategoryForm = z.infer<typeof createCategorySchema>
export type CreateUserForm = z.infer<typeof createUserSchema>

/**
 * 驗證常數 (保留供程式碼引用)
 */
export const ValidationConstants = {
  PASSWORD_MIN_LENGTH: 8,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 50,
  MESSAGE_MAX_LENGTH: 4096,
  CATEGORY_NAME_MAX_LENGTH: 50,
  ATTACHMENT_MAX_TOTAL_SIZE: 45 * 1024 * 1024 // 45MB
} as const
```

## State Management Types (Pinia Stores)

### Auth Store State

```typescript
/**
 * 驗證狀態
 */
export interface AuthState {
  /** 當前登入使用者 */
  currentUser: User | null
  
  /** Access token */
  accessToken: string | null
  
  /** Refresh token */
  refreshToken: string | null
  
  /** 是否正在登入 */
  isLoggingIn: boolean
  
  /** 是否已驗證 */
  isAuthenticated: boolean
}
```

### Broadcast Store State

```typescript
/**
 * 廣播狀態
 */
export interface BroadcastState {
  /** 廣播歷史記錄 */
  history: BroadcastRecord[]
  
  /** 是否正在發送 */
  isSending: boolean
  
  /** 當前廣播進度 (0-100) */
  sendingProgress: number
  
  /** 當前正在發送的廣播 ID */
  currentBroadcastId: string | null
}
```

### Group Store State

```typescript
/**
 * 群組狀態
 */
export interface GroupState {
  /** 所有群組 */
  groups: Group[]
  
  /** 群組最後同步時間 */
  lastSyncedAt: Date | null
  
  /** 是否正在同步 */
  isSyncing: boolean
  
  /** 同步失敗錯誤訊息 */
  syncError: string | null
}
```

### Category Store State

```typescript
/**
 * 分類狀態
 */
export interface CategoryState {
  /** 所有分類 */
  categories: Category[]
  
  /** 是否正在載入 */
  isLoading: boolean
}
```

### Draft Store State

```typescript
/**
 * 草稿狀態
 */
export interface DraftState {
  /** 所有草稿 */
  drafts: Draft[]
  
  /** 當前編輯中的草稿 */
  currentDraft: Draft | null
  
  /** 自動儲存計時器 ID */
  autoSaveTimerId: number | null
  
  /** 最後自動儲存時間 */
  lastAutoSaveAt: Date | null
}
```

## Type Guards and Utilities

```typescript
/**
 * Type guard: 檢查是否為有效的 API 錯誤回應
 */
export function isApiErrorResponse(obj: unknown): obj is ApiErrorResponse {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'error' in obj &&
    'statusCode' in obj
  )
}

/**
 * Type guard: 檢查使用者是否為管理員
 */
export function isAdmin(user: User): boolean {
  return user.role === UserRole.ADMIN
}

/**
 * Type guard: 檢查使用者是否可編輯
 */
export function canEdit(user: User): boolean {
  return user.role === UserRole.ADMIN || user.role === UserRole.USER
}

/**
 * Helper: 計算附件總大小
 */
export function calculateTotalAttachmentSize(attachments: Attachment[]): number {
  return attachments.reduce((total, att) => total + att.size, 0)
}

/**
 * Helper: 驗證附件總大小
 */
export function validateAttachmentSize(attachments: Attachment[]): string | null {
  const totalSize = calculateTotalAttachmentSize(attachments)
  if (totalSize > ValidationRules.ATTACHMENT.MAX_TOTAL_SIZE) {
    return ValidationRules.ATTACHMENT.ERROR_MESSAGE
  }
  return null
}

/**
 * Helper: 格式化檔案大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}
```

## Next Steps

完成資料模型定義後,接下來建立:

1. **contracts/api.yaml** - OpenAPI specification (定義完整 API endpoints 與 request/response schema)
2. **quickstart.md** - 前端開發環境設定指南
3. 根據這些 interfaces 建立 Mock data fixtures
