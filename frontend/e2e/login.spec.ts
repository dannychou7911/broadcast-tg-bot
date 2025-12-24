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
})
