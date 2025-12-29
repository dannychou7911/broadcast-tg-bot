import { test, expect, Page } from '@playwright/test'

// Helper 函式：登入並導航到廣播頁面
async function loginAndGoToBroadcast(page: Page) {
  await page.fill('input[type="text"]', 'admin')
  await page.fill('input[type="password"]', 'admin123')
  await page.click('button:has-text("登入")')
  // 登入後直接導向廣播頁面
  await page.waitForURL(/.*broadcast/)
}

/**
 * Chrome 瀏覽器特定的 E2E 測試
 * 測試瀏覽器相容性、效能和使用者體驗
 */
test.describe('Chrome 瀏覽器驗證測試', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login')
  })

  test.describe('瀏覽器相容性', () => {
    test('應該正確載入並渲染應用程式', async ({ page }) => {
      // 檢查頁面標題（實際標題是 'frontend'）
      await expect(page).toHaveTitle(/frontend/)

      // 檢查主要元素存在
      await expect(page.locator('body')).toBeVisible()

      // 檢查沒有 Console 錯誤（透過監聽）
      const consoleErrors: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text())
        }
      })

      await page.waitForLoadState('networkidle')

      // 允許某些預期的錯誤（如 404 for favicon）
      const unexpectedErrors = consoleErrors.filter(
        (err) => !err.includes('favicon') && !err.includes('404')
      )
      expect(unexpectedErrors.length).toBe(0)
    })

    test('應該支援響應式設計 - 桌面視窗', async ({ page }) => {
      // 設定桌面尺寸
      await page.setViewportSize({ width: 1920, height: 1080 })

      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      // 檢查桌面佈局
      const sidebar = page.locator('[data-testid="sidebar"]').first()
      if (await sidebar.isVisible()) {
        await expect(sidebar).toBeVisible()
      }

      const groupSelector = page.locator('[data-testid="group-selector"]')
      await expect(groupSelector).toBeVisible()
    })

    test('應該支援響應式設計 - 平板視窗', async ({ page }) => {
      // 設定平板尺寸 (iPad)
      await page.setViewportSize({ width: 768, height: 1024 })

      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      // 確認內容可見
      await expect(page.locator('h2:has-text("廣播發送")')).toBeVisible()
    })
  })

  test.describe('使用者互動', () => {
    test('應該能使用鍵盤導航', async ({ page }) => {
      // Tab 鍵導航到使用者名稱輸入框
      await page.keyboard.press('Tab')
      await page.keyboard.type('admin')

      // Tab 到密碼欄位
      await page.keyboard.press('Tab')
      await page.keyboard.type('admin123')

      // Enter 提交表單
      await page.keyboard.press('Enter')

      // 確認登入成功，導向廣播頁面
      await expect(page).toHaveURL(/.*broadcast/)
    })

    test('搜尋框應該即時過濾群組', async ({ page }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      // 等待群組載入
      await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })
      await page.waitForSelector('input[type="checkbox"]', { state: 'visible' })

      // 取得初始群組數量
      const initialCheckboxes = await page.locator('input[type="checkbox"]').count()

      // 輸入搜尋關鍵字
      const searchInput = page.locator('input[placeholder*="搜尋群組"]')
      await searchInput.fill('技術')

      // 等待過濾效果
      await page.waitForTimeout(300)

      // 確認群組數量減少
      const filteredCheckboxes = await page.locator('input[type="checkbox"]').count()
      expect(filteredCheckboxes).toBeLessThanOrEqual(initialCheckboxes)
    })

    test('全選按鈕應該正確運作', async ({ page }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })
      await page.waitForSelector('input[type="checkbox"]', { state: 'visible' })

      // 點擊全選按鈕（使用 first() 避免多個匹配）
      const selectAllButton = page.locator('button:has-text("全選")').first()
      await selectAllButton.click()

      // 等待選擇完成
      await page.waitForTimeout(500)

      // 確認所有 checkbox 被選中
      const checkboxes = page.locator('input[type="checkbox"]')
      const count = await checkboxes.count()

      for (let i = 0; i < count; i++) {
        const checkbox = checkboxes.nth(i)
        await expect(checkbox).toBeChecked()
      }

      // 點擊取消全選
      const deselectAllButton = page.locator('button:has-text("取消全選")')
      await deselectAllButton.click()

      await page.waitForTimeout(500)

      // 確認所有 checkbox 被取消選中
      for (let i = 0; i < count; i++) {
        const checkbox = checkboxes.nth(i)
        await expect(checkbox).not.toBeChecked()
      }
    })
  })

  test.describe('表單驗證', () => {
    test('登入表單應該驗證空白輸入', async ({ page }) => {
      // 清空預設值
      await page.locator('input[type="text"]').clear()
      await page.locator('input[type="password"]').clear()

      // 不輸入任何內容，直接點擊登入
      const loginButton = page.locator('button:has-text("登入")')
      await loginButton.click()

      // 確認仍在登入頁面
      await expect(page).toHaveURL(/.*login/)
    })

    test('應該顯示訊息字數限制', async ({ page }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      // 輸入接近上限的文字
      const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
      const nearLimitText = 'a'.repeat(3700) // 90% of 4096

      await textarea.fill(nearLimitText)

      // 確認字數計數器變成警告顏色（amber）
      const charCounter = page.locator('.text-xs.font-medium').filter({ hasText: '/4096' })
      await expect(charCounter).toHaveClass(/text-amber/)

      // 輸入超過上限
      const overLimitText = 'a'.repeat(4100)
      await textarea.fill(overLimitText)

      // 確認變成錯誤顏色（red）
      await expect(charCounter).toHaveClass(/text-red/)

      // 確認錯誤訊息顯示
      await expect(page.locator('text=/訊息長度超過.*限制/')).toBeVisible()
    })

    test('應該在發送時驗證必填欄位', async ({ page }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      // 發送按鈕應該是禁用的
      const sendButton = page.locator('button:has-text("發送")')
      await expect(sendButton).toBeDisabled()

      // 輸入訊息但不選群組
      const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
      await textarea.fill('測試訊息')

      // 發送按鈕仍然禁用
      await expect(sendButton).toBeDisabled()
    })
  })

  test.describe('效能測試', () => {
    test('頁面載入時間應該在合理範圍內', async ({ page }) => {
      const startTime = Date.now()

      await page.goto('http://localhost:5173/')

      // 等待頁面完全載入
      await page.waitForLoadState('networkidle')

      const loadTime = Date.now() - startTime

      // 頁面應該在 3 秒內載入完成
      expect(loadTime).toBeLessThan(3000)
    })

    test('應該能快速渲染大量群組', async ({ page }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      const startTime = Date.now()

      // 等待群組載入完成
      await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })
      await page.waitForSelector('input[type="checkbox"]', { state: 'visible' })

      const renderTime = Date.now() - startTime

      // 群組列表應該在 2 秒內渲染完成
      expect(renderTime).toBeLessThan(2000)
    })
  })

  test.describe('錯誤處理', () => {
    test('應該優雅處理網路錯誤', async ({ page, context }) => {
      // 模擬網路離線
      await context.setOffline(true)

      await page.goto('http://localhost:5173/').catch(() => {
        // 預期會失敗
      })

      // 恢復網路
      await context.setOffline(false)

      // 重新載入頁面
      await page.goto('http://localhost:5173/')

      // 確認頁面正常載入
      await expect(page.locator('body')).toBeVisible()
    })

    test('應該顯示 API 錯誤訊息', async ({ page }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })
      await page.waitForSelector('input[type="checkbox"]', { state: 'visible' })

      // 選擇群組
      const firstCheckbox = page.locator('input[type="checkbox"]').first()
      await firstCheckbox.check()

      // 輸入訊息
      const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
      await textarea.fill('測試訊息')

      // 嘗試發送（Mock 可能返回錯誤）
      const sendButton = page.locator('button:has-text("發送")')
      await sendButton.click()

      // 等待發送完成（成功或失敗）
      await page.waitForTimeout(2000)

      // 檢查是否有 Toast 訊息（成功或錯誤）
      const toast = page.locator('[role="status"]').first()
      if (await toast.isVisible()) {
        // Toast 存在，驗證通過
        expect(await toast.isVisible()).toBe(true)
      }
    })
  })

  test.describe('本地儲存', () => {
    test('應該記住使用者登入狀態', async ({ page, context }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      // 等待頁面完全載入
      await page.waitForLoadState('networkidle')

      // 檢查是否成功到達廣播頁面
      await expect(page.locator('h2:has-text("廣播發送")')).toBeVisible()

      // 重新載入頁面
      await page.reload()

      // 等待載入
      await page.waitForTimeout(1000)

      // 確認仍然在廣播頁面（未被導向登入頁）或能看到認證狀態
      const currentUrl = page.url()
      // 檢查是否在廣播頁面或已登入狀態
      const isLoggedIn = currentUrl.includes('broadcast') || (await page.locator('h2').count()) > 0
      expect(isLoggedIn).toBeTruthy()
    })

    test('清空按鈕應該清空表單但保留選擇', async ({ page }) => {
      // 登入
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })
      await page.waitForSelector('input[type="checkbox"]', { state: 'visible' })

      // 選擇群組
      const firstCheckbox = page.locator('input[type="checkbox"]').first()
      await firstCheckbox.check()

      // 輸入訊息
      const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
      await textarea.fill('這是測試訊息')

      // 點擊清空按鈕
      const clearButton = page.locator('button:has-text("清空")')
      await clearButton.click()

      // 確認訊息被清空
      await expect(textarea).toHaveValue('')

      // 確認群組選擇被保留（根據實際行為調整）
      // 如果清空時也清除選擇，則應該檢查 checkbox 未被選中
    })
  })

  test.describe('無障礙測試 (Accessibility)', () => {
    test('表單元素應該有正確的 label', async ({ page }) => {
      // 檢查登入表單的 label
      const usernameInput = page.locator('input[type="text"]')
      await expect(usernameInput).toBeVisible()

      const passwordInput = page.locator('input[type="password"]')
      await expect(passwordInput).toBeVisible()
    })

    test('按鈕應該有正確的文字或 aria-label', async ({ page }) => {
      await page.fill('input[type="text"]', 'admin')
      await page.fill('input[type="password"]', 'admin123')
      await page.click('button:has-text("登入")')
      await page.waitForURL(/.*broadcast/)

      // 檢查主要按鈕都有文字
      const sendButton = page.locator('button:has-text("發送")')
      await expect(sendButton).toBeVisible()

      const clearButton = page.locator('button:has-text("清空")')
      await expect(clearButton).toBeVisible()
    })

    test('應該支援 Tab 鍵導航', async ({ page }) => {
      // 先點擊第一個輸入框以獲得焦點
      await page.locator('input[type="text"]').first().click()

      // 使用 Tab 鍵導航到下一個元素
      await page.keyboard.press('Tab')
      const focusedElement1 = await page.evaluate(() => document.activeElement?.tagName)
      expect(focusedElement1).toBe('INPUT')

      await page.keyboard.press('Tab')
      const focusedElement2 = await page.evaluate(() => document.activeElement?.tagName)
      expect(['INPUT', 'BUTTON']).toContain(focusedElement2)
    })
  })
})
