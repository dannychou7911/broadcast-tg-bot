import { describe, it, expect } from 'vitest'
import {
  broadcastMessageSchema,
  loginSchema,
  groupSchema,
  categorySchema,
  draftSchema,
} from '@/schemas/validation'

describe('表單驗證 Schema', () => {
  describe('broadcastMessageSchema', () => {
    it('應該驗證有效的廣播訊息', () => {
      const validData = {
        message: '測試訊息',
        selectedGroupIds: ['group-1', 'group-2'],
      }

      const result = broadcastMessageSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('應該拒絕空訊息', () => {
      const invalidData = {
        message: '',
        selectedGroupIds: ['group-1'],
      }

      const result = broadcastMessageSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('請輸入訊息內容')
      }
    })

    it('應該拒絕超過 4096 字元的訊息', () => {
      const invalidData = {
        message: 'a'.repeat(4097),
        selectedGroupIds: ['group-1'],
      }

      const result = broadcastMessageSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('4096')
      }
    })

    it('應該拒絕空群組列表', () => {
      const invalidData = {
        message: '測試訊息',
        selectedGroupIds: [],
      }

      const result = broadcastMessageSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('至少選擇一個群組')
      }
    })

    it('應該拒絕超過 100 個群組', () => {
      const invalidData = {
        message: '測試訊息',
        selectedGroupIds: Array.from({ length: 101 }, (_, i) => `group-${i}`),
      }

      const result = broadcastMessageSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('100')
      }
    })
  })

  describe('loginSchema', () => {
    it('應該驗證有效的登入資料', () => {
      const validData = {
        username: 'admin',
        password: 'password123',
      }

      const result = loginSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('應該拒絕過短的使用者名稱', () => {
      const invalidData = {
        username: 'ab',
        password: 'password123',
      }

      const result = loginSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('至少需要 3 個字元')
      }
    })

    it('應該拒絕包含非法字元的使用者名稱', () => {
      const invalidData = {
        username: 'admin@test',
        password: 'password123',
      }

      const result = loginSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('字母、數字和底線')
      }
    })

    it('應該拒絕過短的密碼', () => {
      const invalidData = {
        username: 'admin',
        password: '12345',
      }

      const result = loginSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('至少需要 6 個字元')
      }
    })
  })

  describe('groupSchema', () => {
    it('應該驗證有效的群組資料', () => {
      const validData = {
        name: '技術討論群',
        description: '技術相關討論',
        categoryId: 'cat-1',
      }

      const result = groupSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('應該允許沒有描述的群組', () => {
      const validData = {
        name: '技術討論群',
      }

      const result = groupSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('應該拒絕空群組名稱', () => {
      const invalidData = {
        name: '',
      }

      const result = groupSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('請輸入群組名稱')
      }
    })

    it('應該拒絕過長的描述', () => {
      const invalidData = {
        name: '技術討論群',
        description: 'a'.repeat(501),
      }

      const result = groupSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('500')
      }
    })
  })

  describe('categorySchema', () => {
    it('應該驗證有效的分類資料', () => {
      const validData = {
        name: '技術類',
        color: '#4F46E5',
      }

      const result = categorySchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('應該使用預設顏色', () => {
      const validData = {
        name: '技術類',
      }

      const result = categorySchema.safeParse(validData)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.color).toBe('#4F46E5')
      }
    })

    it('應該拒絕無效的顏色代碼', () => {
      const invalidData = {
        name: '技術類',
        color: 'red',
      }

      const result = categorySchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('有效的顏色代碼')
      }
    })
  })

  describe('draftSchema', () => {
    it('應該驗證有效的草稿資料', () => {
      const validData = {
        title: '測試草稿',
        message: '草稿內容',
        selectedGroupIds: ['group-1'],
      }

      const result = draftSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('應該使用預設的空群組列表', () => {
      const validData = {
        title: '測試草稿',
        message: '草稿內容',
      }

      const result = draftSchema.safeParse(validData)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.selectedGroupIds).toEqual([])
      }
    })

    it('應該拒絕空標題', () => {
      const invalidData = {
        title: '',
        message: '草稿內容',
      }

      const result = draftSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('請輸入草稿標題')
      }
    })

    it('應該拒絕超過 4096 字元的訊息', () => {
      const invalidData = {
        title: '測試草稿',
        message: 'a'.repeat(4097),
      }

      const result = draftSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('4096')
      }
    })
  })
})
