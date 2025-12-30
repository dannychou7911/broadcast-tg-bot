# Telegram 群組廣播系統 - 前端

> 基於 Vue 3 + TypeScript + Vite 的現代化 Web 應用程式

## 📋 專案介紹

這是一個 Telegram 群組廣播系統的前端應用程式，支援以下核心功能：

- **廣播發送**：支援 Markdown/HTML/純文字格式，可選擇多個群組批次發送
- **群組管理**：分類管理群組，支援搜尋和篩選
- **草稿管理**：自動儲存草稿，支援載入和編輯
- **發送歷史**：查看歷史記錄，包含發送狀態和結果
- **權限控制**：支援管理員、一般使用者、唯讀三種角色

## 🛠️ 技術棧

- **框架**：Vue 3.5+ (Composition API)
- **語言**：TypeScript 5.6+
- **構建工具**：Vite 6.0+
- **狀態管理**：Pinia 2.2+
- **路由**：Vue Router 4.4+
- **UI 框架**：Tailwind CSS + shadcn-vue
- **表單驗證**：Vee-Validate + Zod
- **HTTP 客戶端**：Axios
- **國際化**：Vue I18n
- **測試**：Vitest + Playwright
- **Mock API**：MSW (Mock Service Worker)

## 🚀 快速開始

### 前置需求

- Node.js >= 20.0.0
- pnpm >= 9.0.0

### 安裝依賴

```bash
pnpm install
```

### 開發環境

```bash
# 啟動開發伺服器（預設 http://localhost:5173）
pnpm dev

# 開發模式下會自動啟用 MSW，無需後端 API
```

### 測試

```bash
# 執行單元測試
pnpm test

# 執行單元測試（watch 模式）
pnpm test:watch

# 執行 E2E 測試
pnpm test:e2e

# 執行 E2E 測試（UI 模式）
pnpm test:e2e:ui

# 測試覆蓋率
pnpm test:coverage
```

### 程式碼品質

```bash
# ESLint 檢查
pnpm lint

# ESLint 自動修復
pnpm lint --fix

# TypeScript 型別檢查
pnpm type-check
```

### 生產建構

```bash
# 建構生產版本
pnpm build

# 預覽生產建構
pnpm preview
```

## 📁 專案結構

```
frontend/
├── e2e/                      # Playwright E2E 測試
├── public/                   # 靜態資源
├── src/
│   ├── assets/              # 圖片、字型等資源
│   ├── components/          # Vue 元件
│   │   ├── admin/          # 管理功能元件
│   │   ├── broadcast/      # 廣播相關元件
│   │   ├── categories/     # 分類管理元件
│   │   ├── drafts/         # 草稿管理元件
│   │   ├── history/        # 歷史記錄元件
│   │   ├── layout/         # 佈局元件
│   │   └── ui/             # shadcn-vue UI 元件
│   ├── composables/         # Vue Composables
│   ├── i18n/               # 國際化設定
│   │   └── locales/        # 語言檔案 (zh-TW, en)
│   ├── lib/                # 工具函式
│   ├── router/             # Vue Router 設定
│   ├── schemas/            # Zod 驗證 schema
│   ├── services/           # API 服務
│   │   └── mock/           # MSW Mock 處理器
│   ├── stores/             # Pinia Stores
│   ├── types/              # TypeScript 型別定義
│   ├── utils/              # 通用工具函式
│   ├── views/              # 頁面元件
│   ├── App.vue             # 根元件
│   └── main.ts             # 應用程式入口
├── .env.example            # 環境變數範例
├── components.json         # shadcn-vue 設定
├── package.json            # 專案依賴
├── playwright.config.ts    # Playwright 設定
├── tailwind.config.js      # Tailwind CSS 設定
├── tsconfig.json           # TypeScript 設定
├── vite.config.ts          # Vite 設定
└── vitest.config.ts        # Vitest 設定
```

## 🎯 核心功能

### 1. 廣播發送 (US1 + US2)

- 支援 Markdown、HTML、純文字三種格式
- Markdown 工具列（粗體、斜體、程式碼等）
- 即時預覽
- 字元計數（最多 4096 字元）
- 多群組選擇
- 發送進度追蹤
- 失敗重試

### 2. 群組分類 (US3)

- 建立、編輯、刪除分類
- 將群組分配到分類
- 按分類篩選群組
- 一鍵選擇分類內所有群組

### 3. 草稿管理 (US4)

- 手動儲存草稿
- 每 30 秒自動儲存
- 草稿列表查看
- 載入並編輯草稿
- 關閉瀏覽器後恢復未儲存草稿
- 發送後標記為「已發送」

### 4. 多人協作 (US5)

- 登入/登出
- 三種使用者角色：管理員、一般使用者、唯讀
- 基於角色的權限控制
- 操作記錄查看
- 使用者管理（管理員限定）

## 🔧 環境變數

複製 `.env.example` 為 `.env` 並設定以下變數：

```bash
# API 基礎 URL
VITE_API_BASE_URL=http://localhost:3000

# 是否啟用 MSW（開發環境）
VITE_ENABLE_MSW=true

# 預設語言
VITE_DEFAULT_LOCALE=zh-TW

# 是否啟用 debug 日誌
VITE_ENABLE_DEBUG_LOG=true
```

## 🧪 測試策略

### 單元測試

- **覆蓋率**: 目標 80%+
- **工具**: Vitest + @vue/test-utils
- **目前**: 284 passed, 4 skipped (288 total)

### E2E 測試

- **工具**: Playwright
- **瀏覽器**: Chromium
- **目前**: 33 passed

### 測試範例

```bash
# 執行所有測試
pnpm test run

# 執行特定測試檔案
pnpm test run broadcast

# Watch 模式
pnpm test

# E2E 測試
pnpm test:e2e
```

## 📐 開發規範

### 程式碼風格

- ESLint + Prettier
- Vue 3 官方風格指南
- TypeScript strict mode

### Commit 規範

- feat: 新功能
- fix: 修復
- docs: 文件
- style: 格式
- refactor: 重構
- test: 測試
- chore: 雜項

### 分支策略

- `main`: 穩定版本
- `develop`: 開發版本
- `feature/*`: 功能分支
- `fix/*`: 修復分支

## 🏗️ 架構設計

### Frontend-First 開發策略

採用 **Frontend-First** 方式開發，使用 MSW (Mock Service Worker) 模擬後端 API：

1. **前端先行**：不依賴後端即可獨立開發
2. **MSW 模擬**：攔截 HTTP 請求並回傳模擬資料
3. **契約定義**：基於 OpenAPI 規格 (specs/001-tg-broadcast/contracts/api.yaml)
4. **無縫切換**：生產環境停用 MSW，連接真實 API

### 狀態管理

使用 Pinia 管理全域狀態：

- **authStore**: 認證狀態、使用者資訊
- **broadcastStore**: 廣播訊息、發送狀態
- **groupsStore**: 群組列表、分類管理
- **draftsStore**: 草稿列表、自動儲存

### 路由守衛

- **認證守衛**: 未登入重定向到登入頁
- **權限守衛**: 根據使用者角色控制頁面訪問

## 🌐 國際化

支援多語言切換（正體中文 / English）：

```typescript
// 在元件中使用
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
console.log(t('common.save')) // 輸出: 儲存
```

翻譯檔案位於 `src/i18n/locales/`。

## 🤝 貢獻指南

1. Fork 專案
2. 建立功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交變更 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 開啟 Pull Request

## 📝 授權

MIT License

## 👥 維護團隊

- 開發團隊

---

**專案狀態**：Phase 1 前端開發 (100/128 任務完成, 78%)
