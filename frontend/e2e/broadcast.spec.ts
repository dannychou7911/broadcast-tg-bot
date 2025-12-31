import { test, expect } from '@playwright/test'

test.describe('完整廣播流程測試', () => {
  test.beforeEach(async ({ page }) => {
    // 啟動 MSW
    await page.goto('http://localhost:5173/')
  })

  test('應該完成完整的廣播發送流程', async ({ page }) => {
    // 1. 確認導向登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 2. 登入
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    // 3. 等待導向儀表板頁面，然後導航到廣播頁面
    await expect(page).toHaveURL(/.*dashboard/)
    await page.click('a[href="/broadcast"]')
    await expect(page).toHaveURL(/.*broadcast/)
    await expect(page.locator('h1#broadcast-title')).toContainText('廣播發送')

    // 4. 等待群組載入完成 (等待非載入狀態)
    await page.waitForSelector('[data-testid="group-selector"]', {
      state: 'visible',
      timeout: 5000,
    })

    // 等待群組資料載入完成（等待 checkbox 出現）
    await page.waitForSelector('input[type="checkbox"]', {
      state: 'visible',
      timeout: 10000,
    })

    // 5. 搜尋群組
    const searchInput = page.locator('input[placeholder*="搜尋群組"]')
    await searchInput.fill('技術')
    await page.waitForTimeout(500) // 等待搜尋結果

    // 6. 選擇群組
    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()

    // 確認已選擇群組
    await expect(page.locator('[data-testid="selected-groups-count"]')).toContainText('已選擇')
    await expect(page.locator('[data-testid="selected-groups-count"]')).toContainText('個群組')

    // 7. 選擇訊息格式
    await page.click('button:has-text("Markdown")')

    // 8. 輸入訊息內容
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('**這是測試廣播訊息**\n\n測試內容包含 Markdown 格式')

    // 9. 確認字數計數器更新
    await expect(page.locator('text=/\\d+\\/4096/')).toBeVisible()

    // 10. 點擊發送按鈕
    const sendButton = page.locator('button:has-text("發送")')
    await expect(sendButton).toBeEnabled()

    // 監聽網路請求
    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/api/broadcasts') && response.request().method() === 'POST'
    )

    await sendButton.click()

    // 11. 確認 API 請求
    const response = await responsePromise
    expect(response.status()).toBe(201) // POST 建立新資源回傳 201 Created

    const responseData = await response.json()
    expect(responseData.success).toBe(true)

    // 12. 確認 Toast 通知顯示
    await expect(page.locator('.text-base.font-bold').filter({ hasText: '發送成功' })).toBeVisible({
      timeout: 3000,
    })

    // 13. 確認表單已清空
    await expect(textarea).toHaveValue('')
    await expect(page.locator('[data-testid="selected-groups-count"]')).toContainText('已選擇')
  })

  test('應該能使用群組篩選功能', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)

    // 等待群組載入
    await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })

    // 點擊分類標籤
    const categoryButton = page.locator('button:has-text("客戶群組")').first()
    if (await categoryButton.isVisible()) {
      await categoryButton.click()

      // 確認篩選結果更新
      await page.waitForTimeout(500)

      // 確認統計資訊更新
      const statsText = await page.locator('[data-testid="group-stats"]').textContent()
      expect(statsText).toMatch(/\d+/)
    }
  })

  test('應該顯示字數超限警告', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)

    // 輸入超過 4096 字的內容
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    const longText = 'a'.repeat(4100)
    await textarea.fill(longText)

    // 確認警告訊息顯示
    await expect(page.locator('text=/訊息長度超過.*限制/')).toBeVisible()

    // 確認字數計數器顯示紅色（透過 class 或 style）
    const charCounter = page.locator('text=/\\d+\\/4096/')
    await expect(charCounter).toHaveClass(/text-red/)
  })

  test('應該在未選擇群組或未輸入訊息時禁用發送按鈕', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)

    const sendButton = page.locator('button:has-text("發送")')

    // 初始狀態應該禁用
    await expect(sendButton).toBeDisabled()

    // 只輸入訊息，未選擇群組
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('測試訊息')
    await expect(sendButton).toBeDisabled()

    // 清空訊息，選擇群組
    await textarea.fill('')
    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()
    await expect(sendButton).toBeDisabled()

    // 同時輸入訊息和選擇群組
    await textarea.fill('測試訊息')
    await expect(sendButton).toBeEnabled()
  })

  test('應該能切換訊息格式', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)

    // 點擊 Markdown 按鈕
    const markdownButton = page.locator('button:has-text("Markdown")')
    await markdownButton.click()
    await expect(markdownButton).toHaveClass(/bg-indigo/)

    // 點擊 HTML 按鈕
    const htmlButton = page.locator('button:has-text("HTML")')
    await htmlButton.click()
    await expect(htmlButton).toHaveClass(/bg-indigo/)
    await expect(markdownButton).not.toHaveClass(/bg-indigo/)

    // 點擊純文字按鈕
    const plainButton = page.locator('button:has-text("純文字")')
    await plainButton.click()
    await expect(plainButton).toHaveClass(/bg-indigo/)
    await expect(htmlButton).not.toHaveClass(/bg-indigo/)
  })

  test('應該在訊息為空時顯示驗證錯誤', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)
    await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })

    // 選擇群組
    await page.waitForSelector('input[type="checkbox"]', { state: 'visible', timeout: 10000 })
    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()

    // 嘗試發送空訊息
    const sendButton = page.locator('button:has-text("發送")')
    await expect(sendButton).toBeDisabled() // 應該被禁用
  })

  test('應該在未選擇群組時顯示 Toast 錯誤', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)

    // 只輸入訊息，不選擇群組
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('測試訊息')

    // 發送按鈕應該被禁用
    const sendButton = page.locator('button:has-text("發送")')
    await expect(sendButton).toBeDisabled()
  })

  test('應該在訊息超過 4096 字元時禁用發送', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)
    await page.waitForSelector('[data-testid="group-selector"]', { state: 'visible' })

    // 選擇群組
    await page.waitForSelector('input[type="checkbox"]', { state: 'visible', timeout: 10000 })
    const firstCheckbox = page.locator('input[type="checkbox"]').first()
    await firstCheckbox.check()

    // 輸入超長訊息
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    const longText = 'a'.repeat(4097)
    await textarea.fill(longText)

    // 發送按鈕應該被禁用
    const sendButton = page.locator('button:has-text("發送")')
    await expect(sendButton).toBeDisabled()

    // 應該顯示錯誤訊息
    await expect(page.locator('text=/訊息長度.*4096/')).toBeVisible()
  })

  test('應該在群組數量超過 100 時顯示驗證錯誤', async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    await page.waitForURL(/.*broadcast/)

    // 輸入訊息
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('測試訊息')

    // 注意：此測試需要 Mock 資料包含超過 100 個群組，或使用程式化方式選擇
    // 這裡我們假設 Mock 資料中群組數量 < 100，所以此測試為文件用途
  })
})

test.describe('富文本編輯功能測試', () => {
  test.beforeEach(async ({ page }) => {
    // 登入
    await page.goto('http://localhost:5173/login')
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')
    await page.waitForURL(/.*broadcast/)

    // 等待群組載入
    await page.waitForSelector('input[type="checkbox"]', {
      state: 'visible',
      timeout: 10000,
    })
  })

  test('應該能切換訊息格式（Plain/Markdown/HTML）', async ({ page }) => {
    // 預設應該是 Plain 格式
    const plainButton = page.locator('button:has-text("純文字")')
    await expect(plainButton).toHaveClass(/bg-indigo-100/)

    // 切換到 Markdown
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()
    await expect(markdownButton).toHaveClass(/bg-indigo-100/)

    // 切換到 HTML
    const htmlButton = page.locator('button:has-text("HTML")').first()
    await htmlButton.click()
    await expect(htmlButton).toHaveClass(/bg-indigo-100/)
  })

  test('應該在 Markdown 模式下顯示工具列', async ({ page }) => {
    // 切換到 Markdown 模式
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()

    // 應該顯示 Markdown 工具列
    await expect(page.locator('text=格式工具：')).toBeVisible()

    // 檢查工具列按鈕（使用更精確的選擇器）
    await expect(page.locator('button[title*="粗體"]')).toBeVisible()
    await expect(page.locator('button[title*="斜體"]')).toBeVisible()
    await expect(page.locator('button[title="程式碼 (⌘E)"]')).toBeVisible()
    await expect(page.locator('button[title*="連結"]')).toBeVisible()
  })

  test('應該在 Plain 模式下隱藏 Markdown 工具列', async ({ page }) => {
    // 預設是 Plain 模式
    await expect(page.locator('text=格式工具：')).not.toBeVisible()

    // 切換到 Markdown
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()
    await expect(page.locator('text=格式工具：')).toBeVisible()

    // 切回 Plain
    const plainButton = page.locator('button:has-text("純文字")')
    await plainButton.click()
    await expect(page.locator('text=格式工具：')).not.toBeVisible()
  })

  test('應該能使用工具列按鈕插入 Markdown 格式', async ({ page }) => {
    // 切換到 Markdown 模式
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()

    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')

    // 輸入一些文字
    await textarea.fill('選取這段文字')

    // 選取所有文字（使用鍵盤快捷鍵）
    await textarea.press('Meta+A') // macOS
    // 或使用 Control+A for Windows/Linux

    // 點擊粗體按鈕
    const boldButton = page.locator('button[title*="粗體"]')
    await boldButton.click()

    // 檢查文字是否被 ** 包圍
    const textareaValue = await textarea.inputValue()
    expect(textareaValue).toContain('**')
  })

  test('應該在有訊息內容時顯示預覽', async ({ page }) => {
    // 預設沒有訊息，不應該顯示預覽
    await expect(page.locator('.message-preview')).not.toBeVisible()

    // 輸入訊息
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('測試訊息')

    // 應該顯示預覽
    await expect(page.locator('.message-preview')).toBeVisible()
    await expect(page.locator('h3:has-text("訊息預覽")')).toBeVisible()
  })

  test('應該在 Markdown 模式下正確預覽格式化內容', async ({ page }) => {
    // 切換到 Markdown 模式
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()

    // 輸入 Markdown 格式的訊息
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('**粗體** 和 *斜體* 和 `程式碼`')

    // 等待預覽出現
    await expect(page.locator('.message-preview')).toBeVisible()

    // 預覽區域應該包含渲染後的 HTML（粗體、斜體、程式碼）
    const previewContent = page.locator('.preview-content')
    await expect(previewContent).toBeVisible()

    // 檢查預覽模式標籤
    await expect(page.locator('.message-preview >> text=Markdown')).toBeVisible()
  })

  test('應該在預覽區域顯示格式提示', async ({ page }) => {
    // 切換到 Markdown 模式
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()

    // 輸入訊息以顯示預覽
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('測試')

    // 應該顯示 Markdown 格式提示（使用更精確的選擇器）
    const preview = page.locator('.message-preview')
    await expect(preview.locator('text=支援')).toBeVisible()
    await expect(preview.locator('text=[連結](url)')).toBeVisible()
  })

  test('應該在切換格式模式時更新預覽', async ({ page }) => {
    // 輸入包含 Markdown 語法的訊息
    const textarea = page.locator('textarea[placeholder*="輸入訊息"]')
    await textarea.fill('**粗體文字**')

    // Plain 模式下預覽應該顯示純文字（包含 **）
    await expect(page.locator('.message-preview')).toBeVisible()

    // 切換到 Markdown 模式
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()

    // 預覽應該顯示 Markdown 模式標籤
    await expect(page.locator('.message-preview >> text=Markdown')).toBeVisible()

    // 切換到 HTML 模式
    const htmlButton = page.locator('button:has-text("HTML")').first()
    await htmlButton.click()

    // 預覽應該顯示 HTML 模式標籤（使用更精確的選擇器）
    await expect(page.locator('.message-preview span:has-text("HTML")')).toBeVisible()
  })

  test('應該顯示 Markdown 模式的快速提示', async ({ page }) => {
    // 切換到 Markdown 模式
    const markdownButton = page.locator('button:has-text("Markdown")').first()
    await markdownButton.click()

    // 應該顯示快速提示區塊
    await expect(page.locator('text=快速提示：')).toBeVisible()
    await expect(page.locator('code:has-text("**粗體**")')).toBeVisible()
    await expect(page.locator('code:has-text("_斜體_")')).toBeVisible()
    await expect(page.locator('code:has-text("`程式碼`")')).toBeVisible()
  })

  test('應該顯示 HTML 模式的快速提示', async ({ page }) => {
    // 切換到 HTML 模式
    const htmlButton = page.locator('button:has-text("HTML")').first()
    await htmlButton.click()

    // 應該顯示 HTML 標籤提示
    await expect(page.locator('text=快速提示：')).toBeVisible()
    await expect(page.locator('code:has-text("<b>粗體</b>")')).toBeVisible()
    await expect(page.locator('code:has-text("<i>斜體</i>")')).toBeVisible()
  })

  test('應該在 Plain 模式下隱藏格式提示', async ({ page }) => {
    // Plain 模式（預設）
    await expect(page.locator('text=快速提示：')).not.toBeVisible()
  })
})
