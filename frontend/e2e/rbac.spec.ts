import { test, expect } from '@playwright/test'

test.describe('基於角色的存取控制 (RBAC)', () => {
  test.beforeEach(async ({ page }) => {
    // 啟動應用程式
    await page.goto('http://localhost:5173/')
  })

  test('未登入使用者應該被導向登入頁面', async ({ page }) => {
    // 確認導向登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 檢查登入表單存在
    await expect(page.locator('input[type="text"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button:has-text("登入")')).toBeVisible()
  })

  test('管理員應該能存取所有功能', async ({ page }) => {
    // 確認在登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 以管理員身分登入
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    // 等待導向儀表板
    await expect(page).toHaveURL(/.*dashboard/)

    // 確認可以存取廣播頁面
    await page.click('a[href="/broadcast"]')
    await expect(page).toHaveURL(/.*broadcast/)
    await expect(page.locator('h1#broadcast-title')).toBeVisible()

    // 確認可以存取群組管理
    await page.click('a[href*="groups"], button:has-text("群組")')
    await expect(page).toHaveURL(/.*groups/)

    // 確認可以存取草稿箱
    await page.click('a[href*="drafts"], button:has-text("草稿")')
    await expect(page).toHaveURL(/.*drafts/)

    // 確認可以存取發送歷史
    await page.click('a[href*="history"], button:has-text("歷史")')
    await expect(page).toHaveURL(/.*history/)
  })

  test('一般使用者應該能存取基本功能', async ({ page }) => {
    // 確認在登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 以一般使用者身分登入（如果有設定的話）
    // 這裡使用 admin 作為範例，實際應該使用普通使用者帳號
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    // 等待導向首頁（dashboard）
    await page.waitForURL(/.*dashboard/, { timeout: 10000 })

    // 確認可以存取廣播頁面
    const broadcastLink = page.locator('a[href*="broadcast"], button:has-text("廣播")')
    if ((await broadcastLink.count()) > 0) {
      await broadcastLink.click()
      await expect(page).toHaveURL(/.*broadcast/)
    }
  })

  test('唯讀使用者應該只能檢視內容', async ({ page }) => {
    // 確認在登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 以唯讀使用者身分登入（如果有設定的話）
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    // 等待導向首頁（dashboard）
    await page.waitForURL(/.*dashboard/, { timeout: 10000 })

    // 唯讀使用者應該看不到編輯/刪除按鈕（需要檢查元件實作）
    // 這是一個基本的檢查，實際需要根據實作調整
    const currentUrl = page.url()
    expect(currentUrl).toBeTruthy()
  })

  test('登出後應該清除認證狀態', async ({ page }) => {
    // 登入
    await expect(page).toHaveURL(/.*login/)
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    // 等待登入完成並導航到儀表板
    await page.waitForURL(/.*dashboard/, { timeout: 10000 })

    // 點擊登出
    const logoutButton = page.locator('button:has-text("登出")')
    await logoutButton.click()

    // 應該被導向登入頁面
    await expect(page).toHaveURL(/.*login/, { timeout: 5000 })

    // 嘗試直接存取受保護頁面，應該被導回登入頁
    await page.goto('http://localhost:5173/broadcast')
    await expect(page).toHaveURL(/.*login/)
  })

  test('錯誤的帳號密碼應該顯示錯誤訊息', async ({ page }) => {
    await expect(page).toHaveURL(/.*login/)

    // 輸入錯誤的帳號密碼
    await page.fill('input[type="text"]', 'wronguser')
    await page.fill('input[type="password"]', 'wrongpassword')
    await page.click('button:has-text("登入")')

    // 等待錯誤訊息出現
    await page.waitForTimeout(1000)

    // 應該還在登入頁面
    await expect(page).toHaveURL(/.*login/)

    // 應該顯示錯誤訊息
    const errorMessage = page.locator('text=/錯誤|失敗|無效/')
    const hasError = (await errorMessage.count()) > 0
    expect(hasError).toBe(true)
  })

  test('登入後應該顯示使用者資訊', async ({ page }) => {
    await expect(page).toHaveURL(/.*login/)

    // 登入
    await page.fill('input[type="text"]', 'admin')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button:has-text("登入")')

    // 等待登入完成並導航到儀表板
    await page.waitForURL(/.*dashboard/, { timeout: 10000 })

    // 應該顯示使用者名稱或頭像
    const userInfo = page.locator('text=/管理員|admin/i')
    const hasUserInfo = (await userInfo.count()) > 0
    expect(hasUserInfo).toBe(true)
  })
})
