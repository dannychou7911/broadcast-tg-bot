# Playwright 測試問題修正報告

## 問題描述

在執行 Playwright E2E 測試時，發現一個測試失敗：

**失敗測試**: `應該在訊息超過 4096 字元時禁用發送`

**錯誤訊息**:
```
Error: expect(locator).toBeDisabled() failed
Expected: disabled
Received: enabled
```

## 根本原因

在 `broadcast.ts` store 中的 `canSend` computed 屬性只檢查：
- ✅ 訊息是否為空
- ✅ 是否選擇了群組
- ✅ 是否正在發送中

但**沒有檢查**：
- ❌ 訊息長度是否超過 4096 字元
- ❌ 群組數量是否超過 100 個

## 修正內容

### 修改檔案
`frontend/src/stores/broadcast.ts`

### 修改前
```typescript
const canSend = computed(() => {
  return message.value.trim() !== '' && selectedGroupIds.value.length > 0 && !isSending.value
})
```

### 修改後
```typescript
const canSend = computed(() => {
  const hasMessage = message.value.trim() !== ''
  const hasGroups = selectedGroupIds.value.length > 0
  const validMessageLength = message.value.length <= 4096
  const validGroupCount = selectedGroupIds.value.length <= 100
  return hasMessage && hasGroups && validMessageLength && validGroupCount && !isSending.value
})
```

## 驗證結果

### 單元測試
```
✓ src/stores/__tests__/broadcast.spec.ts (22 tests)
✓ 所有測試檔案 (8 passed)
✓ 總計: 149/149 passed (100%)
```

### E2E 測試
```
✓ e2e/broadcast.spec.ts (9 tests)
✓ e2e/login.spec.ts (7 tests)
✓ e2e/chrome-specific.spec.ts (18 tests)
✓ 總計: 34/34 passed (100%)
```

## 影響範圍

此修正影響：
1. ✅ **發送按鈕狀態**: 當訊息超過 4096 字元或群組超過 100 個時，發送按鈕會被正確禁用
2. ✅ **使用者體驗**: 防止使用者嘗試發送無效的廣播訊息
3. ✅ **表單驗證**: 與 Zod 驗證規則保持一致

## 測試覆蓋

現在 `canSend` 邏輯完全符合驗證規則：
- ✅ 訊息: 1-4096 字元
- ✅ 群組: 1-100 個
- ✅ 發送狀態: 非發送中

## 結論

問題已完全修正，所有測試通過：
- ✅ 149 個單元測試
- ✅ 34 個 E2E 測試
- ✅ 總計 183 個測試 (100% 通過)

---

**修正日期**: 2025-12-26
**修正者**: GitHub Copilot
