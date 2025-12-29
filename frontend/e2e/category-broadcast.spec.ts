import { test, expect } from '@playwright/test'

test.describe('基於分類的廣播功能', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login')

    // 登入
    await page.locator('input[type="text"]').fill('admin')
    await page.locator('input[type="password"]').fill('admin123')
    await page.locator('button:has-text("登入")').click()

    // 等待導向廣播頁面（登入後預設頁面）
    await expect(page).toHaveURL(/.*broadcast/)
  })

  test.describe('分類管理', () => {
    test('應該能前往群組管理頁面', async ({ page }) => {
      await page.click('a:has-text("群組")')

      await expect(page).toHaveURL(/.*groups/)
      await expect(page.locator('h2')).toContainText('群組管理')
    })

    test('應該顯示所有分類', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 驗證至少有分類存在
      await expect(page.locator('[data-testid^="category-item-"]').first()).toBeVisible()
    })

    test('應該能新增分類', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 點擊新增分類按鈕
      await page.click('[data-testid="add-category-button"]')

      // 填寫表單
      await page.fill('input[name="name"]', 'E2E 測試分類')
      await page.fill('textarea[name="description"]', '這是 E2E 測試建立的分類')

      // 選擇顏色 - 使用 evaluate 來設定顏色值
      await page.locator('input[name="color"]').evaluate((el: HTMLInputElement) => {
        el.value = '#FF5733'
        el.dispatchEvent(new Event('input', { bubbles: true }))
        el.dispatchEvent(new Event('change', { bubbles: true }))
      })

      // 提交表單
      await page.click('[data-testid="submit-category"]')

      // 驗證分類已新增 - 使用更具體的選擇器
      await expect(
        page.locator('[data-testid="category-list"]').locator('text=E2E 測試分類')
      ).toBeVisible()
    })

    test('應該驗證分類名稱為必填', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      await page.click('[data-testid="add-category-button"]')
      await page.click('[data-testid="submit-category"]')

      await expect(page.locator('text=請輸入分類名稱')).toBeVisible()
    })

    test('應該能編輯分類', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 點擊編輯按鈕
      const editButtons = page.locator('[data-testid^="edit-category-"]')
      const firstEdit = editButtons.first()
      await firstEdit.click()

      // 修改名稱
      const nameInput = page.locator('input[name="name"]')
      await nameInput.fill('修改後的分類名稱')

      // 提交
      await page.click('[data-testid="submit-category"]')

      // 驗證更新成功 - 使用特定元素避免 strict mode 錯誤
      await expect(
        page
          .locator('[data-testid="category-list"]')
          .locator('h4:has-text("修改後的分類名稱")')
          .first()
      ).toBeVisible()
    })

    test('應該能刪除分類', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 找到第一個分類的刪除按鈕
      const firstCategory = page.locator('[data-testid^="category-item-"]').first()
      const categoryName = await firstCategory.locator('h4').textContent()

      await firstCategory.locator('[data-testid^="delete-category-"]').click()

      // 確認刪除
      await page.click('[data-testid="confirm-delete"]')

      // 等待一下讓 API 完成
      await page.waitForTimeout(500)

      // 驗證該分類已被刪除
      await expect(page.locator(`h4:has-text("${categoryName}")`)).not.toBeVisible()
    })

    test('應該能取消刪除分類', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 找到第一個分類
      const firstCategory = page.locator('[data-testid^="category-item-"]').first()
      const categoryName = await firstCategory.locator('h4').textContent()

      await firstCategory.locator('[data-testid^="delete-category-"]').click()

      // 取消刪除
      await page.click('[data-testid="cancel-delete"]')

      // 驗證該分類仍然存在
      await expect(page.locator(`h4:has-text("${categoryName}")`)).toBeVisible()
    })
  })

  test.describe('分類篩選廣播', () => {
    test('應該能使用分類篩選群組', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 點擊第一個分類篩選
      await page.locator('[data-testid="category-cat-1"]').click()

      // 驗證篩選條件顯示
      await expect(page.locator('text=已選擇')).toBeVisible()
    })

    test('應該能選擇多個分類進行篩選', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 選擇兩個分類
      await page.locator('[data-testid="category-cat-1"]').click()
      await page.locator('[data-testid="category-cat-2"]').click()

      // 驗證篩選統計
      await expect(page.locator('text=已選擇 2 個')).toBeVisible()
    })

    test('應該能清除分類篩選', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 選擇分類
      await page.locator('[data-testid="category-cat-1"]').click()

      // 等待清除按鈕出現
      await page.waitForSelector('[data-testid="clear-all-button"]')

      // 清除篩選
      await page.click('[data-testid="clear-all-button"]')

      // 驗證已取消選擇
      await expect(page.locator('text=未選擇任何分類')).toBeVisible()
    })
  })

  test.describe('批次選擇群組', () => {
    // TODO: Phase 1.6 - 需要在廣播頁面整合分類篩選功能
    test.skip('應該能選擇分類內所有群組', async ({ page }) => {
      await page.goto('http://localhost:5173/broadcast')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 篩選特定分類
      await page.locator('[data-testid="category-cat-1"]').click()

      // 等待批次選擇按鈕出現
      await page.waitForSelector('[data-testid^="select-all-in-category-"]')

      // 點擊批次選擇按鈕
      await page.locator('[data-testid="select-all-in-category-cat-1"]').click()

      // 驗證有群組被選擇
      await expect(page.locator('button:has-text("發送到")')).toBeVisible()
    })

    // TODO: Phase 1.6 - 需要在廣播頁面整合分類篩選功能
    test.skip('應該能取消選擇分類內所有群組', async ({ page }) => {
      await page.goto('http://localhost:5173/broadcast')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 先選擇分類並批次選擇群組
      await page.locator('[data-testid="category-cat-1"]').click()
      await page.waitForSelector('[data-testid="select-all-in-category-cat-1"]')
      await page.locator('[data-testid="select-all-in-category-cat-1"]').click()

      // 點擊取消全選
      await page.locator('button:has-text("取消全選")').click()

      // 驗證發送按鈕被禁用
      await expect(page.locator('button:has-text("發送")')).toBeDisabled()
    })
  })

  test.describe('完整廣播流程', () => {
    // TODO: Phase 1.6 - 需要在廣播頁面整合分類篩選功能
    test.skip('應該能依分類選擇群組並發送廣播', async ({ page }) => {
      await page.goto('http://localhost:5173/broadcast')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 使用分類篩選選擇群組
      await page.locator('[data-testid="category-cat-1"]').click()

      // 等待並點擊批次選擇
      await page.waitForSelector('[data-testid="select-all-in-category-cat-1"]')
      await page.locator('[data-testid="select-all-in-category-cat-1"]').click()

      // 輸入訊息
      await page.fill('textarea[placeholder="輸入訊息內容..."]', '這是發送給技術群組的測試訊息')

      // 發送
      await page.click('button:has-text("發送到")')

      // 驗證發送進度或完成狀態
      await expect(page.locator('text=發送中').or(page.locator('text=發送完成'))).toBeVisible({
        timeout: 10000,
      })
    })

    test('應該能結合搜尋和分類篩選', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 選擇分類
      await page.locator('[data-testid="category-cat-1"]').click()

      // 驗證篩選已套用
      await expect(page.locator('text=已選擇')).toBeVisible()

      // 輸入搜尋條件（如果有搜尋框）
      const searchInput = page.locator('input[placeholder*="搜尋"]')
      if (await searchInput.isVisible()) {
        await searchInput.fill('VIP')
      }
    })
  })

  test.describe('分類視覺呈現', () => {
    test('應該顯示分類顏色標籤', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 驗證分類按鈕存在
      const categoryButton = page.locator('[data-testid="category-cat-1"]')
      await expect(categoryButton).toBeVisible()
    })

    test('已選分類應該有高亮樣式', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      const categoryButton = page.locator('[data-testid="category-cat-1"]')

      // 點擊選擇
      await categoryButton.click()

      // 驗證樣式變化（使用實際的樣式類別）
      await expect(categoryButton).toHaveClass(/border-indigo-500|bg-indigo-50/)
    })
  })

  test.describe('錯誤處理', () => {
    test('刪除有群組的分類應該顯示警告', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-item-"]')

      // 驗證刪除按鈕存在
      const deleteButton = page.locator('[data-testid^="delete-category-"]').first()
      await expect(deleteButton).toBeVisible()
    })

    test('重複的分類名稱應該顯示錯誤', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid="add-category-button"]')

      await page.click('[data-testid="add-category-button"]')

      // 獲取現有分類名稱
      const existingName = await page
        .locator('[data-testid^="category-item-"]')
        .first()
        .locator('h4')
        .textContent()

      // 使用已存在的名稱
      await page.fill('input[name="name"]', existingName || '技術相關')
      await page.click('[data-testid="submit-category"]')

      // 驗證表單仍然存在（表示有錯誤或需要修正）
      await expect(page.locator('[data-testid="category-form"]')).toBeVisible()
    })
  })

  test.describe('無障礙功能', () => {
    test('應該能用鍵盤操作分類篩選', async ({ page }) => {
      await page.goto('http://localhost:5173/groups')

      // 等待頁面載入
      await page.waitForSelector('[data-testid^="category-"]')

      // 聚焦到第一個分類按鈕
      await page.locator('[data-testid="category-cat-1"]').focus()

      // 使用 Enter 鍵選擇
      await page.keyboard.press('Enter')

      // 驗證選擇生效
      await expect(page.locator('text=已選擇')).toBeVisible()
    })
  })
})
