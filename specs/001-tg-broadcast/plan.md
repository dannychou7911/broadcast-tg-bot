# Implementation Plan: Telegram Broadcast System

**Branch**: `001-tg-broadcast` | **Date**: 2025-12-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-tg-broadcast/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

客服團隊需要透過網頁介面,將訊息(含豐富格式與附件)廣播至多個已授權的 Telegram 群組,支援分類篩選、草稿管理與多人協作。系統採 Frontend-First 開發策略,優先使用 Mock 資料建構前端完整功能,再整合真實後端 API。

## Technical Context

**Development Strategy**: Frontend-First with Mock Data

- Phase 1: 建構前端完整 UI/UX,使用 Mock Service 模擬後端 API
- Phase 2: 開發真實後端 API 並整合,替換 Mock Service
- Phase 3: 端到端測試與部署

**Frontend Stack**:

- **Runtime**: Node.js 20+ (LTS)
- **Framework**: Vue 3 (Composition API)
- **Language**: TypeScript
- **UI Library**: shadcn/ui
- **State Management**: Pinia
- **Routing**: Vue Router
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Code Quality**: ESLint (Vue 3 主流強烈建議規範)
- **Code Formatting**: Prettier
- **Form Validation**: Zod + Vee-validate
- **Internationalization**: Vue I18n (預設正體中文，支援英文)

**Backend Stack** (Phase 2):

- **Runtime**: Node.js 20+ (LTS)
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Telegram Bot**: Telegraf + nestjs-telegraf (推薦) 或 Grammy
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger OpenAPI
- **Testing**: Jest
- **Deployment**: Docker
- **Code Quality**: ESLint (NestJS 推薦規則)
- **Code Formatting**: Prettier

**Supplementary Technologies** (決定於 Phase 2 開發時):

- **Message Queue**: NEEDS CLARIFICATION (建議: BullMQ + Redis,用於處理 Telegram API rate limits)
- **Logging**: NEEDS CLARIFICATION (建議: Winston/Pino,符合 Observability 要求)
- **Real-time Updates**: NEEDS CLARIFICATION (建議: Socket.IO 或 Polling,用於廣播進度通知)
- **File Storage**: NEEDS CLARIFICATION (建議: Local filesystem for MVP 或 MinIO/S3 for production)
- **Monitoring**: NEEDS CLARIFICATION (建議: Prometheus + Grafana,用於 7x24 運行監控)

**Project Type**: Web Application (frontend + backend 分離)
**Performance Goals**: 支援 50 位同時使用者,廣播至 100+ 群組時響應時間 <5 秒
**Constraints**: 訊息附件總大小 ≤45MB,符合 Telegram Bot API rate limits
**Scale/Scope**: MVP 支援 5 位客服人員,100 個 Telegram 群組,90 天資料保留

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Phase 1 Check Results (2025-12-23)

#### I. Specification First ✅

**Status**: PASS

- Feature spec 完整定義於 `specs/001-tg-broadcast/spec.md`
- 包含 5 個 user stories,18 個 functional requirements,8 個 success criteria
- Frontend-First 策略已在 spec 中明確說明
- 所有實作將遵循 spec 定義的功能範圍

#### II. Modular Design ✅

**Status**: PASS

- 前端採用 Vue 3 Composition API,按功能分組 (broadcast/, layout/, ui/)
- Pinia stores 按領域劃分 (auth, broadcast, groups, categories, drafts)
- Service layer 與 store 分離,便於 Phase 2 替換 mock
- 每個模組有明確單一職責:
  - `stores/broadcast.ts`: 廣播狀態管理
  - `services/api.ts`: HTTP 客戶端配置
  - `services/mock/`: Mock Service Worker handlers
  - `components/broadcast/`: 廣播功能元件

#### III. API First ✅

**Status**: PASS

- OpenAPI 3.0 spec 已定義於 `contracts/api.yaml`
- 包含完整 API endpoints,request/response schemas,validation rules
- 前端透過 openapi-typescript 自動產生型別,確保一致性
- MSW handlers 遵循 OpenAPI spec,Phase 2 切換真實 API 時前端零修改
- API 版本化策略:所有 endpoints 以 `/api` prefix,未來可增加 `/api/v2`

#### IV. Test First ✅

**Status**: PASS (with strategy)

- **Frontend (Phase 1)**:
  - 元件單元測試使用 Vitest + Vue Testing Library
  - 測試策略:先寫測試 (TDD),確保元件行為正確
  - Mock Service 本身可被測試 (MSW handlers 有獨立測試)
  - 範例: `BroadcastForm.spec.ts` 驗證表單驗證邏輯

- **Backend (Phase 2)**:
  - NestJS + Jest 單元測試與整合測試
  - Prisma schema 有 migration 測試
  - API endpoints 有 contract tests 驗證符合 OpenAPI spec

- **E2E Testing**:
  - Playwright 測試完整使用者流程
  - Phase 1 使用 Mock API,Phase 2 切換真實 API

#### V. Observability Required ✅

**Status**: PASS (deferred to Phase 2 for production)

- **Frontend Observability**:
  - Axios interceptors 記錄所有 API 呼叫與錯誤
  - Vue DevTools 整合,可觀察 Pinia store 狀態變化
  - Console logging 於開發模式啟用

- **Backend Observability** (Phase 2):
  - Winston/Pino logger 記錄所有重要操作 (符合 FR-015)
  - Prometheus metrics 監控 API 效能與 Telegram API 呼叫狀態
  - Grafana dashboards 視覺化 7x24 運行狀態
  - Error tracking (Sentry 或類似工具)

- **MVP Strategy**: Phase 1 使用基礎 logging,Phase 2 部署時強制啟用完整監控

#### VI. Security First ✅

**Status**: PASS

- **Authentication**:
  - JWT tokens 儲存於 memory (不使用 localStorage 避免 XSS)
  - Refresh token 使用 httpOnly cookies
  - 密碼驗證規則已定義 (8+ chars,英數混合,符合 FR-013)

- **Input Validation**:
  - Frontend: Vee-validate + Zod schema validation
  - Backend (Phase 2): NestJS class-validator + DTOs
  - OpenAPI spec 定義所有 validation constraints

- **Secrets Management**:
  - Telegram Bot Token 儲存於環境變數 (`.env`,不進版控)
  - Database credentials 使用 Prisma `.env` 配置
  - `.gitignore` 包含 `.env`, `.env.local`

- **Least Privilege**:
  - User roles 定義於 `data-model.md` (admin/user/readonly)
  - Category-based access control (使用者僅能訪問授權分類)
  - Frontend route guards 檢查權限,backend API guards 強制驗證

### Quality Gates Summary

✅ **PASS**: All 6 core principles satisfied

- Spec/Plan/Research/Contracts 一致
- Frontend-First 策略不違反任何原則
- Phase 2 整合時需 re-check Test First 與 Observability (確保後端實作符合標準)

**Gate Status**: 🟢 APPROVED to proceed with implementation

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

本專案採用 **Web Application (Frontend + Backend)** 結構,前後端分離開發。

```text
broadcast-tg-bot/
├── frontend/                    # Vue 3 前端應用 (Phase 1 優先開發)
│   ├── src/
│   │   ├── assets/             # 靜態資源 (CSS, images)
│   │   │   └── main.css        # Tailwind CSS entry
│   │   ├── components/
│   │   │   ├── ui/             # shadcn/ui base components
│   │   │   │   ├── button/
│   │   │   │   ├── input/
│   │   │   │   ├── table/
│   │   │   │   └── ...
│   │   │   ├── broadcast/      # 廣播功能元件
│   │   │   │   ├── BroadcastForm.vue
│   │   │   │   ├── GroupSelector.vue
│   │   │   │   ├── MessageEditor.vue
│   │   │   │   └── SendingProgress.vue
│   │   │   └── layout/         # Layout 元件
│   │   │       ├── AppHeader.vue
│   │   │       ├── Sidebar.vue
│   │   │       └── MainLayout.vue
│   │   ├── views/              # 頁面級元件
│   │   │   ├── LoginView.vue
│   │   │   ├── DashboardView.vue
│   │   │   ├── BroadcastView.vue
│   │   │   ├── HistoryView.vue
│   │   │   ├── GroupsView.vue
│   │   │   └── DraftsView.vue
│   │   ├── stores/             # Pinia stores
│   │   │   ├── auth.ts         # 驗證狀態
│   │   │   ├── broadcast.ts    # 廣播狀態
│   │   │   ├── groups.ts       # 群組管理
│   │   │   ├── categories.ts   # 分類管理
│   │   │   └── drafts.ts       # 草稿管理
│   │   ├── services/           # API service layer
│   │   │   ├── api.ts          # Axios instance 配置
│   │   │   ├── auth.service.ts
│   │   │   ├── broadcast.service.ts
│   │   │   ├── groups.service.ts
│   │   │   └── mock/           # MSW mock handlers (Phase 1)
│   │   │       ├── browser.ts
│   │   │       ├── handlers.ts
│   │   │       └── data.ts     # Mock data fixtures
│   │   ├── composables/        # Vue 3 Composables
│   │   │   ├── useBroadcast.ts
│   │   │   ├── useAuth.ts
│   │   │   └── useGroups.ts
│   │   ├── types/              # TypeScript types
│   │   │   ├── models.ts       # 從 data-model.md 複製
│   │   │   └── api.d.ts        # 自動產生 (openapi-typescript)
│   │   ├── utils/              # Utility 函式
│   │   │   ├── validation.ts
│   │   │   └── formatters.ts
│   │   ├── router/
│   │   │   └── index.ts        # Vue Router 配置
│   │   ├── App.vue
│   │   └── main.ts
│   ├── tests/
│   │   ├── unit/               # Vitest 單元測試
│   │   │   └── components/
│   │   ├── integration/        # 整合測試
│   │   └── e2e/                # Playwright E2E (Phase 1)
│   ├── public/
│   │   └── mockServiceWorker.js  # MSW service worker
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── .env.example
│
├── backend/                     # NestJS 後端應用 (Phase 2 開發)
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/           # 驗證模組
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── dto/
│   │   │   ├── users/          # 使用者管理
│   │   │   ├── groups/         # 群組管理
│   │   │   ├── categories/     # 分類管理
│   │   │   ├── broadcasts/     # 廣播功能
│   │   │   ├── drafts/         # 草稿管理
│   │   │   └── telegram/       # Telegram Bot API 整合
│   │   ├── common/
│   │   │   ├── guards/         # Auth guards
│   │   │   ├── interceptors/   # Logging interceptors
│   │   │   └── filters/        # Exception filters
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Prisma schema
│   │   │   └── migrations/
│   │   ├── config/             # Configuration
│   │   └── main.ts
│   ├── test/
│   │   ├── unit/               # Jest 單元測試
│   │   ├── integration/        # API integration tests
│   │   └── e2e/                # E2E tests
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   └── .env.example
│
├── specs/                       # Feature specifications
│   └── 001-tg-broadcast/
│       ├── spec.md
│       ├── plan.md             # This file
│       ├── research.md
│       ├── data-model.md
│       ├── quickstart.md
│       └── contracts/
│           └── api.yaml
│
├── .specify/                    # Spec Kit framework
├── docker-compose.yml           # Phase 2: PostgreSQL + Redis
├── .gitignore
└── README.md
```

**Structure Decision**: Web Application (前後端分離)

- **Phase 1 Focus**: `frontend/` 完整開發,使用 MSW mock API
- **Phase 2**: 開發 `backend/`,整合真實 Telegram Bot API 與 PostgreSQL
- **Shared Contracts**: `specs/001-tg-broadcast/contracts/api.yaml` 作為前後端協議
- **Testing Strategy**: 前端 Vitest + Playwright,後端 Jest,E2E 覆蓋完整流程

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
