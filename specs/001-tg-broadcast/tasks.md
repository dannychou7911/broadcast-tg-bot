# 任務清單：Telegram 群組廣播系統

**輸入來源**：`/specs/001-tg-broadcast/` 的設計文件
**前置需求**：plan.md（必要）、spec.md（使用者故事必要）、research.md、data-model.md、contracts/

**測試**：包含測試 - 前端單元測試（Vitest）、元件測試（Vue Testing Library）、端對端測試（Playwright）

**組織方式**：任務按使用者故事分組，以便獨立實作和測試每個故事。

**最後更新**：2025-12-29（Phase 1.1-1.7 完成，T001-T093 已標記）

## 格式：`[ID] [P?] [Story] 說明`

- **[P]**：可平行執行（不同檔案，無相依性）
- **[Story]**：此任務所屬的使用者故事（例如：US1、US2、US3）
- 說明中包含完整檔案路徑

## 路徑慣例

- **網頁應用**：`frontend/src/`、`backend/src/`（後端在 Phase 2）
- Phase 1 專注於 `frontend/`，使用 Mock Service Worker (MSW)
- Phase 2 開發 `backend/`，使用 NestJS + Prisma

---

## 階段 1：設定（共用基礎架構）✅

**目的**：專案初始化與基本結構

- [x] T001 建立專案根目錄結構（frontend/、backend/、specs/、.gitignore、README.md）
- [x] T002 在 frontend/ 初始化前端專案，使用 Vite + Vue 3 + TypeScript
- [x] T003 [P] 在 frontend/ 設定 ESLint（Vue 3 強烈建議規則）和 Prettier
- [x] T004 [P] 安裝核心相依套件：pinia、vue-router、axios、vee-validate、zod
- [x] T005 [P] 安裝 UI 相依套件：tailwindcss、shadcn-vue
- [x] T006 [P] 安裝開發相依套件：vitest、@vue/test-utils、msw、playwright
- [x] T007 在 frontend/tailwind.config.js 設定 Tailwind CSS 配置
- [x] T008 在 frontend/src/components/ui/ 初始化 shadcn-vue 元件
- [x] T009 在 frontend/src/services/api.ts 建立基礎 Axios 實例配置

---

## 階段 2：基礎建設（阻斷性前置需求）✅

**目的**：核心基礎架構，必須在任何使用者故事實作前完成

**⚠️ 關鍵**：在此階段完成前，任何使用者故事都無法開始

- [x] T010 在 frontend/src/router/index.ts 設定 Vue Router 路由結構
- [x] T011 在 frontend/src/router/guards.ts 建立認證路由守衛
- [x] T012 [P] 在 frontend/src/stores/ 設定 Pinia stores 結構
- [x] T013 [P] 根據 data-model.md 在 frontend/src/types/models.ts 建立 TypeScript 介面
- [x] T014 [P] 使用 openapi-typescript 從 OpenAPI 規格在 frontend/src/types/api.d.ts 產生 API 型別
- [x] T015 在 frontend/src/services/mock/browser.ts 設定 MSW 瀏覽器配置
- [x] T016 在 frontend/src/services/mock/data.ts 建立模擬資料固定裝置
- [x] T017 在 frontend/src/services/mock/handlers.ts 實作所有 API 端點的 MSW 處理器
- [x] T018 [P] 在 frontend/src/components/layout/ 建立基礎佈局元件：MainLayout.vue、AppHeader.vue、Sidebar.vue
- [x] T019 [P] 在 frontend/vitest.config.ts 設定 Vitest 配置
- [x] T020 [P] 在 frontend/playwright.config.ts 設定 Playwright 配置
- [x] T021 在 frontend/src/i18n/ 初始化 Vue I18n，使用正體中文語系
- [x] T022 在 frontend/src/utils/ 建立全域錯誤處理和日誌記錄工具

**檢查點**：基礎架構就緒 - 使用者故事實作現在可以平行開始

---

## 階段 3：使用者故事 1 - 基本公告發送（優先級：P1）🎯 MVP

**目標**：客服人員可選擇多個群組並發送純文字訊息，看到發送結果

**獨立測試**：登入 → 選擇 2 個群組 → 輸入文字 → 發送 → 確認兩群組都收到

### 使用者故事 1 的測試 ✅

> **注意：先撰寫這些測試，確保實作前測試會失敗**

- [x] T023 [P] [US1] 在 frontend/tests/unit/components/GroupSelector.spec.ts 為 GroupSelector 元件撰寫單元測試
- [x] T024 [P] [US1] 在 frontend/tests/unit/components/BroadcastForm.spec.ts 為 BroadcastForm 元件撰寫單元測試（實作為 MessageEditor.spec.ts）
- [x] T025 [P] [US1] 在 frontend/tests/integration/broadcast.service.spec.ts 為廣播服務撰寫整合測試（整合在 broadcast.spec.ts store 測試中）
- [x] T026 [US1] 在 frontend/tests/e2e/basic-broadcast.spec.ts 為基本廣播流程撰寫端對端測試（實作為 broadcast.spec.ts）

### 使用者故事 1 的實作 ✅

- [x] T027 [P] [US1] 在 frontend/src/types/models.ts 建立 Group 介面和型別（若 T013 未完成）
- [x] T028 [P] [US1] 在 frontend/src/stores/groups.ts 建立群組 Pinia store
- [x] T029 [P] [US1] 在 frontend/src/stores/broadcast.ts 建立廣播 Pinia store
- [x] T030 [P] [US1] 在 frontend/src/services/groups.service.ts 實作群組 API 服務（整合在 MSW handlers）
- [x] T031 [P] [US1] 在 frontend/src/services/broadcast.service.ts 實作廣播 API 服務（整合在 MSW handlers）
- [x] T032 [US1] 在 frontend/src/components/broadcast/GroupSelector.vue 建立 GroupSelector 元件
- [x] T033 [US1] 在 frontend/src/components/broadcast/MessageEditor.vue 建立 MessageEditor 元件（僅純文字）
- [x] T034 [US1] 在 frontend/src/components/broadcast/SendingProgress.vue 建立 SendingProgress 元件
- [x] T035 [US1] 在 frontend/src/components/broadcast/BroadcastForm.vue 建立整合選擇器和編輯器的 BroadcastForm 元件（整合在 BroadcastView）
- [x] T036 [US1] 在 frontend/src/views/BroadcastView.vue 建立 BroadcastView 頁面
- [x] T037 [US1] 在 BroadcastForm 使用 Zod 新增「至少選擇一個群組」的驗證
- [x] T038 [US1] 在 SendingProgress 新增失敗廣播的錯誤處理和重試按鈕
- [x] T039 [US1] 在 broadcast.service.ts 新增廣播操作的日誌記錄

**檢查點**：此時使用者故事 1 應該完全可運作且可獨立測試

---

## 階段 4：使用者故事 2 - 富文本訊息編輯（優先級：P2）

**目標**：客服人員可使用 Markdown 格式撰寫訊息並預覽效果

**獨立測試**：撰寫包含粗體和連結的訊息 → 預覽 → 發送 → 在 Telegram 確認格式正確

### 使用者故事 2 的測試 ✅

- [x] T040 [P] [US2] 在 frontend/tests/unit/components/MarkdownEditor.spec.ts 為 MarkdownEditor 元件撰寫單元測試（整合在 MessageEditor.spec.ts）
- [x] T041 [P] [US2] 在 frontend/tests/unit/components/MessagePreview.spec.ts 為 MessagePreview 元件撰寫單元測試
- [x] T042 [US2] 在 frontend/tests/e2e/rich-text-broadcast.spec.ts 為富文本廣播撰寫端對端測試（整合在 broadcast.spec.ts）

### 使用者故事 2 的實作 ✅

- [x] T043 [P] [US2] 安裝 markdown-it 及其 TypeScript 型別
- [x] T044 [P] [US2] 在 frontend/src/utils/markdown.ts 建立 Markdown 解析器工具
- [x] T045 [US2] 在 frontend/src/components/broadcast/MessageEditor.vue 增強 MessageEditor 元件以支援 Markdown 工具列
- [x] T046 [US2] 在 frontend/src/components/broadcast/MessagePreview.vue 建立 MessagePreview 元件
- [x] T047 [US2] 在 frontend/src/utils/validation.ts 新增 Markdown 驗證（4096 字元限制）
- [x] T048 [US2] 更新 BroadcastForm 以整合預覽面板（整合在 BroadcastView）
- [x] T049 [US2] 新增 Markdown 語法錯誤偵測和警告顯示

**檢查點**：此時使用者故事 1 和 2 應該都能獨立運作

---

## 階段 5：使用者故事 3 - 群組分類管理（優先級：P2）

**目標**：客服人員可建立分類並按分類快速篩選和批次選擇群組

**獨立測試**：建立分類 → 分配群組 → 按分類全選 → 發送測試訊息

### 使用者故事 3 的測試 ✅

- [x] T050 [P] [US3] 在 frontend/tests/unit/components/CategoryManager.spec.ts 為 CategoryManager 元件撰寫單元測試
- [x] T051 [P] [US3] 在 frontend/tests/unit/components/CategoryFilter.spec.ts 為 CategoryFilter 元件撰寫單元測試
- [x] T052 [US3] 在 frontend/tests/e2e/category-broadcast.spec.ts 為基於分類的廣播撰寫端對端測試

### 使用者故事 3 的實作 ✅

- [x] T053 [P] [US3] 在 frontend/src/types/models.ts 建立 Category 介面（若 T013 未完成）
- [x] T054 [US3] 在 frontend/src/stores/categories.ts 建立分類 Pinia store（整合在 groups.ts）
- [x] T055 [US3] 在 frontend/src/services/categories.service.ts 實作分類 API 服務（整合在 MSW handlers）
- [x] T056 [P] [US3] 在 frontend/src/components/categories/CategoryManager.vue 建立 CategoryManager 元件
- [x] T057 [P] [US3] 在 frontend/src/components/categories/CategoryFilter.vue 建立 CategoryFilter 元件
- [x] T058 [US3] 在 frontend/src/views/GroupsView.vue 建立分類管理的 GroupsView 頁面
- [x] T059 [US3] 增強 GroupSelector 以支援分類篩選
- [x] T060 [US3] 在 GroupSelector 新增「選擇分類內所有群組」按鈕
- [x] T061 [US3] 更新模擬資料以包含分類指派

**檢查點**：此時使用者故事 1、2 和 3 應該都能獨立運作

---

## 階段 6：使用者故事 4 - 草稿儲存與復原（優先級：P3）

**目標**：客服人員可儲存草稿並在登出後恢復

**獨立測試**：撰寫訊息 → 儲存草稿 → 登出 → 重新登入 → 恢復草稿

### 使用者故事 4 的測試 ✅

- [x] T062 [P] [US4] 在 frontend/tests/unit/components/DraftsList.spec.ts 為 DraftsList 元件撰寫單元測試
- [x] T063 [P] [US4] 在 frontend/tests/unit/composables/useAutoSave.spec.ts 為自動儲存功能撰寫單元測試
- [x] T064 [US4] 在 frontend/tests/e2e/draft-management.spec.ts 為草稿儲存和復原撰寫端對端測試

### 使用者故事 4 的實作 ✅

- [x] T065 [P] [US4] 在 frontend/src/types/models.ts 建立 Draft 介面（若 T013 未完成）
- [x] T066 [US4] 在 frontend/src/stores/drafts.ts 建立草稿 Pinia store
- [x] T067 [US4] 在 frontend/src/services/drafts.service.ts 實作草稿 API 服務（整合在 store 中使用 Axios）
- [x] T068 [P] [US4] 在 frontend/src/composables/useAutoSave.ts 建立 useAutoSave 組合式函式
- [x] T069 [P] [US4] 在 frontend/src/components/drafts/DraftsList.vue 建立 DraftsList 元件
- [x] T070 [P] [US4] 在 frontend/src/components/drafts/DraftItem.vue 建立 DraftItem 元件
- [x] T071 [US4] 在 frontend/src/views/DraftsView.vue 建立 DraftsView 頁面
- [x] T072 [US4] 使用 useAutoSave 將自動儲存（30 秒間隔）整合到 BroadcastForm
- [x] T073 [US4] 在 BroadcastForm 新增「載入草稿」按鈕（實作在 BroadcastView）
- [~] T074 [US4] 若存在未儲存的草稿，在登入時實作草稿復原提示（部分完成：草稿持久化已實作，自動提示功能未實作）
- [x] T075 [US4] 在成功廣播後將草稿標記為「已發送」（保留以便重新編輯）

**檢查點**：此時使用者故事 1-4 應該都能獨立運作

---

## 階段 7：使用者故事 5 - 多人協作與權限管理（優先級：P3）✅

**目標**：系統支援多位使用者登入，管理員可設定權限，追蹤操作記錄

**獨立測試**：建立兩個使用者 → 設定不同權限 → 驗證訪問限制 → 查看操作記錄

### 使用者故事 5 的測試 ✅

- [x] T076 [P] [US5] 在 frontend/tests/unit/stores/auth.spec.ts 為 auth store 撰寫單元測試
- [x] T077 [P] [US5] 在 frontend/tests/unit/components/UserManager.spec.ts 為 UserManager 元件撰寫單元測試
- [x] T078 [P] [US5] 在 frontend/tests/unit/components/OperationLog.spec.ts 為 OperationLog 元件撰寫單元測試
- [x] T079 [US5] 在 frontend/tests/e2e/rbac.spec.ts 為基於角色的存取控制撰寫端對端測試

### 使用者故事 5 的實作 ✅

- [x] T080 [P] [US5] 在 frontend/src/types/models.ts 建立 User 和 UserRole 介面（若 T013 未完成）
- [x] T081 [US5] 在 frontend/src/stores/auth.ts 建立認證 Pinia store
- [x] T082 [US5] 在 frontend/src/services/auth.service.ts 實作認證 API 服務（整合在 MSW handlers）
- [x] T083 [P] [US5] 在 frontend/src/views/LoginView.vue 建立 LoginView 頁面
- [x] T084 [P] [US5] 在 frontend/src/components/admin/UserManager.vue 建立 UserManager 元件（僅管理員）
- [x] T085 [P] [US5] 在 frontend/src/components/history/OperationLog.vue 建立 OperationLog 元件
- [x] T086 [US5] 在 frontend/src/views/HistoryView.vue 建立 HistoryView 頁面
- [x] T087 [US5] 實作 JWT token 儲存在記憶體中（不使用 localStorage）
- [x] T088 [US5] 使用 httpOnly cookies 實作重新整理 token 流程（實作在 auth store 中）
- [x] T089 [US5] 在路由器新增基於角色的路由守衛（admin/user/readonly）
- [x] T090 [US5] 在 GroupSelector 新增基於分類的存取控制（實作在路由守衛中）
- [x] T091 [US5] 使用 Zod 建立密碼驗證（8+ 字元，英數混合）
- [x] T092 [US5] 在廣播日誌新增使用者資訊（實作在 MSW handlers 中）
- [x] T093 [US5] 在 frontend/src/views/DashboardView.vue 建立顯示使用者統計的 DashboardView 頁面

**檢查點**：所有使用者故事現在都應該能獨立運作

---

## 階段 8：附加功能與跨領域關注點

**目的**：FR-017（附件）和 FR-016（搜尋），以及優化

- [ ] T094 [P] [FR-017] 安裝檔案上傳函式庫（例如：vue-upload-component）
- [ ] T095 [FR-017] 在 frontend/src/components/broadcast/AttachmentUploader.vue 建立 AttachmentUploader 元件
- [ ] T096 [FR-017] 新增附件驗證（總大小 ≤45MB，支援的類型）
- [ ] T097 [FR-017] 將 AttachmentUploader 整合到 BroadcastForm
- [ ] T098 [FR-017] 更新 Message 介面以包含附件陣列
- [ ] T099 [FR-017] 在 frontend/tests/unit/utils/validation.spec.ts 為附件驗證建立單元測試
- [ ] T100 [P] [FR-016] 在 frontend/src/components/common/SearchBar.vue 建立 SearchBar 元件
- [ ] T101 [FR-016] 在 GroupSelector 新增搜尋功能（依名稱/分類篩選）
- [ ] T102 [FR-016] 在 DraftsList 新增搜尋功能
- [ ] T103 [FR-016] 在 OperationLog 新增搜尋功能
- [ ] T104 [P] 在 frontend/src/composables/useBroadcast.ts 建立 useBroadcast 組合式函式
- [ ] T105 [P] 在 frontend/src/composables/useGroups.ts 建立 useGroups 組合式函式
- [ ] T106 [P] 在 frontend/src/composables/useAuth.ts 建立 useAuth 組合式函式
- [ ] T107 [P] 為所有 UI 文字新增國際化翻譯（正體中文 + 英文）
- [ ] T108 [P] 為所有非同步操作新增載入狀態
- [ ] T109 [P] 新增提示通知以提供使用者回饋
- [ ] T110 [P] 在 frontend/src/views/NotFoundView.vue 建立 404 NotFound 頁面

### 邊界情況處理

- [ ] T111 [US1] 實作重複發送檢測（5 分鐘內相同內容顯示確認對話框）
- [ ] T112 [US4] 實作並行草稿編輯衝突檢測（後儲存者收到覆蓋警告）
- [ ] T113 [US3] 實作群組清單虛擬滾動（支援 100+ 群組無卡頓）

---

## 階段 9：優化與品質

**目的**：程式碼品質、文件和最終驗證

### 程式碼品質

- [ ] T114 [P] 為所有公開 API 和元件新增 JSDoc 註解
- [ ] T115 [P] 使用 Storybook 建立元件文件（選用）
- [ ] T116 根據 ESLint 警告進行程式碼清理和重構
- [ ] T117 效能優化：延遲載入路由和大型元件
- [ ] T118 [P] 為所有互動元素新增無障礙（a11y）屬性
- [ ] T119 [P] 測試所有頁面的鍵盤導航
- [ ] T120 [P] 新增全面的錯誤邊界
- [ ] T121 安全審查：確保主控台日誌中無敏感資料

### 效能測試

- [ ] T122 效能測試：模擬 50 群組同時發送，驗證 95% 在 10 秒內完成（符合 SC-002）
- [ ] T123 負載測試：模擬 10 位使用者同時操作，驗證回應時間 < 2 秒（符合 SC-007）

### 文件與驗證

- [ ] T124 [P] 更新 README.md，包含設定指示和架構概覽
- [ ] T125 [P] 在 frontend/.env.example 建立必要的環境變數
- [ ] T126 執行所有測試並確保 100% 通過率
- [ ] T127 執行 quickstart.md 驗證步驟
- [ ] T128 建立展示所有使用者故事的展示影片

---

## 相依性與執行順序

### 階段相依性

- **設定（階段 1）**：無相依性 - 可立即開始
- **基礎建設（階段 2）**：相依於設定完成 - 阻斷所有使用者故事
- **使用者故事（階段 3-7）**：全部相依於基礎建設階段完成
  - 使用者故事之後可以平行進行（若有足夠人力）
  - 或依優先級順序執行（P1 → P2 → P3）
- **附加功能（階段 8）**：可與使用者故事平行執行，但附件功能應等待 US1 完成
- **優化（階段 9）**：相依於所有期望的使用者故事完成

### 使用者故事相依性

- **使用者故事 1（P1）**：可在基礎建設（階段 2）後開始 - 不相依於其他故事
- **使用者故事 2（P2）**：可在基礎建設（階段 2）後開始 - 增強 US1 但可獨立測試
- **使用者故事 3（P2）**：可在基礎建設（階段 2）後開始 - 與 US1 整合但可獨立測試
- **使用者故事 4（P3）**：相依於 US1 完成 - 使用廣播表單
- **使用者故事 5（P3）**：可在基礎建設（階段 2）後開始 - 認證層影響所有故事

### 每個使用者故事內部

- 測試必須先撰寫並在實作前失敗
- 介面/型別在 stores 之前
- Stores 在服務之前
- 服務在元件之前
- 元件在視圖之前
- 核心實作在整合之前
- 故事完成後才移至下一個優先級

### 平行機會

- 所有標記 [P] 的設定任務可以平行執行
- 所有標記 [P] 的基礎建設任務可以平行執行（在階段 2 內）
- 一旦基礎建設階段完成：
  - US1、US2、US3 可以平行開始（若團隊容量允許）
  - US5（認證）應提早開始，因為它影響所有故事
- 使用者故事的所有標記 [P] 的測試可以平行執行
- 故事內標記 [P] 的元件可以平行執行
- 不同的使用者故事可由不同團隊成員平行處理

---

## 平行範例：使用者故事 1

```bash
# 同時啟動使用者故事 1 的所有測試：
任務 T023：「在 frontend/tests/unit/components/GroupSelector.spec.ts 為 GroupSelector 元件撰寫單元測試」
任務 T024：「在 frontend/tests/unit/components/BroadcastForm.spec.ts 為 BroadcastForm 元件撰寫單元測試」
任務 T025：「在 frontend/tests/integration/broadcast.service.spec.ts 為廣播服務撰寫整合測試」

# 同時啟動使用者故事 1 的所有 stores/服務：
任務 T028：「在 frontend/src/stores/groups.ts 建立群組 Pinia store」
任務 T029：「在 frontend/src/stores/broadcast.ts 建立廣播 Pinia store」
任務 T030：「在 frontend/src/services/groups.service.ts 實作群組 API 服務」
任務 T031：「在 frontend/src/services/broadcast.service.ts 實作廣播 API 服務」

# 同時啟動使用者故事 1 的所有元件（在 stores/服務之後）：
任務 T032：「在 frontend/src/components/broadcast/GroupSelector.vue 建立 GroupSelector 元件」
任務 T033：「在 frontend/src/components/broadcast/MessageEditor.vue 建立 MessageEditor 元件（僅純文字）」
任務 T034：「在 frontend/src/components/broadcast/SendingProgress.vue 建立 SendingProgress 元件」
```

---

## 實作策略

### MVP 優先（專注於 P1）

1. 完成階段 1：設定
2. 完成階段 2：基礎建設（關鍵 - 阻斷所有故事）
3. 完成階段 3：使用者故事 1（基本公告發送）
4. **停止並驗證**：獨立測試使用者故事 1
5. 若準備就緒則部署/展示（基本廣播運作中！）

### 增量交付

1. 完成設定 + 基礎建設 → 基礎就緒
2. 新增使用者故事 1 → 獨立測試 → 部署/展示（MVP！）
3. 新增使用者故事 2（富文本）→ 獨立測試 → 部署/展示
4. 新增使用者故事 3（分類管理）→ 獨立測試 → 部署/展示
5. 新增使用者故事 4（草稿）→ 獨立測試 → 部署/展示
6. 新增使用者故事 5（多人協作）→ 獨立測試 → 部署/展示
7. 每個故事都在不破壞先前故事的情況下增加價值

### 平行團隊策略

若有多位開發者：

1. 團隊一起完成設定 + 基礎建設
2. 一旦基礎建設完成：
   - 開發者 A：使用者故事 1（P1）- 關鍵路徑
   - 開發者 B：使用者故事 5（認證層）- 協作的基礎
   - 開發者 C：使用者故事 2（富文本）- 增強功能
3. 故事獨立完成並整合

---

## 註解

- [P] 任務 = 不同檔案，無相依性 - 可以平行執行
- [Story] 標籤將任務對應到特定使用者故事以便追蹤
- 每個使用者故事都應該能獨立完成和測試
- **前端優先策略**：階段 1 使用 MSW 處理所有 API 呼叫，階段 2 將替換為真實後端
- 所有 TypeScript 介面都定義在 `frontend/src/types/models.ts`，基於 `data-model.md`
- API 契約遵循 `specs/001-tg-broadcast/contracts/api.yaml`
- 在實作前驗證測試失敗（測試驅動開發）
- 在每個任務或邏輯群組後提交
- 在任何檢查點停止以獨立驗證故事
- 避免：模糊的任務、相同檔案衝突、破壞獨立性的跨故事相依性
- **總任務數**：128 個（T001-T128），較原始規劃新增 5 個任務處理邊界情況和效能測試

---

## 階段 2 後端任務（佔位符）

**注意**：後端實作在階段 1 前端完成並通過 MSW 驗證後開始

後端任務將包括：

1. NestJS 專案設定，使用 TypeScript + Prisma
2. PostgreSQL 資料庫架構遷移
3. Telegram Bot API 整合（Telegraf）
4. JWT 認證實作
5. 所有符合 `contracts/api.yaml` 的 API 端點
6. 用於速率限制的訊息佇列（BullMQ + Redis）
7. 日誌記錄和監控（Winston/Pino + Prometheus）
8. 後端單元測試和整合測試（Jest）
9. Docker Compose 設定
10. 使用真實後端的端對端測試

**這些後端任務將在前端階段 1 完成後執行 `/speckit.tasks --backend` 時詳細說明。**
