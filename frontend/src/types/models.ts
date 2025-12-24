/**
 * 資料模型型別定義
 * 基於 specs/001-tg-broadcast/data-model.md
 */

// ============= Enums =============

export const MessageParseMode = {
  Markdown: 'Markdown',
  HTML: 'HTML',
  Plain: 'plain',
} as const

export type MessageParseMode = (typeof MessageParseMode)[keyof typeof MessageParseMode]

export const AttachmentType = {
  Image: 'image',
  Document: 'document',
  Video: 'video',
} as const

export type AttachmentType = (typeof AttachmentType)[keyof typeof AttachmentType]

export const MessageStatus = {
  Draft: 'draft',
  Sending: 'sending',
  Completed: 'completed',
  Failed: 'failed',
} as const

export type MessageStatus = (typeof MessageStatus)[keyof typeof MessageStatus]

export const SendStatus = {
  Pending: 'pending',
  Sending: 'sending',
  Success: 'success',
  Failed: 'failed',
} as const

export type SendStatus = (typeof SendStatus)[keyof typeof SendStatus]

export const BroadcastStatus = {
  Queued: 'queued',
  InProgress: 'in_progress',
  Completed: 'completed',
  PartialFailure: 'partial_failure',
  Failed: 'failed',
} as const

export type BroadcastStatus = (typeof BroadcastStatus)[keyof typeof BroadcastStatus]

export const UserRole = {
  Admin: 'admin',
  User: 'user',
  ReadOnly: 'readonly',
} as const

export type UserRole = (typeof UserRole)[keyof typeof UserRole]

export const DraftStatus = {
  Draft: 'draft',
  Sent: 'sent',
} as const

export type DraftStatus = (typeof DraftStatus)[keyof typeof DraftStatus]

// ============= Core Entities =============

export interface Group {
  id: string
  name: string
  memberCount: number
  joinedAt: Date
  lastUpdatedAt: Date
  isActive: boolean
  categoryIds: string[]
  avatarUrl?: string
  description?: string
}

export interface Category {
  id: string
  name: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
  color?: string
  description?: string
}

export interface Attachment {
  id: string
  type: AttachmentType
  filename: string
  size: number
  url: string
  mimeType: string
  uploadedAt: Date
}

export interface Message {
  id: string
  content: string
  parseMode: MessageParseMode
  attachments: Attachment[]
  createdAt: Date
  updatedAt: Date
  sentAt: Date | null
  status: MessageStatus
  createdBy: string
}

export interface GroupSendResult {
  groupId: string
  groupName: string
  status: SendStatus
  sentAt: Date | null
  errorMessage?: string
  telegramMessageId?: number
}

export interface BroadcastRecord {
  id: string
  senderId: string
  senderName: string
  sentAt: Date
  messageSnapshot: {
    content: string
    parseMode: MessageParseMode
    attachments: Attachment[]
  }
  totalGroups: number
  successCount: number
  failedCount: number
  results: GroupSendResult[]
  overallStatus: BroadcastStatus
  createdAt: Date
  completedAt: Date | null
}

export interface User {
  id: string
  username: string
  displayName: string
  role: UserRole
  allowedCategoryIds: string[] | null
  createdAt: Date
  lastLoginAt: Date | null
  avatarUrl?: string
  email?: string
}

export interface Draft {
  id: string
  title: string
  content: string
  parseMode: MessageParseMode
  selectedGroupIds: string[]
  attachments: Attachment[]
  createdBy: string
  createdAt: Date
  updatedAt: Date
  status: DraftStatus
  broadcastRecordId?: string
  lastModifiedBy: string
}

// ============= DTOs =============

export interface CreateGroupDto {
  name: string
  categoryIds?: string[]
}

export interface UpdateGroupDto {
  name?: string
  categoryIds?: string[]
}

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

export interface SendBroadcastDto {
  content: string
  parseMode: MessageParseMode
  groupIds: string[]
  attachments?: Attachment[]
}

export interface RetryBroadcastDto {
  broadcastId: string
  groupIds: string[]
}

export interface CreateUserDto {
  username: string
  password: string
  displayName: string
  role: UserRole
  allowedCategoryIds?: string[]
  email?: string
}

export interface UpdateUserDto {
  displayName?: string
  role?: UserRole
  allowedCategoryIds?: string[]
  email?: string
}

export interface LoginDto {
  username: string
  password: string
}

export interface LoginResponseDto {
  accessToken: string
  refreshToken: string
  user: User
  expiresIn: number
}

export interface ChangePasswordDto {
  oldPassword: string
  newPassword: string
}

export interface SaveDraftDto {
  title: string
  content: string
  parseMode: MessageParseMode
  selectedGroupIds: string[]
  attachments?: Attachment[]
}

// ============= API Response Wrappers =============

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasNext: boolean
}
