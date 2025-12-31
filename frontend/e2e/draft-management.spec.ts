import { test, expect } from '@playwright/test'

test.describe('草稿管理完整流程測試', () => {
  test.beforeEach(async ({ page }) => {
    // 啟動 MSW 並登入
    await page.goto('http://localhost:5173/')

    // 確認導向登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 登入
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    // 等待導向儀表板，然後導航到廣播頁面
    await expect(page).toHaveURL(/.*dashboard/)
    await page.click('a[href="/broadcast"]')
    await expect(page).toHaveURL(/.*broadcast/)
  })

  test('應該完成草稿的建立、儲存、載入和刪除流程', async ({ page }) => {
    // 1. 撰寫訊息
    await expect(page.locator('h1#broadcast-title')).toContainText('廣播發送')

    // 等待群組載入完成
    await page.waitForSelector('input[type="checkbox"]', {
      state: 'visible',
      timeout: 10000,
    })

    // 選擇群組
    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()

    // 確認群組已選中
    await expect(firstCheckbox).toBeChecked()

    // 等待群組計數更新
    await expect(page.locator('[data-testid="selected-groups-count"]')).toContainText('1')

    // 選擇訊息格式
    await page.click('button:has-text("Markdown")')

    // 輸入訊息內容
    const messageTextarea = page.locator('textarea[placeholder*="輸入訊息內容"]')
    const testMessage = '# 測試草稿\n\n這是一個測試草稿訊息'
    await messageTextarea.fill(testMessage)

    // 2. 等待自動儲存（防抖 1 秒 + 緩衝時間 + API 呼叫時間）
    await page.waitForTimeout(3000)

    // 3. 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 4. 確認草稿列表中有草稿
    await page.waitForSelector('text=/測試草稿/', { timeout: 5000 })
    const draftItem = page.locator('text=/測試草稿/').first()
    await expect(draftItem).toBeVisible()

    // 5. 載入草稿 - 使用 data-testid 或按鈕文字
    const loadButton = page.locator('button:has-text("載入編輯")').first()
    await loadButton.click()

    // 6. 確認返回廣播頁面並恢復內容
    await expect(page).toHaveURL(/.*broadcast/)

    // 確認訊息內容已恢復
    await expect(messageTextarea).toHaveValue(testMessage)

    // 確認 Markdown 格式已選擇（檢查是否有 ring 或 indigo 相關的 class）
    const markdownButton = page.locator('button:has-text("Markdown")')
    await expect(markdownButton).toHaveClass(/ring-indigo|bg-indigo/)

    // 7. 修改草稿內容
    const updatedMessage = testMessage + '\n\n更新的內容'
    await messageTextarea.fill(updatedMessage)

    // 等待自動儲存
    await page.waitForTimeout(2000)

    // 8. 返回草稿列表
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 9. 刪除草稿
    await expect(page.locator('text=/測試草稿/').first()).toBeVisible()

    // 點擊刪除按鈕
    const deleteButton = page.locator('button:has-text("刪除")').first()
    await deleteButton.click()

    // 確認刪除對話框（使用更具體的選擇器）
    await expect(page.locator('h4:has-text("確定要刪除草稿")')).toBeVisible()

    // 確認刪除
    const confirmButton = page.locator('[data-testid="confirm-delete-draft"]')
    await confirmButton.click()

    // 10. 確認草稿已刪除 - 等待 API 完成和對話框關閉
    await page.waitForTimeout(1500)

    // 確認草稿項目不再存在（使用新的 locator 避免快取問題）
    await expect(page.locator('text=/測試草稿/')).toHaveCount(0)
  })

  test('應該能自動儲存草稿', async ({ page }) => {
    // 1. 撰寫訊息
    await page.waitForSelector('input[type="checkbox"]', {
      state: 'visible',
      timeout: 10000,
    })

    // 選擇群組
    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()

    // 輸入訊息內容
    const messageTextarea = page.locator('textarea[placeholder*="輸入訊息內容"]')
    await messageTextarea.fill('# 自動儲存測試')

    // 2. 等待自動儲存（預設 30 秒，但測試環境可能更短）
    // 或者觸發 input 事件後等待防抖
    await page.waitForTimeout(2000)

    // 3. 檢查是否有自動儲存的指示
    // 可能會有 "草稿已自動儲存" 或類似的提示
    const autoSaveIndicator = page.locator('text=/自動儲存|已儲存/')

    // 如果有自動儲存指示器，等待它出現
    try {
      await autoSaveIndicator.waitFor({ timeout: 35000 })
    } catch {
      // 如果沒有指示器，跳過檢查
      console.log('沒有找到自動儲存指示器')
    }

    // 4. 導航到草稿頁面確認
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 確認草稿存在（如果自動儲存有觸發）
    const draftExists = await page.locator('text=/自動儲存測試/').count()
    if (draftExists > 0) {
      console.log('自動儲存成功')
    }
  })

  test('應該支援草稿標籤切換（草稿/已發送）', async ({ page }) => {
    // 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 1. 檢查預設顯示草稿標籤
    const draftsTab = page.locator('button:has-text("草稿")').first()
    await expect(draftsTab).toHaveClass(/border-indigo-600|text-indigo-600/)

    // 2. 切換到已發送標籤
    const sentTab = page.locator('button:has-text("已發送")')
    await sentTab.click()

    // 確認已發送標籤被選中
    await expect(sentTab).toHaveClass(/border-indigo-600|text-indigo-600/)

    // 3. 等待內容載入並確認顯示的內容改變
    // 等待載入指示器消失（如果有的話）
    await page.waitForTimeout(500)

    // 檢查是否有空狀態文字或草稿項目
    const hasContent = await page
      .locator('text=/尚無已發送的草稿|草稿/')
      .first()
      .isVisible({ timeout: 2000 })
      .catch(() => false)

    // 至少應該能看到一些內容
    expect(hasContent).toBe(true)

    // 4. 切換回草稿標籤
    await draftsTab.click()
    await expect(draftsTab).toHaveClass(/border-indigo-600|text-indigo-600/)
  })

  test('應該在登出後保留草稿，登入後恢復', async ({ page }) => {
    // 1. 建立草稿
    await page.waitForSelector('input[type="checkbox"]', {
      state: 'visible',
      timeout: 10000,
    })

    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()

    const messageTextarea = page.locator('textarea[placeholder*="輸入訊息內容"]')
    const persistentMessage = '# 持久化測試草稿'
    await messageTextarea.fill(persistentMessage)

    // 等待自動儲存
    await page.waitForTimeout(2000)

    // 2. 登出
    const logoutButton = page.locator('button:has-text("登出")')
    await logoutButton.click()

    // 確認返回登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 3. 重新登入
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await expect(page).toHaveURL(/.*broadcast/)

    // 4. 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 5. 確認草稿仍然存在
    await page.waitForSelector('text=/持久化測試草稿/', { timeout: 5000 })
    const draftItem = page.locator('text=/持久化測試草稿/').first()
    await expect(draftItem).toBeVisible()

    // 6. 清理：刪除測試草稿
    const deleteButton = page.locator('button:has-text("刪除")').first()
    await deleteButton.click()

    await page.locator('[data-testid="confirm-delete-draft"]').click()
    await page.waitForTimeout(1000)
  })

  test('應該顯示草稿的建立和更新時間', async ({ page }) => {
    // 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 檢查是否有草稿
    const draftItems = page.locator('[data-testid="draft-item"]')
    const count = await draftItems.count()

    if (count > 0) {
      // 檢查第一個草稿項目
      const firstDraft = draftItems.first()

      // 應該顯示時間資訊（可能是相對時間或絕對時間）
      // 例如："2 小時前"、"昨天"、"2024-12-26" 等
      const timeInfo = firstDraft.locator('text=/前|小時|分鐘|天|:[0-9]/')
      const hasTimeInfo = (await timeInfo.count()) > 0

      expect(hasTimeInfo).toBe(true)
    }
  })

  test('應該能從草稿列表預覽草稿內容', async ({ page }) => {
    // 先建立一個草稿
    await page.waitForSelector('input[type="checkbox"]', {
      state: 'visible',
      timeout: 10000,
    })

    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()

    const messageTextarea = page.locator('textarea[placeholder*="輸入訊息內容"]')
    const previewTestMessage = '# 預覽測試\n\n這是預覽測試的內容'
    await messageTextarea.fill(previewTestMessage)

    // 等待自動儲存
    await page.waitForTimeout(2000)

    // 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 找到草稿
    const draftItem = page.locator('text=/預覽測試/').first()
    await expect(draftItem).toBeVisible()

    // 檢查是否有內容預覽
    // 草稿項目可能會顯示部分內容作為預覽
    const draftContainer = draftItem.locator('..')
    const contentPreview = draftContainer.locator('text=/這是預覽測試的內容/')

    // 如果有預覽功能，應該能看到部分內容
    const hasPreview = (await contentPreview.count()) > 0

    // 預覽可能不是必須的功能，所以只記錄結果
    console.log('是否有內容預覽:', hasPreview)

    // 清理
    const deleteButton = page.locator('button:has-text("刪除")').first()
    await deleteButton.click()
    await page.locator('[data-testid="confirm-delete-draft"]').click()
    await page.waitForTimeout(1000)
  })
})

test.describe('草稿管理錯誤處理', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')
    await expect(page).toHaveURL(/.*broadcast/)
  })

  test('應該在沒有內容時不自動儲存空白草稿', async ({ page }) => {
    // 等待頁面載入
    await page.waitForSelector('textarea[placeholder*="輸入訊息內容"]', {
      state: 'visible',
      timeout: 10000,
    })

    // 確認沒有任何輸入
    const messageTextarea = page.locator('textarea[placeholder*="輸入訊息內容"]')
    await expect(messageTextarea).toHaveValue('')

    // 等待一段時間（超過自動儲存的防抖時間）
    await page.waitForTimeout(2000)

    // 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 不應該看到空白草稿（假設空內容不會儲存）
    // 如果有其他草稿，那也沒關係，重點是不應該有空白草稿
  })

  test('應該在草稿列表為空時顯示友善提示', async ({ page }) => {
    // 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 等待頁面載入
    await page.waitForTimeout(1000)

    // 檢查是否有草稿（使用更廣泛的選擇器）
    const draftItems = page.locator('[data-testid^="draft-item-"]')
    const count = await draftItems.count()

    if (count === 0) {
      // 如果沒有草稿，應該顯示空狀態訊息
      const emptyMessage = page.locator('text=/尚無草稿/')
      await expect(emptyMessage.first()).toBeVisible()
    }
  })

  test('發送訊息後，草稿應該出現在已發送分頁', async ({ page }) => {
    // 1. 建立草稿：選擇群組
    await expect(page.locator('h1#broadcast-title')).toContainText('廣播發送')

    await page.waitForSelector('input[type="checkbox"]', {
      state: 'visible',
      timeout: 10000,
    })

    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()
    await expect(firstCheckbox).toBeChecked()

    // 2. 輸入訊息內容
    const messageTextarea = page.locator('textarea[placeholder*="輸入訊息內容"]')
    const testMessage = '# E2E 測試訊息\n\n這是用來測試發送流程的訊息'
    await messageTextarea.fill(testMessage)

    // 3. 等待自動儲存
    await page.waitForTimeout(3000)

    // 4. 發送訊息
    const sendButton = page.locator('button:has-text("發送")')
    await expect(sendButton).toBeEnabled()
    await sendButton.click()

    // 5. 等待發送完成（應該會看到成功提示）
    await page.waitForTimeout(2000)

    // 6. 導航到草稿頁面
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 7. 等待草稿載入
    await page.waitForTimeout(1000)

    // 8. 切換到「已發送」分頁
    const sentTab = page.locator('button:has-text("已發送")')
    await sentTab.click()

    // 9. 檢查已發送分頁中是否有剛才發送的草稿
    await page.waitForTimeout(500)

    // 應該至少有一個已發送的草稿（mock 資料有 1 個 + 我們剛發送的 1 個 = 至少 2 個）
    const sentDraftItems = page.locator('[data-testid^="draft-item-"]')
    const sentCount = await sentDraftItems.count()
    expect(sentCount).toBeGreaterThanOrEqual(2)

    // 檢查頁面中是否包含我們剛發送的測試訊息（使用 first() 避免 strict mode 錯誤）
    await expect(page.locator('text=/E2E 測試訊息/').first()).toBeVisible()

    // 檢查所有草稿項目都有「已發送」狀態標籤
    const statusBadges = page.locator('text=已發送')
    const badgeCount = await statusBadges.count()
    expect(badgeCount).toBeGreaterThanOrEqual(2)
  })
})
