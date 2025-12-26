import MarkdownIt from 'markdown-it'

/**
 * Markdown 解析器實例
 * 配置符合 Telegram Bot API 的 Markdown 格式
 */
const md = new MarkdownIt({
  html: false, // 不允許 HTML 標籤（安全性）
  breaks: true, // 換行符號轉換為 <br>
  linkify: true, // 自動將 URL 轉換為連結
  typographer: false, // 不使用智慧標點符號（保持原始）
})

/**
 * 將 Markdown 文字轉換為 HTML
 * @param text Markdown 格式的文字
 * @returns 渲染後的 HTML
 */
export function parseMarkdown(text: string): string {
  if (!text || text.trim() === '') {
    return ''
  }

  try {
    return md.render(text)
  } catch (error) {
    console.error('Markdown 解析錯誤:', error)
    // 發生錯誤時返回原始文字
    return text.replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
}

/**
 * 檢查 Markdown 語法錯誤
 * @param text Markdown 格式的文字
 * @returns 錯誤訊息陣列，無錯誤時返回空陣列
 */
export function validateMarkdown(text: string): string[] {
  const errors: string[] = []

  // 檢查訊息長度（Telegram 限制）
  if (text.length > 4096) {
    errors.push(`訊息長度超過限制（${text.length}/4096 字元）`)
  }

  // 檢查未閉合的粗體標記
  const boldMatches = text.match(/\*\*/g)
  if (boldMatches && boldMatches.length % 2 !== 0) {
    errors.push('粗體標記（**）未正確閉合')
  }

  // 檢查未閉合的斜體標記
  const italicMatches = text.match(/(?<!\*)\*(?!\*)/g)
  if (italicMatches && italicMatches.length % 2 !== 0) {
    errors.push('斜體標記（*）未正確閉合')
  }

  // 檢查未閉合的程式碼標記
  const codeMatches = text.match(/```/g)
  if (codeMatches && codeMatches.length % 2 !== 0) {
    errors.push('程式碼區塊標記（```）未正確閉合')
  }

  // 檢查未閉合的行內程式碼標記
  const inlineCodeMatches = text.match(/(?<!`)`(?!`)/g)
  if (inlineCodeMatches && inlineCodeMatches.length % 2 !== 0) {
    errors.push('行內程式碼標記（`）未正確閉合')
  }

  // 檢查連結格式
  const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g
  let match
  while ((match = linkPattern.exec(text)) !== null) {
    const url = match[2]
    // 簡單的 URL 驗證
    if (!url.match(/^(https?:\/\/|mailto:|tel:)/)) {
      errors.push(`無效的連結格式：${url}`)
    }
  }

  return errors
}

/**
 * 在游標位置插入 Markdown 格式
 * @param text 原始文字
 * @param selectionStart 選擇開始位置
 * @param selectionEnd 選擇結束位置
 * @param prefix 前綴（如 **）
 * @param suffix 後綴（如 **）
 * @returns 包含新文字和游標位置的物件
 */
export function insertMarkdown(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string,
  suffix: string = prefix
): { text: string; selectionStart: number; selectionEnd: number } {
  const selectedText = text.substring(selectionStart, selectionEnd)
  const before = text.substring(0, selectionStart)
  const after = text.substring(selectionEnd)

  const newText = before + prefix + selectedText + suffix + after

  return {
    text: newText,
    selectionStart: selectionStart + prefix.length,
    selectionEnd: selectionStart + prefix.length + selectedText.length,
  }
}

/**
 * Telegram Bot API 支援的 Markdown 格式化輔助函式
 */
export const markdownFormatters = {
  /**
   * 粗體
   */
  bold: (text: string, start: number, end: number) => insertMarkdown(text, start, end, '**'),

  /**
   * 斜體
   */
  italic: (text: string, start: number, end: number) => insertMarkdown(text, start, end, '*'),

  /**
   * 行內程式碼
   */
  code: (text: string, start: number, end: number) => insertMarkdown(text, start, end, '`'),

  /**
   * 程式碼區塊
   */
  codeBlock: (text: string, start: number, end: number) =>
    insertMarkdown(text, start, end, '```\n', '\n```'),

  /**
   * 連結
   */
  link: (text: string, start: number, end: number, url: string = 'https://') => {
    const selectedText = text.substring(start, end)
    const _linkText = selectedText || '連結文字'
    return insertMarkdown(text, start, end, '[', `](${url})`)
  },

  /**
   * 引用
   */
  quote: (text: string, start: number, end: number) => {
    const selectedText = text.substring(start, end)
    const lines = selectedText.split('\n')
    const quotedLines = lines.map((line) => '> ' + line).join('\n')

    const before = text.substring(0, start)
    const after = text.substring(end)

    return {
      text: before + quotedLines + after,
      selectionStart: start,
      selectionEnd: start + quotedLines.length,
    }
  },

  /**
   * 刪除線
   */
  strikethrough: (text: string, start: number, end: number) =>
    insertMarkdown(text, start, end, '~~'),
}
