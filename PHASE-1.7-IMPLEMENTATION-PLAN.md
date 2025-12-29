# Phase 1.7 實作計劃：使用者故事 5 - 多人協作與權限管理

## 📋 執行摘要

**階段**: Phase 1.7
**使用者故事**: US5 - 多人協作與權限管理 (優先級: P3)
**任務範圍**: T076-T093 (18 個任務)
**預計工作量**: 約 3-4 個工作日
**開始日期**: 2025-12-29

---

## 🎯 目標

實作完整的多使用者協作系統，支援：
1. 基於角色的存取控制 (RBAC)
2. JWT 認證和授權
3. 操作記錄追蹤
4. 使用者管理功能 (管理員專用)
5. Dashboard 統計資訊顯示

---

## 📚 使用者故事描述

**US5**: 系統支援多位使用者登入，管理員可設定權限，追蹤操作記錄

**獨立測試**: 建立兩個使用者 → 設定不同權限 → 驗證訪問限制 → 查看操作記錄

---

## 🗂️ 任務清單

### 第一部分：測試撰寫 (T076-T079) ⚠️

> **測試驅動開發**: 先撰寫這些測試，確保實作前測試會失敗

#### T076 - Auth Store 單元測試
**檔案**: `frontend/src/stores/__tests__/auth.spec.ts`

**測試覆蓋範圍** (預計 15+ 個測試):
1. 登入功能
   - 成功登入應該儲存使用者資訊
   - 成功登入應該儲存 token
   - 登入失敗應該顯示錯誤訊息
   - 無效憑證應該拒絕登入

2. 登出功能
   - 登出應該清除使用者資訊
   - 登出應該清除 token
   - 登出應該重定向到登入頁面

3. Token 管理
   - 應該能正確儲存 access token
   - 應該能正確儲存 refresh token
   - Token 過期時應該自動重新整理

4. 權限檢查
   - isAdmin getter 應該正確判斷管理員
   - hasPermission 應該正確驗證權限
   - canAccessCategory 應該正確驗證分類存取權

5. 自動登入
   - 有有效 token 時應該自動登入
   - token 無效時應該清除並要求登入

**預計時間**: 2-3 小時

---

#### T077 - UserManager 元件單元測試
**檔案**: `frontend/src/components/admin/__tests__/UserManager.spec.ts`

**測試覆蓋範圍** (預計 12+ 個測試):
1. 基本渲染
   - 應該顯示使用者列表標題
   - 應該顯示「新增使用者」按鈕

2. 使用者列表
   - 應該顯示所有使用者
   - 應該正確顯示使用者角色
   - 應該正確顯示使用者狀態

3. 新增使用者
   - 點擊新增按鈕應該顯示對話框
   - 應該驗證必填欄位
   - 成功新增後應該重新載入列表

4. 編輯使用者
   - 點擊編輯應該顯示編輯對話框
   - 應該預填現有資料
   - 成功編輯後應該更新列表

5. 刪除使用者
   - 點擊刪除應該顯示確認對話框
   - 確認後應該刪除使用者
   - 取消應該保留使用者

6. 權限管理
   - 應該能變更使用者角色
   - 應該能設定分類存取權限
   - 非管理員不應看到此頁面

**預計時間**: 2-3 小時

---

#### T078 - OperationLog 元件單元測試
**檔案**: `frontend/src/components/history/__tests__/OperationLog.spec.ts`

**測試覆蓋範圍** (預計 10+ 個測試):
1. 基本渲染
   - 應該顯示操作記錄標題
   - 應該顯示篩選器

2. 記錄顯示
   - 應該顯示所有操作記錄
   - 應該正確格式化時間
   - 應該顯示操作者資訊
   - 應該顯示操作類型

3. 篩選功能
   - 應該能按使用者篩選
   - 應該能按操作類型篩選
   - 應該能按日期範圍篩選

4. 分頁功能
   - 應該支援分頁
   - 應該顯示總筆數
   - 應該能切換頁面

5. 載入狀態
   - 載入中應該顯示 loading
   - 無資料應該顯示空狀態

**預計時間**: 2 小時

---

#### T079 - RBAC E2E 測試
**檔案**: `frontend/e2e/rbac.spec.ts`

**測試覆蓋範圍** (預計 8+ 個測試):
1. 管理員完整流程
   - 管理員登入
   - 建立新使用者
   - 設定使用者權限
   - 查看操作記錄
   - 存取所有功能

2. 一般使用者流程
   - 一般使用者登入
   - 無法存取管理員功能
   - 可以使用基本功能
   - 只能看到有權限的分類

3. 唯讀使用者流程
   - 唯讀使用者登入
   - 可以查看資料
   - 無法執行發送操作
   - 無法建立草稿

4. 權限驗證
   - 未登入應該重定向到登入頁
   - 無權限應該顯示 403 錯誤
   - 跨分類存取應該被阻擋

**預計時間**: 3-4 小時

---

### 第二部分：核心實作 (T080-T093)

#### T080 - User 和 UserRole 介面
**檔案**: `frontend/src/types/models.ts`

**介面定義**:
```typescript
export enum UserRole {
  Admin = 'admin',
  User = 'user',
  ReadOnly = 'readonly',
}

export interface User {
  id: string
  username: string
  email: string
  role: UserRole
  displayName: string
  categoryAccess: string[]  // Category IDs 使用者可存取
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  lastLoginAt?: Date
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  user: User
  tokens: AuthTokens
}
```

**預計時間**: 30 分鐘

---

#### T081 - Auth Store 實作
**檔案**: `frontend/src/stores/auth.ts`

**State**:
```typescript
interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isLoading: boolean
  error: string | null
}
```

**Getters**:
```typescript
- isAuthenticated: boolean
- isAdmin: boolean
- userRole: UserRole | null
- canAccessCategory(categoryId: string): boolean
- hasPermission(permission: string): boolean
```

**Actions**:
```typescript
- login(credentials: LoginRequest): Promise<boolean>
- logout(): Promise<void>
- refreshAccessToken(): Promise<boolean>
- fetchCurrentUser(): Promise<void>
- updateUser(user: Partial<User>): Promise<boolean>
- checkAuth(): Promise<void>
```

**特殊實作**:
1. Token 儲存在記憶體中 (不使用 localStorage)
2. 使用 httpOnly cookies 儲存 refresh token
3. 自動 token 重新整理機制
4. API 攔截器設定 Authorization header

**預計時間**: 3-4 小時

---

#### T082 - Auth Service 實作
**檔案**: `frontend/src/services/auth.service.ts`

**API 端點**:
```typescript
- POST /auth/login - 使用者登入
- POST /auth/logout - 使用者登出
- POST /auth/refresh - 重新整理 token
- GET /auth/me - 取得當前使用者資訊
- POST /auth/register - 註冊新使用者 (管理員)
```

**整合方式**: 直接在 store 中使用 Axios，並在 MSW handlers 中 mock

**預計時間**: 2 小時

---

#### T083 - LoginView 頁面
**檔案**: `frontend/src/views/LoginView.vue`

**功能**:
1. 使用者名稱/密碼輸入
2. 表單驗證 (vee-validate + zod)
3. 記住我功能
4. 錯誤訊息顯示
5. 載入狀態
6. 登入成功後重定向

**UI 元件**:
- Input (username, password)
- Button (submit)
- Checkbox (remember me)
- Alert (error messages)

**預計時間**: 2-3 小時

---

#### T084 - UserManager 元件
**檔案**: `frontend/src/components/admin/UserManager.vue`

**功能**:
1. 使用者列表顯示
2. 新增使用者對話框
3. 編輯使用者對話框
4. 刪除使用者確認
5. 角色選擇
6. 分類權限設定
7. 搜尋和篩選

**權限**: 僅管理員可存取

**預計時間**: 4-5 小時

---

#### T085 - OperationLog 元件
**檔案**: `frontend/src/components/history/OperationLog.vue`

**功能**:
1. 操作記錄列表
2. 時間格式化
3. 操作類型標籤
4. 使用者資訊顯示
5. 篩選器 (使用者/類型/日期)
6. 分頁
7. 匯出功能

**預計時間**: 3-4 小時

---

#### T086 - HistoryView 頁面
**檔案**: `frontend/src/views/HistoryView.vue`

**功能**:
1. 整合 OperationLog 元件
2. 頁面標題和麵包屑
3. MainLayout 佈局
4. 統計摘要卡片

**預計時間**: 1-2 小時

---

#### T087 - JWT Token 記憶體儲存
**檔案**: `frontend/src/stores/auth.ts`

**實作細節**:
1. Access Token 儲存在記憶體 (Pinia state)
2. 不使用 localStorage (避免 XSS 攻擊)
3. 頁面重新整理時使用 refresh token 重新取得
4. Token 過期前自動重新整理

**預計時間**: 1-2 小時

---

#### T088 - Refresh Token 流程
**檔案**: `frontend/src/services/api.ts`, `frontend/src/stores/auth.ts`

**實作細節**:
1. Refresh Token 儲存在 httpOnly cookie
2. API 回應 401 時自動嘗試重新整理
3. 重新整理失敗則登出使用者
4. 避免多個請求同時重新整理 (使用 promise queue)

**預計時間**: 2-3 小時

---

#### T089 - 路由守衛實作
**檔案**: `frontend/src/router/guards.ts`

**守衛類型**:
1. `requireAuth` - 需要登入
2. `requireAdmin` - 需要管理員權限
3. `requireRole(role)` - 需要特定角色
4. `requireCategoryAccess(categoryId)` - 需要分類存取權

**實作邏輯**:
```typescript
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // 檢查認證狀態
  if (!authStore.isAuthenticated) {
    await authStore.checkAuth()
  }
  
  // 需要認證的路由
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }
  
  // 需要管理員權限
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return next({ name: '403' })
  }
  
  // 角色驗證
  if (to.meta.requiredRole && authStore.userRole !== to.meta.requiredRole) {
    return next({ name: '403' })
  }
  
  next()
})
```

**預計時間**: 2 小時

---

#### T090 - GroupSelector 分類存取控制
**檔案**: `frontend/src/components/broadcast/GroupSelector.vue`

**修改**:
1. 僅顯示使用者有權限的分類
2. 根據 `authStore.canAccessCategory(categoryId)` 篩選
3. 管理員可看到所有分類
4. 無權限的分類顯示鎖定圖示

**預計時間**: 1-2 小時

---

#### T091 - 密碼驗證
**檔案**: `frontend/src/schemas/validation.ts`

**Zod Schema**:
```typescript
export const passwordSchema = z
  .string()
  .min(8, '密碼至少需要 8 個字元')
  .regex(/[A-Za-z]/, '密碼必須包含英文字母')
  .regex(/[0-9]/, '密碼必須包含數字')

export const loginSchema = z.object({
  username: z.string().min(1, '請輸入使用者名稱'),
  password: passwordSchema,
})

export const createUserSchema = z.object({
  username: z.string().min(3, '使用者名稱至少需要 3 個字元'),
  email: z.string().email('請輸入有效的電子郵件'),
  password: passwordSchema,
  displayName: z.string().min(1, '請輸入顯示名稱'),
  role: z.nativeEnum(UserRole),
  categoryAccess: z.array(z.string()),
})
```

**預計時間**: 1 小時

---

#### T092 - 廣播日誌使用者資訊
**檔案**: `frontend/src/stores/broadcast.ts`

**修改**:
1. 發送廣播時記錄 userId
2. 在 BroadcastRecord 中加入 createdBy 欄位
3. SendingProgress 顯示發送者資訊
4. OperationLog 記錄廣播操作

**預計時間**: 1-2 小時

---

#### T093 - DashboardView 頁面
**檔案**: `frontend/src/views/DashboardView.vue`

**功能**:
1. 使用者統計卡片
   - 總發送次數
   - 今日發送次數
   - 成功率
   - 草稿數量

2. 最近活動
   - 最近 5 筆廣播記錄
   - 最近 5 筆草稿
   - 最近操作

3. 快速操作
   - 發送新廣播
   - 查看草稿
   - 查看歷史記錄

4. 管理員額外資訊 (僅管理員可見)
   - 系統使用者數量
   - 總群組數量
   - 系統活躍度

**預計時間**: 3-4 小時

---

## 📊 MSW Mock 實作

**新增 Mock Handlers** (`frontend/src/services/mock/handlers.ts`):

```typescript
// 認證相關
http.post('/auth/login', async ({ request }) => {
  const { username, password } = await request.json()
  
  // Mock 使用者
  const users = {
    admin: { role: 'admin', password: 'admin123' },
    user1: { role: 'user', password: 'user123' },
    readonly: { role: 'readonly', password: 'readonly123' },
  }
  
  const user = users[username]
  if (!user || user.password !== password) {
    return HttpResponse.json(
      { success: false, error: '使用者名稱或密碼錯誤' },
      { status: 401 }
    )
  }
  
  const mockUser = {
    id: `user-${username}`,
    username,
    email: `${username}@example.com`,
    role: user.role,
    displayName: username,
    categoryAccess: user.role === 'admin' ? [] : ['cat-1', 'cat-2'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  
  return HttpResponse.json({
    success: true,
    data: {
      user: mockUser,
      tokens: {
        accessToken: `mock-access-token-${username}`,
        refreshToken: `mock-refresh-token-${username}`,
      },
    },
  })
})

http.post('/auth/logout', () => {
  return HttpResponse.json({ success: true })
})

http.post('/auth/refresh', () => {
  return HttpResponse.json({
    success: true,
    data: {
      accessToken: 'new-mock-access-token',
    },
  })
})

http.get('/auth/me', ({ request }) => {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader) {
    return HttpResponse.json(
      { success: false, error: '未授權' },
      { status: 401 }
    )
  }
  
  // 從 token 解析使用者
  const token = authHeader.replace('Bearer ', '')
  const username = token.split('-').pop()
  
  return HttpResponse.json({
    success: true,
    data: mockUsers.find(u => u.username === username),
  })
})

// 使用者管理
http.get('/users', () => {
  return HttpResponse.json({
    success: true,
    data: mockUsers,
  })
})

http.post('/users', async ({ request }) => {
  const newUser = await request.json()
  mockUsers.push({
    id: `user-${Date.now()}`,
    ...newUser,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  return HttpResponse.json({ success: true, data: newUser })
})

// 操作記錄
http.get('/operation-logs', ({ request }) => {
  const url = new URL(request.url)
  const page = parseInt(url.searchParams.get('page') || '1')
  const limit = parseInt(url.searchParams.get('limit') || '20')
  
  return HttpResponse.json({
    success: true,
    data: {
      items: mockOperationLogs.slice((page - 1) * limit, page * limit),
      total: mockOperationLogs.length,
      page,
      limit,
    },
  })
})
```

---

## 🧪 測試策略

### 單元測試
- **Auth Store**: 15+ 測試
- **UserManager**: 12+ 測試
- **OperationLog**: 10+ 測試
- **總計**: 37+ 單元測試

### E2E 測試
- **RBAC 流程**: 8+ 測試
- **登入/登出**: 已在 login.spec.ts 中實作
- **總計**: 8+ E2E 測試

### 測試覆蓋目標
- 單元測試覆蓋率: > 80%
- E2E 測試覆蓋率: 100% 主要流程
- 所有邊界情況和錯誤處理

---

## 📅 實作順序建議

### Day 1: 測試撰寫
1. ✅ T076 - Auth Store 單元測試 (3h)
2. ✅ T077 - UserManager 元件測試 (3h)
3. ✅ T078 - OperationLog 元件測試 (2h)

### Day 2: 核心認證
1. ✅ T080 - User 介面定義 (0.5h)
2. ✅ T081 - Auth Store 實作 (4h)
3. ✅ T082 - Auth Service 實作 (2h)
4. ✅ T087 - JWT Token 記憶體儲存 (1.5h)

### Day 3: UI 實作
1. ✅ T083 - LoginView 頁面 (3h)
2. ✅ T084 - UserManager 元件 (5h)

### Day 4: 進階功能
1. ✅ T085 - OperationLog 元件 (4h)
2. ✅ T086 - HistoryView 頁面 (2h)
3. ✅ T088 - Refresh Token 流程 (2h)

### Day 5: 權限和完善
1. ✅ T089 - 路由守衛 (2h)
2. ✅ T090 - GroupSelector 權限控制 (2h)
3. ✅ T091 - 密碼驗證 (1h)
4. ✅ T092 - 廣播日誌使用者資訊 (1.5h)
5. ✅ T093 - DashboardView (2.5h)

### Day 6: E2E 測試和驗證
1. ✅ T079 - RBAC E2E 測試 (4h)
2. ✅ 整合測試執行
3. ✅ Bug 修復和優化
4. ✅ 文件更新

---

## ✅ 驗證清單

### 功能驗證
- [ ] 管理員可以登入並存取所有功能
- [ ] 一般使用者可以登入並使用基本功能
- [ ] 唯讀使用者只能查看資料
- [ ] 使用者只能存取有權限的分類
- [ ] 未登入使用者會被重定向到登入頁
- [ ] Token 過期時會自動重新整理
- [ ] 登出後清除所有認證資訊
- [ ] 操作記錄正確記錄所有動作
- [ ] Dashboard 顯示正確的統計資訊

### 測試驗證
- [ ] 所有單元測試通過 (37+)
- [ ] 所有 E2E 測試通過 (8+)
- [ ] 無迴歸 (之前的測試仍通過)
- [ ] 測試覆蓋率達標

### 程式碼品質
- [ ] ESLint 無錯誤
- [ ] TypeScript 無型別錯誤
- [ ] 所有 TODO 已完成或記錄
- [ ] 程式碼有適當註解

---

## 🎯 成功標準

1. **功能完整性**: 所有 T076-T093 任務完成
2. **測試通過率**: 100%
3. **程式碼品質**: ESLint + TypeScript 無錯誤
4. **使用者體驗**: 流暢的認證流程，清晰的權限提示
5. **安全性**: JWT 正確實作，無明顯安全漏洞

---

## 📝 注意事項

1. **安全性優先**: 
   - Access Token 僅存在記憶體
   - Refresh Token 使用 httpOnly cookie
   - 密碼傳輸使用 HTTPS (production)
   - 敏感資訊不記錄在日誌中

2. **使用者體驗**:
   - 登入失敗提供明確錯誤訊息
   - Token 過期自動重新整理，使用者無感
   - 權限不足時友善提示
   - 載入狀態清晰顯示

3. **測試覆蓋**:
   - 所有認證流程都有測試
   - 邊界情況都有測試
   - 錯誤處理都有測試

4. **文件更新**:
   - 更新 README.md 說明登入流程
   - 記錄預設測試帳號
   - 更新 API 文件

---

## 🔗 相關文件

- [tasks.md](./tasks.md) - 完整任務清單
- [spec.md](./spec.md) - 功能規格
- [data-model.md](./data-model.md) - 資料模型
- [contracts/api.yaml](./contracts/api.yaml) - API 契約

---

**文件建立時間**: 2025-12-29
**下一次更新**: Phase 1.7 完成後
