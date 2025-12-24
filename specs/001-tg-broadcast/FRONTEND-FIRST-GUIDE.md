# 前端優先開發指南：Telegram 群組廣播系統

**策略**：Frontend-First with Mock Service Worker (MSW)  
**建立日期**：2025-12-24  
**基於**：tasks.md 完整任務清單

---

## 🎯 開發策略概述

### Phase 1：前端開發（使用 Mock API）

**目標**：建立完整可用的前端介面，所有功能都能在瀏覽器中運作

**技術**：
- 使用 **Mock Service Worker (MSW)** 攔截所有 API 請求
- 模擬真實的 API 回應（基於 `contracts/api.yaml`）
- 完整的前端功能，包括 UI/UX、表單驗證、狀態管理
- 可以在沒有後端的情況下開發和測試

**優勢**：
✅ 前端團隊可獨立開發，不受後端進度影響  
✅ 快速驗證使用者體驗和介面設計  
✅ 可以展示給利害關係人，獲得早期回饋  
✅ API 契約提前定義，前後端介面清晰  

### Phase 2：後端開發（替換 Mock）

**目標**：開發真實後端 API，整合 Telegram Bot

**技術**：
- NestJS + Prisma + PostgreSQL
- Telegram Bot API (Telegraf)
- 符合 Phase 1 定義的 API 契約
- **前端零修改**（因為遵循相同的 OpenAPI spec）

---

## 📋 Phase 1 前端任務清單（T001-T128）

### ✅ 階段 1：設定（T001-T009）

**時間估計**：1-2 天

```bash
# 建立專案結構
- [ ] T001 建立專案根目錄結構（frontend/、backend/、specs/、.gitignore、README.md）
- [ ] T002 在 frontend/ 初始化前端專案，使用 Vite + Vue 3 + TypeScript
- [ ] T003 [P] 在 frontend/ 設定 ESLint（Vue 3 強烈建議規則）和 Prettier
- [ ] T004 [P] 安裝核心相依套件：pinia、vue-router、axios、vee-validate、zod
- [ ] T005 [P] 安裝 UI 相依套件：tailwindcss、shadcn-vue
- [ ] T006 [P] 安裝開發相依套件：vitest、@vue/test-utils、msw、playwright
- [ ] T007 在 frontend/tailwind.config.js 設定 Tailwind CSS 配置
- [ ] T008 在 frontend/src/components/ui/ 初始化 shadcn-vue 元件
- [ ] T009 在 frontend/src/services/api.ts 建立基礎 Axios 實例配置
```

**檢查點**：執行 `pnpm dev` 應該能看到 Vue 3 預設頁面

---

### ✅ 階段 2：基礎建設（T010-T022）⚠️ 關鍵

**時間估計**：2-3 天

```bash
# 路由與狀態管理
- [ ] T010 在 frontend/src/router/index.ts 設定 Vue Router 路由結構
- [ ] T011 在 frontend/src/router/guards.ts 建立認證路由守衛
- [ ] T012 [P] 在 frontend/src/stores/ 設定 Pinia stores 結構

# TypeScript 型別與 API 契約
- [ ] T013 [P] 根據 data-model.md 在 frontend/src/types/models.ts 建立 TypeScript 介面
- [ ] T014 [P] 使用 openapi-typescript 從 OpenAPI 規格在 frontend/src/types/api.d.ts 產生 API 型別

# Mock Service Worker（關鍵！）
- [ ] T015 在 frontend/src/services/mock/browser.ts 設定 MSW 瀏覽器配置
- [ ] T016 在 frontend/src/services/mock/data.ts 建立模擬資料固定裝置
- [ ] T017 在 frontend/src/services/mock/handlers.ts 實作所有 API 端點的 MSW 處理器

# 佈局與測試配置
- [ ] T018 [P] 在 frontend/src/components/layout/ 建立基礎佈局元件：MainLayout.vue、AppHeader.vue、Sidebar.vue
- [ ] T019 [P] 在 frontend/vitest.config.ts 設定 Vitest 配置
- [ ] T020 [P] 在 frontend/playwright.config.ts 設定 Playwright 配置
- [ ] T021 在 frontend/src/i18n/ 初始化 Vue I18n，使用正體中文語系
- [ ] T022 在 frontend/src/utils/ 建立全域錯誤處理和日誌記錄工具
```

**檢查點**：
- MSW 已啟動並攔截 API 請求
- 基本佈局顯示正確
- 路由導航運作

---

### 🎯 階段 3：US1 - 基本公告發送（T023-T039）【MVP 核心】

**時間估計**：3-4 天

#### 測試優先（TDD）

```bash
- [ ] T023 [P] [US1] 在 frontend/tests/unit/components/GroupSelector.spec.ts 為 GroupSelector 元件撰寫單元測試
- [ ] T024 [P] [US1] 在 frontend/tests/unit/components/BroadcastForm.spec.ts 為 BroadcastForm 元件撰寫單元測試
- [ ] T025 [P] [US1] 在 frontend/tests/integration/broadcast.service.spec.ts 為廣播服務撰寫整合測試
- [ ] T026 [US1] 在 frontend/tests/e2e/basic-broadcast.spec.ts 為基本廣播流程撰寫端對端測試
```

#### 實作

```bash
# Stores 和 Services
- [ ] T027 [P] [US1] 在 frontend/src/types/models.ts 建立 Group 介面和型別（若 T013 未完成）
- [ ] T028 [P] [US1] 在 frontend/src/stores/groups.ts 建立群組 Pinia store
- [ ] T029 [P] [US1] 在 frontend/src/stores/broadcast.ts 建立廣播 Pinia store
- [ ] T030 [P] [US1] 在 frontend/src/services/groups.service.ts 實作群組 API 服務
- [ ] T031 [P] [US1] 在 frontend/src/services/broadcast.service.ts 實作廣播 API 服務

# 元件
- [ ] T032 [US1] 在 frontend/src/components/broadcast/GroupSelector.vue 建立 GroupSelector 元件
- [ ] T033 [US1] 在 frontend/src/components/broadcast/MessageEditor.vue 建立 MessageEditor 元件（僅純文字）
- [ ] T034 [US1] 在 frontend/src/components/broadcast/SendingProgress.vue 建立 SendingProgress 元件
- [ ] T035 [US1] 在 frontend/src/components/broadcast/BroadcastForm.vue 建立整合選擇器和編輯器的 BroadcastForm 元件
- [ ] T036 [US1] 在 frontend/src/views/BroadcastView.vue 建立 BroadcastView 頁面

# 驗證與錯誤處理
- [ ] T037 [US1] 在 BroadcastForm 使用 Zod 新增「至少選擇一個群組」的驗證
- [ ] T038 [US1] 在 SendingProgress 新增失敗廣播的錯誤處理和重試按鈕
- [ ] T039 [US1] 在 broadcast.service.ts 新增廣播操作的日誌記錄
```

**檢查點**：
✅ 可以選擇群組  
✅ 可以輸入訊息  
✅ 可以發送（由 MSW 模擬）  
✅ 可以看到發送進度和結果  
✅ **這是第一個可展示的 MVP！**

---

### 🎨 階段 4：US2 - 富文本編輯（T040-T049）

**時間估計**：2-3 天

```bash
# 測試
- [ ] T040 [P] [US2] MarkdownEditor 單元測試
- [ ] T041 [P] [US2] MessagePreview 單元測試
- [ ] T042 [US2] 富文本廣播 E2E 測試

# 實作
- [ ] T043 [P] [US2] 安裝 markdown-it
- [ ] T044 [P] [US2] 建立 Markdown 解析器工具
- [ ] T045 [US2] 增強 MessageEditor 支援 Markdown 工具列
- [ ] T046 [US2] 建立 MessagePreview 元件
- [ ] T047 [US2] 新增 Markdown 驗證（4096 字元限制）
- [ ] T048 [US2] 更新 BroadcastForm 整合預覽面板
- [ ] T049 [US2] 新增 Markdown 語法錯誤檢測
```

---

### 📁 階段 5：US3 - 群組分類（T050-T061）

**時間估計**：2-3 天

```bash
# 測試
- [ ] T050-T052 分類管理相關測試

# 實作
- [ ] T053-T061 分類功能完整實作
  - Category store
  - CategoryManager 元件
  - GroupsView 頁面
  - 分類篩選與全選功能
```

---

### 💾 階段 6：US4 - 草稿管理（T062-T075）

**時間估計**：2-3 天

```bash
- [ ] T062-T064 草稿相關測試
- [ ] T065-T075 草稿功能實作
  - 自動儲存（每 30 秒）
  - 草稿列表
  - 載入與恢復
```

---

### 👥 階段 7：US5 - 多人協作（T076-T093）

**時間估計**：3-4 天

```bash
- [ ] T076-T079 認證與權限測試
- [ ] T080-T093 完整認證系統
  - 登入頁面
  - JWT token 管理
  - 使用者管理（管理員）
  - 權限控制
  - 操作日誌
```

---

### 🔧 階段 8：附加功能（T094-T113）

**時間估計**：2-3 天

```bash
# 附件上傳
- [ ] T094-T099 AttachmentUploader 實作

# 搜尋功能
- [ ] T100-T103 SearchBar 整合到各處

# Composables
- [ ] T104-T106 建立可重用的組合式函式

# UI 增強
- [ ] T107-T110 國際化、載入狀態、通知、404 頁面

# 邊界情況
- [ ] T111 重複發送檢測
- [ ] T112 並行草稿衝突檢測
- [ ] T113 虛擬滾動（100+ 群組）
```

---

### ✨ 階段 9：優化與品質（T114-T128）

**時間估計**：2-3 天

```bash
# 程式碼品質
- [ ] T114-T121 文件、重構、無障礙、安全審查

# 效能測試
- [ ] T122 50 群組發送效能測試（MSW 模擬）
- [ ] T123 10 位使用者負載測試

# 最終驗證
- [ ] T124-T128 README、環境變數、測試、展示影片
```

---

## 🚀 執行步驟

### 第 1 週：基礎與 MVP

```bash
# Day 1-2: 設定與基礎建設
執行 T001-T022

# Day 3-5: MVP（US1）
執行 T023-T039
✅ 第一個可展示的版本！
```

### 第 2 週：核心功能

```bash
# Day 6-8: 富文本與分類
執行 T040-T061

# Day 9-10: 草稿管理
執行 T062-T075
```

### 第 3 週：進階功能

```bash
# Day 11-14: 多人協作
執行 T076-T093

# Day 15: 附加功能
執行 T094-T113
```

### 第 4 週：優化與準備

```bash
# Day 16-18: 品質與測試
執行 T114-T128

# Day 19-20: 整合測試與展示
✅ Phase 1 完成，準備後端開發
```

---

## 📦 Phase 1 完成檢查清單

- [ ] 所有 UI 頁面都能正常顯示
- [ ] 所有使用者流程都能在 MSW 下完整執行
- [ ] 所有測試 100% 通過（T126）
- [ ] 可以展示給利害關係人
- [ ] API 契約已驗證（MSW handlers 符合 OpenAPI spec）
- [ ] 程式碼品質良好（ESLint 無警告）
- [ ] 文件完整（README、環境變數）

---

## 🔄 Phase 2：後端開發（未來）

**何時開始**：Phase 1 完成並驗證後

**任務**：
1. 執行 `/speckit.tasks --backend` 產生詳細後端任務
2. NestJS 專案設定
3. PostgreSQL + Prisma schema
4. Telegram Bot API 整合
5. 實作所有 API 端點（符合 `contracts/api.yaml`）
6. 前端切換到真實 API（移除 MSW，零修改！）

---

## 💡 關鍵提示

### MSW 的重要性

```typescript
// frontend/src/services/mock/handlers.ts
// 這些 handlers 必須符合 contracts/api.yaml

export const handlers = [
  // 群組清單
  rest.get('/api/groups', (req, res, ctx) => {
    return res(ctx.json(mockGroups))
  }),
  
  // 發送廣播
  rest.post('/api/broadcasts', (req, res, ctx) => {
    const { groupIds, message } = req.body
    // 模擬發送延遲和結果
    return res(ctx.json({ success: true, results: [...] }))
  })
]
```

### 前端零修改切換

```typescript
// Phase 1: 使用 MSW
// frontend/src/main.ts
if (import.meta.env.DEV) {
  const { worker } = await import('./services/mock/browser')
  worker.start()
}

// Phase 2: 切換真實 API
// 只需移除或註解掉 MSW，axios 會自動連到真實後端
// 不需要修改任何元件或服務程式碼！
```

---

## 🎯 成功標準

**Phase 1 成功 = 前端完全可用**

✅ 所有功能在瀏覽器中運作  
✅ 使用者可以完成所有操作流程  
✅ UI/UX 經過驗證並獲得回饋  
✅ API 契約清晰明確  
✅ 測試覆蓋率高  
✅ 可隨時展示進度  

**Phase 2 成功 = 整合完成**

✅ 真實後端 API 運作  
✅ Telegram Bot 功能正常  
✅ 前端無需修改即可切換  
✅ 端對端測試通過  
✅ 可部署到生產環境  

---

**立即開始**：執行 `T001` 建立專案結構！🚀
