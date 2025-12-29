import { http, HttpResponse, delay } from 'msw'
import type {
  Group,
  Category,
  Draft,
  BroadcastRecord,
  SendBroadcastDto,
  SaveDraftDto,
  LoginDto,
  LoginResponseDto,
  ApiResponse,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@/types/models'
import { SendStatus, BroadcastStatus, DraftStatus } from '@/types/models'
import { mockGroups, mockCategories, mockDrafts, mockBroadcastRecords, currentUser } from './data'

const API_BASE = '/api'

export const handlers = [
  // ========== 認證 API ==========

  // 登入
  http.post<never, LoginDto>(`${API_BASE}/auth/login`, async ({ request }) => {
    await delay(500)
    const body = await request.json()

    if (body.username === 'admin' && body.password === 'admin123') {
      const response: ApiResponse<LoginResponseDto> = {
        success: true,
        data: {
          accessToken: 'mock-jwt-token',
          refreshToken: 'mock-refresh-token',
          user: currentUser,
          expiresIn: 3600,
        },
      }
      return HttpResponse.json(response)
    }

    return HttpResponse.json(
      {
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: '帳號或密碼錯誤',
        },
      },
      { status: 401 }
    )
  }),

  // 登出
  http.post(`${API_BASE}/auth/logout`, async () => {
    await delay(200)
    return HttpResponse.json({ success: true, data: null })
  }),

  // ========== 群組 API ==========

  // 取得所有群組
  http.get(`${API_BASE}/groups`, async () => {
    await delay(300)
    const response: ApiResponse<Group[]> = {
      success: true,
      data: mockGroups,
    }
    return HttpResponse.json(response)
  }),

  // 取得單一群組
  http.get<{ id: string }>(`${API_BASE}/groups/:id`, async ({ params }) => {
    await delay(200)
    const group = mockGroups.find((g) => g.id === params.id)

    if (!group) {
      return HttpResponse.json(
        {
          success: false,
          error: { code: 'NOT_FOUND', message: '群組不存在' },
        },
        { status: 404 }
      )
    }

    return HttpResponse.json({ success: true, data: group })
  }),

  // ========== 分類 API ==========

  // 取得所有分類
  http.get(`${API_BASE}/categories`, async () => {
    await delay(200)
    const response: ApiResponse<Category[]> = {
      success: true,
      data: mockCategories,
    }
    return HttpResponse.json(response)
  }),

  // 建立分類
  http.post<never, CreateCategoryDto>(`${API_BASE}/categories`, async ({ request }) => {
    await delay(400)
    const body = await request.json()

    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name: body.name,
      createdBy: currentUser.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      color: body.color,
      description: body.description,
    }

    mockCategories.push(newCategory)
    return HttpResponse.json({ success: true, data: newCategory }, { status: 201 })
  }),

  // 更新分類
  http.patch<{ id: string }, UpdateCategoryDto>(
    `${API_BASE}/categories/:id`,
    async ({ params, request }) => {
      await delay(300)
      const body = await request.json()
      const index = mockCategories.findIndex((c) => c.id === params.id)

      if (index === -1) {
        return HttpResponse.json(
          {
            success: false,
            error: { code: 'NOT_FOUND', message: '分類不存在' },
          },
          { status: 404 }
        )
      }

      const existing = mockCategories[index]!
      mockCategories[index] = {
        id: existing.id,
        createdBy: existing.createdBy,
        createdAt: existing.createdAt,
        name: body.name ?? existing.name,
        color: body.color ?? existing.color,
        description: body.description ?? existing.description,
        updatedAt: new Date(),
      }

      return HttpResponse.json({ success: true, data: mockCategories[index] })
    }
  ),

  // 刪除分類
  http.delete<{ id: string }>(`${API_BASE}/categories/:id`, async ({ params }) => {
    await delay(300)
    const index = mockCategories.findIndex((c) => c.id === params.id)

    if (index === -1) {
      return HttpResponse.json(
        {
          success: false,
          error: { code: 'NOT_FOUND', message: '分類不存在' },
        },
        { status: 404 }
      )
    }

    // 移除群組的分類關聯
    mockGroups.forEach((group) => {
      group.categoryIds = group.categoryIds.filter((catId) => catId !== params.id)
    })

    mockCategories.splice(index, 1)
    return HttpResponse.json({ success: true, data: null }, { status: 204 })
  }),

  // 分配群組到分類
  http.post<{ id: string }, { groupIds: string[] }>(
    `${API_BASE}/categories/:id/assign-groups`,
    async ({ params, request }) => {
      await delay(300)
      const body = await request.json()
      const categoryId = params.id

      // 檢查分類是否存在
      const category = mockCategories.find((c) => c.id === categoryId)
      if (!category) {
        return HttpResponse.json(
          {
            success: false,
            error: { code: 'NOT_FOUND', message: '分類不存在' },
          },
          { status: 404 }
        )
      }

      // 先移除所有群組中此分類的關聯
      mockGroups.forEach((group) => {
        group.categoryIds = group.categoryIds.filter((catId) => catId !== categoryId)
      })

      // 將選中的群組加入此分類
      body.groupIds.forEach((groupId) => {
        const group = mockGroups.find((g) => g.id === groupId)
        if (group && !group.categoryIds.includes(categoryId)) {
          group.categoryIds.push(categoryId)
        }
      })

      return HttpResponse.json({ success: true, data: null })
    }
  ),

  // ========== 廣播 API ==========

  // 發送廣播
  http.post<never, SendBroadcastDto>(`${API_BASE}/broadcasts`, async ({ request }) => {
    await delay(1000) // 模擬發送時間
    const body = await request.json()

    const newBroadcast: BroadcastRecord = {
      id: `broadcast-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.displayName,
      sentAt: new Date(),
      messageSnapshot: {
        content: body.content,
        parseMode: body.parseMode,
        attachments: body.attachments || [],
      },
      totalGroups: body.groupIds.length,
      successCount: body.groupIds.length,
      failedCount: 0,
      results: body.groupIds.map((groupId) => {
        const group = mockGroups.find((g) => g.id === groupId)
        return {
          groupId,
          groupName: group?.name || 'Unknown Group',
          status: SendStatus.Success,
          sentAt: new Date(),
          telegramMessageId: Math.floor(Math.random() * 100000),
        }
      }),
      overallStatus: BroadcastStatus.Completed,
      createdAt: new Date(),
      completedAt: new Date(),
    }

    mockBroadcastRecords.unshift(newBroadcast)
    return HttpResponse.json({ success: true, data: newBroadcast }, { status: 201 })
  }),

  // 取得廣播歷史
  http.get(`${API_BASE}/broadcasts`, async () => {
    await delay(300)
    const response: ApiResponse<BroadcastRecord[]> = {
      success: true,
      data: mockBroadcastRecords,
    }
    return HttpResponse.json(response)
  }),

  // ========== 草稿 API ==========

  // 取得所有草稿（包含已發送的草稿）
  http.get(`${API_BASE}/drafts`, async () => {
    await delay(200)
    const response: ApiResponse<Draft[]> = {
      success: true,
      data: mockDrafts, // 回傳所有草稿，讓前端根據 status 分類
    }
    return HttpResponse.json(response)
  }),

  // 儲存草稿
  http.post<never, SaveDraftDto>(`${API_BASE}/drafts`, async ({ request }) => {
    await delay(300)
    const body = await request.json()

    const newDraft: Draft = {
      id: `draft-${Date.now()}`,
      title: body.title,
      content: body.content,
      parseMode: body.parseMode,
      selectedGroupIds: body.selectedGroupIds,
      attachments: body.attachments || [],
      createdBy: currentUser.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: DraftStatus.Draft,
      lastModifiedBy: currentUser.id,
    }

    mockDrafts.push(newDraft)
    return HttpResponse.json({ success: true, data: newDraft }, { status: 201 })
  }),

  // 更新草稿
  http.patch<{ id: string }, Partial<SaveDraftDto>>(
    `${API_BASE}/drafts/:id`,
    async ({ params, request }) => {
      await delay(300)
      const body = await request.json()
      const index = mockDrafts.findIndex((d) => d.id === params.id)

      if (index === -1) {
        return HttpResponse.json(
          {
            success: false,
            error: { code: 'NOT_FOUND', message: '草稿不存在' },
          },
          { status: 404 }
        )
      }

      const existing = mockDrafts[index]!
      mockDrafts[index] = {
        id: existing.id,
        createdBy: existing.createdBy,
        createdAt: existing.createdAt,
        status: body.status ?? existing.status,
        broadcastRecordId: body.broadcastRecordId ?? existing.broadcastRecordId,
        title: body.title ?? existing.title,
        content: body.content ?? existing.content,
        parseMode: body.parseMode ?? existing.parseMode,
        selectedGroupIds: body.selectedGroupIds ?? existing.selectedGroupIds,
        attachments: body.attachments ?? existing.attachments,
        updatedAt: new Date(),
        lastModifiedBy: currentUser.id,
      }

      return HttpResponse.json({ success: true, data: mockDrafts[index] })
    }
  ),

  // 刪除草稿
  http.delete<{ id: string }>(`${API_BASE}/drafts/:id`, async ({ params }) => {
    await delay(200)
    const index = mockDrafts.findIndex((d) => d.id === params.id)

    if (index === -1) {
      return HttpResponse.json(
        {
          success: false,
          error: { code: 'NOT_FOUND', message: '草稿不存在' },
        },
        { status: 404 }
      )
    }

    mockDrafts.splice(index, 1)
    return HttpResponse.json({ success: true, data: null }, { status: 204 })
  }),
]
