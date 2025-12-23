# Phase 0: Technology Research

**Date**: 2025-12-23
**Research Focus**: Frontend-First Development with Vue 3 + Mock Service Strategy

## Overview

本研究聚焦於 Frontend-First 開發模式所需的技術決策,優先建構前端完整功能,使用 Mock Service 模擬後端 API,再於 Phase 2 整合真實後端。

## 1. Vue 3 + TypeScript Project Structure

### Recommended Structure (Frontend-First)

```
frontend/
├── src/
│   ├── components/           # shadcn/ui components + custom components
│   │   ├── ui/              # shadcn/ui base components
│   │   ├── broadcast/       # Feature-specific components
│   │   └── layout/          # Layout components
│   ├── views/               # Page-level components (Vue Router)
│   │   ├── LoginView.vue
│   │   ├── DashboardView.vue
│   │   ├── BroadcastView.vue
│   │   └── HistoryView.vue
│   ├── stores/              # Pinia stores
│   │   ├── auth.ts
│   │   ├── broadcast.ts
│   │   ├── groups.ts
│   │   └── categories.ts
│   ├── services/            # API service layer
│   │   ├── api.ts           # Axios instance config
│   │   ├── mock/            # Mock service implementations
│   │   │   ├── handlers.ts  # MSW handlers (if using MSW)
│   │   │   └── data.ts      # Mock data fixtures
│   │   └── types.ts         # API request/response TypeScript types
│   ├── composables/         # Vue 3 Composition API reusable logic
│   │   ├── useBroadcast.ts
│   │   ├── useAuth.ts
│   │   └── useGroups.ts
│   ├── types/               # Shared TypeScript types/interfaces
│   │   ├── models.ts        # Domain models (Group, Message, etc.)
│   │   └── api.ts           # API contract types
│   ├── router/
│   │   └── index.ts         # Vue Router configuration
│   ├── App.vue
│   └── main.ts
├── tests/
│   ├── unit/                # Component unit tests (Vitest)
│   ├── integration/         # Integration tests
│   └── e2e/                 # End-to-end tests (Playwright/Cypress)
├── public/
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### Key Design Decisions

1. **Composition API Only**: 全面使用 Vue 3 Composition API (不使用 Options API)
2. **TypeScript Strict Mode**: `tsconfig.json` 啟用 `strict: true` 確保型別安全
3. **Component Organization**: 按功能分組 (broadcast/, layout/) 而非元件類型
4. **Service Layer Separation**: services/ 負責 API 呼叫,與 stores/ 分離以便後續替換 mock

## 2. Mock Service Strategy

### Option A: Mock Service Worker (MSW) - **RECOMMENDED**

**優點**:
- 攔截網路請求,前端程式碼無需修改即可切換 mock/real API
- 支援瀏覽器與 Node.js 環境 (開發 + 測試)
- 模擬真實網路延遲與錯誤情境
- 與 OpenAPI spec 整合良好

**缺點**:
- 需額外學習 MSW API
- 增加一個相依套件

**實作範例**:

```typescript
// src/services/mock/handlers.ts
import { http, HttpResponse } from 'msw'

export const handlers = [
  // 取得群組列表
  http.get('/api/groups', () => {
    return HttpResponse.json({
      data: [
        { id: '1', name: 'Customer Support TW', category: 'support', memberCount: 156 },
        { id: '2', name: 'VIP Customers', category: 'vip', memberCount: 42 }
      ]
    })
  }),

  // 發送廣播
  http.post('/api/broadcasts', async ({ request }) => {
    const body = await request.json()
    // 模擬延遲
    await new Promise(resolve => setTimeout(resolve, 1500))
    return HttpResponse.json({
      data: { 
        broadcastId: crypto.randomUUID(),
        status: 'queued',
        totalGroups: body.groupIds.length
      }
    })
  })
]
```

```typescript
// src/main.ts
async function enableMocking() {
  if (import.meta.env.MODE === 'development') {
    const { worker } = await import('./services/mock/browser')
    return worker.start()
  }
}

enableMocking().then(() => {
  createApp(App).mount('#app')
})
```

### Option B: Simple Service Mocks

**優點**:
- 零相依,實作簡單
- 完全控制 mock 行為

**缺點**:
- 需手動切換 mock/real service
- 無法模擬網路層面錯誤

**實作範例**:

```typescript
// src/services/broadcast.service.ts
import type { BroadcastRequest, BroadcastResponse } from './types'

export interface IBroadcastService {
  send(request: BroadcastRequest): Promise<BroadcastResponse>
  getHistory(): Promise<BroadcastRecord[]>
}

// Mock implementation
export class MockBroadcastService implements IBroadcastService {
  async send(request: BroadcastRequest): Promise<BroadcastResponse> {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return {
      broadcastId: crypto.randomUUID(),
      status: 'queued',
      totalGroups: request.groupIds.length
    }
  }

  async getHistory(): Promise<BroadcastRecord[]> {
    return mockBroadcastData
  }
}

// src/services/index.ts
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const broadcastService: IBroadcastService = USE_MOCK 
  ? new MockBroadcastService()
  : new ApiBroadcastService() // Real implementation (Phase 2)
```

**決策建議**: 採用 **MSW** (Option A),因為:
1. 符合 API-First 原則 (先定義 OpenAPI,MSW 根據 spec 產生 mock)
2. 測試時可重用相同 handlers
3. Phase 2 切換至真實 API 時前端程式碼零修改

## 3. shadcn/ui Integration with Vue 3

### Setup Process

```bash
# Install shadcn-vue (Vue port of shadcn/ui)
npm install -D @shadcn/vue
npx shadcn-vue@latest init
```

### Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

### Component Usage Pattern

```vue
<!-- src/views/BroadcastView.vue -->
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useBroadcastStore } from '@/stores/broadcast'

const store = useBroadcastStore()
const message = ref('')

const handleSend = async () => {
  await store.sendBroadcast({ message: message.value })
}
</script>

<template>
  <div class="container mx-auto p-6">
    <Textarea v-model="message" placeholder="輸入廣播訊息..." />
    <Button @click="handleSend" :disabled="store.isSending">
      {{ store.isSending ? '傳送中...' : '發送廣播' }}
    </Button>
  </div>
</template>
```

### Key Components for This Project

- **Button**: 發送廣播、儲存草稿按鈕
- **Textarea**: 訊息輸入框
- **Select**: 群組分類篩選
- **Checkbox**: 群組多選
- **Table**: 廣播歷史記錄
- **Dialog**: 確認對話框
- **Toast**: 成功/錯誤通知
- **Tabs**: 切換草稿/已發送
- **Badge**: 群組狀態標籤

## 4. Pinia Store Design Pattern

### Store Structure (Frontend-First)

```typescript
// src/stores/broadcast.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { broadcastService } from '@/services'
import type { BroadcastRequest, BroadcastRecord } from '@/types/models'

export const useBroadcastStore = defineStore('broadcast', () => {
  // State
  const history = ref<BroadcastRecord[]>([])
  const isSending = ref(false)
  const currentDraft = ref<BroadcastRequest | null>(null)

  // Getters
  const recentBroadcasts = computed(() => 
    history.value.slice(0, 10)
  )

  // Actions
  async function sendBroadcast(request: BroadcastRequest) {
    isSending.value = true
    try {
      const result = await broadcastService.send(request)
      history.value.unshift({ ...request, ...result, sentAt: new Date() })
      return result
    } finally {
      isSending.value = false
    }
  }

  async function loadHistory() {
    history.value = await broadcastService.getHistory()
  }

  function saveDraft(draft: BroadcastRequest) {
    currentDraft.value = draft
    localStorage.setItem('broadcast-draft', JSON.stringify(draft))
  }

  return {
    // State
    history,
    isSending,
    currentDraft,
    // Getters
    recentBroadcasts,
    // Actions
    sendBroadcast,
    loadHistory,
    saveDraft
  }
})
```

**Pattern**: 使用 Setup Store (Composition API style) 而非 Options Store

## 5. API Contract First Design

### OpenAPI Specification (定義 Mock API)

```yaml
# specs/001-tg-broadcast/contracts/api.yaml
openapi: 3.0.0
info:
  title: Telegram Broadcast API
  version: 1.0.0

paths:
  /api/broadcasts:
    post:
      summary: Send broadcast message
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/BroadcastRequest'
      responses:
        '200':
          description: Broadcast queued successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/BroadcastResponse'

  /api/groups:
    get:
      summary: List authorized Telegram groups
      parameters:
        - name: category
          in: query
          schema:
            type: string
      responses:
        '200':
          description: List of groups
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Group'

components:
  schemas:
    BroadcastRequest:
      type: object
      required:
        - message
        - groupIds
      properties:
        message:
          type: string
        groupIds:
          type: array
          items:
            type: string
        attachments:
          type: array
          items:
            $ref: '#/components/schemas/Attachment'
        parseMode:
          type: string
          enum: [Markdown, HTML]

    BroadcastResponse:
      type: object
      properties:
        broadcastId:
          type: string
        status:
          type: string
          enum: [queued, sending, completed, failed]
        totalGroups:
          type: number

    Group:
      type: object
      properties:
        id:
          type: string
        name:
          type: string
        category:
          type: string
        memberCount:
          type: number
        isActive:
          type: boolean
```

### Generate TypeScript Types from OpenAPI

```bash
npm install -D openapi-typescript
npx openapi-typescript specs/001-tg-broadcast/contracts/api.yaml -o src/types/api.d.ts
```

**Workflow**:
1. 先定義 OpenAPI spec (與後端協議)
2. 產生 TypeScript types (前端使用)
3. MSW 根據 spec 產生 mock handlers
4. Phase 2: 後端根據 spec 實作真實 API

## 6. Frontend Testing Strategy

### Testing Tools

- **Vitest**: Unit tests (Vue 3 官方推薦,比 Jest 快)
- **Vue Testing Library**: Component testing
- **Playwright**: E2E tests

### Test Structure

```typescript
// tests/unit/components/BroadcastForm.spec.ts
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import BroadcastForm from '@/components/broadcast/BroadcastForm.vue'

describe('BroadcastForm', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should disable send button when message is empty', () => {
    const wrapper = mount(BroadcastForm)
    const button = wrapper.find('[data-testid="send-button"]')
    expect(button.attributes('disabled')).toBeDefined()
  })

  it('should call sendBroadcast action when form is submitted', async () => {
    const wrapper = mount(BroadcastForm)
    const store = useBroadcastStore()
    const spy = vi.spyOn(store, 'sendBroadcast')

    await wrapper.find('textarea').setValue('Test message')
    await wrapper.find('form').trigger('submit')

    expect(spy).toHaveBeenCalledWith({
      message: 'Test message',
      groupIds: expect.any(Array)
    })
  })
})
```

## 7. Development Environment Setup

### Required Tools

```bash
# Node.js 18+ (LTS)
nvm install 18
nvm use 18

# Package Manager
npm install -g pnpm  # 推薦使用 pnpm (比 npm 快)

# VS Code Extensions
# - Vue - Official
# - TypeScript Vue Plugin (Volar)
# - Tailwind CSS IntelliSense
# - ESLint
# - Prettier
```

### Project Initialization Commands

```bash
# Create Vue 3 + TypeScript project
pnpm create vue@latest

# Select options:
# ✔ TypeScript: Yes
# ✔ JSX Support: No
# ✔ Vue Router: Yes
# ✔ Pinia: Yes
# ✔ Vitest: Yes
# ✔ ESLint: Yes
# ✔ Prettier: Yes

cd frontend
pnpm install

# Install additional dependencies
pnpm add axios
pnpm add -D msw
pnpm add -D @shadcn/vue
pnpm add -D openapi-typescript
```

## 8. Frontend-First Development Workflow

### Phase 1 Workflow (Weeks 1-2)

1. **Week 1: UI Components + Mock Data**
   - 建立專案結構
   - 安裝 shadcn/ui 元件
   - 定義 TypeScript interfaces (types/models.ts)
   - 建立 Mock data fixtures
   - 實作基礎 Layout + 路由

2. **Week 2: Feature Implementation**
   - 實作 Pinia stores (auth, broadcast, groups)
   - 建立 MSW handlers
   - 開發核心功能頁面 (Broadcast, History)
   - 撰寫元件單元測試

### Phase 2 Workflow (Weeks 3-4)

1. **Week 3: Backend Integration Preparation**
   - 確認 OpenAPI spec 與後端同步
   - 建立 API service layer (替換 mock)
   - 整合 JWT authentication
   - 處理錯誤情境與 loading states

2. **Week 4: Integration + E2E Testing**
   - 切換至真實 API
   - 整合測試
   - E2E 測試 (Playwright)
   - 效能優化

## 9. Key Technical Decisions Summary

| Decision Point | Choice | Rationale |
|----------------|--------|-----------|
| Mock Strategy | MSW (Mock Service Worker) | API-First,測試重用,零程式碼切換 |
| Component Library | shadcn/ui (Vue port) | Headless UI,完全客製化,TypeScript 友善 |
| State Management | Pinia (Setup Store) | Vue 3 官方推薦,Composition API 風格 |
| Testing Framework | Vitest + Testing Library | 速度快,與 Vite 整合佳 |
| API Contract | OpenAPI 3.0 | 自動產生 TypeScript types,與後端協議一致 |
| Build Tool | Vite | 快速 HMR,Vue 3 官方工具鏈 |
| Package Manager | pnpm | 節省空間,速度快,monorepo 友善 |

## 10. Risks and Mitigations

### Risk 1: Mock Data 與真實 API 不一致

**Mitigation**:
- 使用 OpenAPI spec 作為唯一真實來源 (Single Source of Truth)
- 定期與後端同步更新 spec
- Contract tests 驗證真實 API 符合 spec

### Risk 2: shadcn/ui Vue port 成熟度

**Mitigation**:
- 僅使用穩定元件 (Button, Input, Table 等)
- 複雜元件自行實作或使用 Headless UI
- 預留替代方案 (Element Plus)

### Risk 3: 前端先行可能遺漏後端限制

**Mitigation**:
- Phase 0 與後端討論技術限制 (Telegram API rate limits)
- OpenAPI spec 包含 validation rules
- 預留彈性調整空間

## Next Steps

執行完 Phase 0 研究後,進入 Phase 1:

1. **建立 data-model.md**: 定義前端 TypeScript interfaces
2. **建立 contracts/api.yaml**: 完整 OpenAPI specification
3. **建立 quickstart.md**: 前端開發環境設定指南
4. **更新 plan.md Constitution Check**: 驗證符合 6 項原則
