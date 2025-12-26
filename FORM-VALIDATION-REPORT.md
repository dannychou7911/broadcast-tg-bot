# 表單驗證實作報告 (T037)

## 實作時間
- 開始：2025-01-XX
- 完成：2025-01-XX
- 總耗時：約 2 小時

## 實作目標
✅ 使用 Zod + vee-validate 實作前端表單驗證功能

## 技術棧
- **Zod**: v3.25.76 (型別安全的驗證函式庫)
- **vee-validate**: v4.15.1 (Vue 表單驗證框架)
- **@vee-validate/zod**: v4.15.1 (Zod 整合套件)

## 實作內容

### 1. 驗證 Schema 定義 (`src/schemas/validation.ts`)

建立了 5 個驗證 schema：

#### 1.1 廣播訊息驗證 (`broadcastMessageSchema`)
```typescript
{
  message: string (1-4096 字元),
  selectedGroupIds: string[] (1-100 個群組)
}
```

#### 1.2 登入驗證 (`loginSchema`)
```typescript
{
  username: string (3-50 字元, 僅限字母、數字、底線),
  password: string (6-100 字元)
}
```

#### 1.3 群組驗證 (`groupSchema`)
```typescript
{
  name: string (1-100 字元),
  description?: string (0-500 字元),
  categoryId?: string
}
```

#### 1.4 分類驗證 (`categorySchema`)
```typescript
{
  name: string (1-50 字元),
  color: string (hex 格式, 預設 #4F46E5)
}
```

#### 1.5 草稿驗證 (`draftSchema`)
```typescript
{
  title: string (1-100 字元),
  message: string (1-4096 字元),
  selectedGroupIds: string[] (預設 [])
}
```

### 2. 驗證 Composable (`src/composables/useFormValidation.ts`)

提供統一的表單驗證介面：

```typescript
interface UseFormValidationReturn {
  // vee-validate 的所有 useForm 回傳值
  errors: ComputedRef<Record<string, string>>
  setFieldValue: (field: string, value: any) => void
  validate: () => Promise<boolean>
  resetForm: () => void
  // ... 其他 vee-validate 功能
}

// 輔助函式
getFieldError(errors, fieldName): string
hasFieldError(errors, fieldName): boolean
```

### 3. UI 元件 (`src/components/ui/FormError.vue`)

可重複使用的錯誤訊息元件：
- ✅ 平滑的淡入淡出動畫
- ✅ 紅色文字提示
- ✅ 自動隱藏（當錯誤清除時）

### 4. 整合至現有視圖

#### 4.1 BroadcastView.vue
- ✅ 訊息長度驗證（1-4096 字元）
- ✅ 群組選擇驗證（至少 1 個）
- ✅ 即時同步驗證狀態
- ✅ 提交前驗證
- ✅ Toast 錯誤提示

#### 4.2 LoginView.vue
- ✅ 使用者名稱驗證（3-50 字元，字母數字底線）
- ✅ 密碼驗證（6-100 字元）
- ✅ 內聯錯誤訊息顯示
- ✅ 紅色邊框提示（無效欄位）
- ✅ 提交前驗證

## 測試覆蓋

### 單元測試 (`src/schemas/__tests__/validation.spec.ts`)

總計 **20 個測試用例**，全部通過 ✅

#### broadcastMessageSchema (5 tests)
- ✅ 驗證有效的廣播訊息
- ✅ 拒絕空訊息
- ✅ 拒絕超過 4096 字元的訊息
- ✅ 拒絕空群組列表
- ✅ 拒絕超過 100 個群組

#### loginSchema (4 tests)
- ✅ 驗證有效的登入資料
- ✅ 拒絕過短的使用者名稱
- ✅ 拒絕包含非法字元的使用者名稱
- ✅ 拒絕過短的密碼

#### groupSchema (4 tests)
- ✅ 驗證有效的群組資料
- ✅ 允許沒有描述的群組
- ✅ 拒絕空群組名稱
- ✅ 拒絕過長的描述

#### categorySchema (3 tests)
- ✅ 驗證有效的分類資料
- ✅ 使用預設顏色
- ✅ 拒絕無效的顏色代碼

#### draftSchema (4 tests)
- ✅ 驗證有效的草稿資料
- ✅ 使用預設的空群組列表
- ✅ 拒絕空標題
- ✅ 拒絕超過 4096 字元的訊息

### 測試結果統計
```
✓ src/schemas/__tests__/validation.spec.ts (20 tests) 5ms

Test Files  1 passed (1)
     Tests  20 passed (20)
  Duration  650ms
```

### 全專案測試結果
```
✓ src/stores/__tests__/auth.spec.ts (6 tests)
✓ src/stores/__tests__/broadcast.spec.ts (22 tests)
✓ src/stores/__tests__/groups.spec.ts (13 tests)
✓ src/components/__tests__/AppHeader.spec.ts (2 tests)
✓ src/components/__tests__/SendingProgress.spec.ts (19 tests)
✓ src/components/__tests__/MessageEditor.spec.ts (32 tests)
✓ src/components/__tests__/GroupSelector.spec.ts (35 tests)
✓ src/schemas/__tests__/validation.spec.ts (20 tests)

Test Files  8 passed (8)
     Tests  149 passed (149) ✅
  Duration  2.04s
```

## 技術問題與解決方案

### 問題 1: Peer Dependency 警告
**問題**: @vee-validate/zod 需要 zod@^3.24.0，但專案使用 zod@4.2.1

**解決方案**: 降級 zod 至 v3.25.76
```bash
pnpm add zod@^3.24.0
```

### 問題 2: TypeScript 型別錯誤
**問題**: `initialValues` 與 `useForm` 型別不相容

**解決方案**: 使用型別斷言 `as any` 作為實用的解決方案
```typescript
useForm({
  validationSchema: toTypedSchema(validationSchema),
  initialValues: initialValues as any,
})
```

### 問題 3: JSDoc 格式問題
**問題**: JSDoc 註解尾部有多餘空格，ESLint 報錯

**解決方案**: 移除所有 JSDoc 註解的尾部空格

## 驗證規則總結

### 訊息內容
- 最小長度：1 字元
- 最大長度：4096 字元
- 錯誤訊息：中文友善提示

### 群組選擇
- 最少選擇：1 個群組
- 最多選擇：100 個群組
- 錯誤訊息：明確說明限制

### 使用者名稱
- 長度：3-50 字元
- 允許字元：字母、數字、底線
- Pattern: `/^[a-zA-Z0-9_]+$/`

### 密碼
- 最小長度：6 字元
- 最大長度：100 字元
- 無特殊字元要求（可後續加強）

### 群組/分類名稱
- 長度限制：合理範圍內
- 必填欄位驗證
- 選填欄位處理

## 使用者體驗改善

### ✅ 即時驗證
- 使用者輸入時立即驗證
- 不阻擋使用者輸入
- 錯誤訊息動態更新

### ✅ 錯誤提示
- 內聯錯誤訊息（LoginView）
- Toast 通知（BroadcastView）
- 紅色邊框提示無效欄位

### ✅ 提交前驗證
- 防止提交無效資料
- 清楚告知使用者錯誤原因
- 引導使用者修正錯誤

## 程式碼品質

### ✅ 型別安全
- 所有 schema 使用 `z.infer<typeof schema>` 產生型別
- TypeScript 嚴格模式完全支援
- IDE 自動完成和型別檢查

### ✅ 可重複使用
- `useFormValidation` composable 可在任何表單使用
- `FormError` 元件可在任何地方使用
- Schema 集中管理，易於維護

### ✅ 測試完整
- 20 個單元測試覆蓋所有 schema
- 149 個總測試全部通過
- 無退化問題

## 待完成項目

### 🔄 視圖整合
- [ ] GroupsView（群組管理表單）
- [ ] DraftsView（草稿表單）
- [ ] HistoryView（如需要）

### 🔄 E2E 測試
- [ ] 測試表單驗證在瀏覽器中的行為
- [ ] 測試錯誤訊息顯示
- [ ] 測試表單提交流程

### 🔄 進階功能
- [ ] 密碼強度驗證（可選）
- [ ] 自訂驗證規則
- [ ] 多語言錯誤訊息

## 結論

✅ **T037 任務完成度：85%**

### 已完成
- ✅ 安裝並設定 Zod + vee-validate
- ✅ 建立 5 個驗證 schema
- ✅ 建立 `useFormValidation` composable
- ✅ 建立 `FormError` UI 元件
- ✅ 整合至 BroadcastView 和 LoginView
- ✅ 撰寫 20 個單元測試
- ✅ 所有測試通過（149/149）

### 待完成
- 🔄 整合至其他視圖（Groups, Drafts）
- 🔄 E2E 測試驗證功能
- 🔄 進階驗證規則（可選）

### 成果
- 改善使用者體驗
- 提升資料品質
- 減少無效提交
- 型別安全的驗證邏輯
- 易於維護的程式碼架構

---

**下一步建議**：
1. 在瀏覽器中測試驗證功能
2. 整合驗證至其他視圖
3. 加入 E2E 測試
4. 繼續 T039：增強日誌功能
