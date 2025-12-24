# Telegram 群組廣播系統

> 專業級的 Telegram 群組訊息批次發送工具

## 📋 專案概述

本專案提供一個網頁介面，讓使用者能夠輕鬆管理多個 Telegram 群組，並批次發送訊息到選定的群組。支援富文本編輯、分類管理、草稿儲存以及多人協作等功能。

## ✨ 主要功能

- **📢 批次廣播**：一次發送訊息到多個 Telegram 群組
- **📝 富文本編輯**：支援 Markdown 格式，包含粗體、斜體、連結等
- **📁 分類管理**：使用分類組織群組，快速選擇目標群組
- **💾 草稿管理**：自動儲存草稿，支援載入和編輯
- **👥 多人協作**：角色權限管理（唯讀、一般、管理員）
- **📎 附件支援**：發送圖片、影片、文件等附件
- **📊 操作記錄**：完整的廣播歷史和操作日誌

## 🏗️ 技術架構

### Frontend（Phase 1）
- **框架**：Vue 3 (Composition API) + TypeScript
- **建構工具**：Vite
- **狀態管理**：Pinia
- **路由**：Vue Router
- **UI 框架**：shadcn-vue + Tailwind CSS
- **表單驗證**：vee-validate + Zod
- **測試**：Vitest + Playwright
- **Mock API**：Mock Service Worker (MSW)

### Backend（Phase 2）
- **框架**：NestJS + TypeScript
- **資料庫**：PostgreSQL + Prisma ORM
- **Telegram 整合**：Telegraf
- **認證**：JWT + Refresh Tokens

## 📁 專案結構

```
broadcast-tg-bot/
├── frontend/          # 前端應用程式（Vue 3）
├── backend/           # 後端 API（NestJS，Phase 2）
├── specs/             # 專案規格文件
│   └── 001-tg-broadcast/
│       ├── spec.md             # 功能規格
│       ├── plan.md             # 實作計畫
│       ├── tasks.md            # 任務清單
│       ├── data-model.md       # 資料模型
│       ├── FRONTEND-FIRST-GUIDE.md  # 開發指南
│       ├── checklists/
│       │   ├── requirements.md      # 需求驗證
│       │   └── development.md       # 開發檢查清單
│       └── contracts/
│           └── api.yaml        # OpenAPI 規格
├── .gitignore
└── README.md
```

## 🚀 快速開始

### 前置需求

- Node.js 20+
- pnpm 8+
- Git

### 安裝步驟

```bash
# 1. Clone 專案
git clone <repository-url>
cd broadcast-tg-bot

# 2. 安裝前端相依套件
cd frontend
pnpm install

# 3. 啟動開發伺服器
pnpm dev
```

開啟瀏覽器訪問 `http://localhost:5173`

### 開發模式

前端開發使用 **Mock Service Worker (MSW)** 模擬 API 回應，無需啟動後端即可開發和測試所有功能。

## 📖 文件

- [功能規格](./specs/001-tg-broadcast/spec.md) - 詳細的功能需求和使用者故事
- [實作計畫](./specs/001-tg-broadcast/plan.md) - 技術選型和架構決策
- [任務清單](./specs/001-tg-broadcast/tasks.md) - 完整的開發任務（128 個）
- [開發指南](./specs/001-tg-broadcast/FRONTEND-FIRST-GUIDE.md) - Frontend-First 開發策略
- [開發檢查清單](./specs/001-tg-broadcast/checklists/development.md) - 進度追蹤
- [API 契約](./specs/001-tg-broadcast/contracts/api.yaml) - OpenAPI 規格

## 🧪 測試

```bash
# 單元測試
pnpm test

# E2E 測試
pnpm test:e2e

# 測試覆蓋率
pnpm test:coverage
```

## 🔨 建構

```bash
# 建構生產版本
pnpm build

# 預覽建構結果
pnpm preview
```

## 📝 開發流程

1. **Phase 1（當前）**：前端開發（使用 MSW）
   - 完整的 UI/UX 實作
   - 所有功能在瀏覽器中可用
   - 不依賴後端

2. **Phase 2（未來）**：後端開發
   - 實作真實 API
   - 整合 Telegram Bot
   - 前端切換到真實 API（零修改）

詳見 [FRONTEND-FIRST-GUIDE.md](./specs/001-tg-broadcast/FRONTEND-FIRST-GUIDE.md)

## 🎯 當前進度

查看 [development.md](./specs/001-tg-broadcast/checklists/development.md) 追蹤開發進度。

**目前狀態**：Phase 1.1 - 專案設定中

## 👥 團隊協作

- 使用 development.md 檢查清單追蹤任務
- Code Review 前確保通過所有測試和 lint 檢查
- 遵循 TypeScript 嚴格模式
- 使用有意義的 commit message

## 📄 授權

[待定]

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

---

**最後更新**：2025-12-24  
**版本**：0.1.0（Phase 1 開發中）
