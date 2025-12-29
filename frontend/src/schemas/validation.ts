import { z } from 'zod'

/**
 * 廣播訊息驗證 Schema
 */
export const broadcastMessageSchema = z.object({
  message: z.string().min(1, '請輸入訊息內容').max(4096, '訊息長度不得超過 4096 個字元'),

  selectedGroupIds: z
    .array(z.string())
    .min(1, '請至少選擇一個群組')
    .max(100, '一次最多選擇 100 個群組'),
})

/**
 * 廣播訊息表單型別
 */
export type BroadcastMessageForm = z.infer<typeof broadcastMessageSchema>

/**
 * 群組管理驗證 Schema
 */
export const groupSchema = z.object({
  name: z.string().min(1, '請輸入群組名稱').max(100, '群組名稱不得超過 100 個字元'),

  description: z.string().max(500, '描述不得超過 500 個字元').optional(),

  categoryId: z.string().optional(),
})

/**
 * 群組表單型別
 */
export type GroupForm = z.infer<typeof groupSchema>

/**
 * 分類管理驗證 Schema
 */
export const categorySchema = z.object({
  name: z.string().min(1, '請輸入分類名稱').max(50, '分類名稱不得超過 50 個字元'),

  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, '請輸入有效的顏色代碼（例如：#4F46E5）')
    .optional()
    .default('#4F46E5'),

  description: z.string().optional(),
})

/**
 * 分類表單型別
 */
export type CategoryForm = z.infer<typeof categorySchema>

/**
 * 登入驗證 Schema
 */
export const loginSchema = z.object({
  username: z
    .string()
    .min(3, '使用者名稱至少需要 3 個字元')
    .max(50, '使用者名稱不得超過 50 個字元')
    .regex(/^[a-zA-Z0-9_]+$/, '使用者名稱只能包含字母、數字和底線'),

  password: z.string().min(6, '密碼至少需要 6 個字元').max(100, '密碼不得超過 100 個字元'),
})

/**
 * 登入表單型別
 */
export type LoginForm = z.infer<typeof loginSchema>

/**
 * 草稿驗證 Schema
 */
export const draftSchema = z.object({
  title: z.string().min(1, '請輸入草稿標題').max(100, '標題不得超過 100 個字元'),

  message: z.string().min(1, '請輸入訊息內容').max(4096, '訊息長度不得超過 4096 個字元'),

  selectedGroupIds: z.array(z.string()).optional().default([]),
})

/**
 * 草稿表單型別
 */
export type DraftForm = z.infer<typeof draftSchema>

/**
 * 強密碼驗證 Schema
 * 要求：至少 8 個字元，包含英文和數字
 */
export const strongPasswordSchema = z
  .string()
  .min(8, '密碼至少需要 8 個字元')
  .max(100, '密碼不得超過 100 個字元')
  .regex(/[a-zA-Z]/, '密碼必須包含至少一個英文字母')
  .regex(/[0-9]/, '密碼必須包含至少一個數字')

/**
 * 建立使用者驗證 Schema
 */
export const createUserSchema = z.object({
  username: z
    .string()
    .min(3, '使用者名稱至少需要 3 個字元')
    .max(50, '使用者名稱不得超過 50 個字元')
    .regex(/^[a-zA-Z0-9_]+$/, '使用者名稱只能包含字母、數字和底線'),

  displayName: z.string().min(1, '請輸入顯示名稱').max(100, '顯示名稱不得超過 100 個字元'),

  password: strongPasswordSchema,

  email: z.string().email('請輸入有效的電子郵件').optional(),

  role: z.enum(['admin', 'user', 'readonly'], {
    errorMap: () => ({ message: '請選擇有效的角色' }),
  }),
})

/**
 * 建立使用者表單型別
 */
export type CreateUserForm = z.infer<typeof createUserSchema>

/**
 * 修改密碼驗證 Schema
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, '請輸入目前密碼'),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, '請確認新密碼'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: '新密碼與確認密碼不符',
    path: ['confirmPassword'],
  })

/**
 * 修改密碼表單型別
 */
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>
