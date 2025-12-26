import { test, expect } from '@playwright/test'

test.describe('Login Flow', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('http://localhost:5173/')

    // 應該會被重定向到登入頁面
    await expect(page).toHaveURL(/.*login/)
    await expect(page.locator('h2')).toContainText('登入系統')
  })

  test('should show login form fields', async ({ page }) => {
    await page.goto('http://localhost:5173/login')

    await expect(page.locator('input[type="text"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button:has-text("登入")')).toBeVisible()
  })

  test('should validate username - too short', async ({ page }) => {
    await page.goto('http://localhost:5173/login')

    // 輸入過短的使用者名稱
    await page.locator('input[type="text"]').fill('ab')
    await page.locator('input[type="password"]').click() // Trigger blur

    // 應該顯示錯誤訊息
    await expect(page.locator('text=至少需要 3 個字元')).toBeVisible()
  })

  test('should validate username - invalid characters', async ({ page }) => {
    await page.goto('http://localhost:5173/login')

    // 輸入包含非法字元的使用者名稱
    await page.locator('input[type="text"]').fill('admin@test')
    await page.locator('input[type="password"]').click() // Trigger blur

    // 應該顯示錯誤訊息
    await expect(page.locator('text=字母、數字和底線')).toBeVisible()
  })

  test('should validate password - too short', async ({ page }) => {
    await page.goto('http://localhost:5173/login')

    // 輸入有效的使用者名稱和過短的密碼
    await page.locator('input[type="text"]').fill('admin')
    await page.locator('input[type="password"]').fill('12345')
    await page.locator('input[type="text"]').click() // Trigger blur on password

    // 應該顯示錯誤訊息
    await expect(page.locator('text=至少需要 6 個字元')).toBeVisible()
  })

  test('should show red border on invalid fields', async ({ page }) => {
    await page.goto('http://localhost:5173/login')

    // 輸入無效資料
    await page.locator('input[type="text"]').fill('ab')
    await page.locator('input[type="password"]').click()

    // 應該有紅色邊框
    const usernameInput = page.locator('input[type="text"]')
    await expect(usernameInput).toHaveClass(/border-red/)
  })

  test('should clear errors when input becomes valid', async ({ page }) => {
    await page.goto('http://localhost:5173/login')

    // 先輸入無效資料
    await page.locator('input[type="text"]').fill('ab')
    await page.locator('input[type="password"]').click()
    await expect(page.locator('text=至少需要 3 個字元')).toBeVisible()

    // 修正為有效資料
    await page.locator('input[type="text"]').fill('admin')
    await page.locator('input[type="password"]').click()

    // 錯誤訊息應該消失
    await expect(page.locator('text=至少需要 3 個字元')).not.toBeVisible()
  })
})
