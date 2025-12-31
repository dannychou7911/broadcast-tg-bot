import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useDuplicateDetection } from '../useDuplicateDetection'

describe('useDuplicateDetection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('應該正確初始化', () => {
    const { getRecordCount } = useDuplicateDetection()
    expect(getRecordCount()).toBe(0)
  })

  it('應該檢測到重複發送', () => {
    const { checkDuplicate, addRecord } = useDuplicateDetection(5 * 60 * 1000) // 5分鐘

    const message = 'Hello World'
    const groupIds = ['group-1', 'group-2']

    // 添加記錄
    addRecord(message, groupIds)

    // 檢查相同訊息和群組
    const result = checkDuplicate(message, groupIds)

    expect(result.isDuplicate).toBe(true)
    expect(result.overlappingGroups).toEqual(groupIds)
  })

  it('應該檢測到部分重疊的群組', () => {
    const { checkDuplicate, addRecord } = useDuplicateDetection()

    const message = 'Test message'
    const groupIds1 = ['group-1', 'group-2', 'group-3']
    const groupIds2 = ['group-2', 'group-3', 'group-4']

    addRecord(message, groupIds1)

    const result = checkDuplicate(message, groupIds2)

    expect(result.isDuplicate).toBe(true)
    expect(result.overlappingGroups).toEqual(['group-2', 'group-3'])
  })

  it('不同訊息不應被視為重複', () => {
    const { checkDuplicate, addRecord } = useDuplicateDetection()

    addRecord('Message 1', ['group-1'])

    const result = checkDuplicate('Message 2', ['group-1'])

    expect(result.isDuplicate).toBe(false)
  })

  it('不同群組不應被視為重複', () => {
    const { checkDuplicate, addRecord } = useDuplicateDetection()

    addRecord('Same message', ['group-1', 'group-2'])

    const result = checkDuplicate('Same message', ['group-3', 'group-4'])

    expect(result.isDuplicate).toBe(false)
  })

  it('應該忽略大小寫和空白', () => {
    const { checkDuplicate, addRecord } = useDuplicateDetection()

    addRecord('  Hello World  ', ['group-1'])

    const result = checkDuplicate('hello world', ['group-1'])

    expect(result.isDuplicate).toBe(true)
  })

  it('應該在時間窗口外不檢測為重複', () => {
    const timeWindow = 100 // 100ms
    const { checkDuplicate, addRecord } = useDuplicateDetection(timeWindow)

    const message = 'Test'
    const groupIds = ['group-1']

    addRecord(message, groupIds)

    // 等待超過時間窗口
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = checkDuplicate(message, groupIds)
        expect(result.isDuplicate).toBe(false)
        resolve(undefined)
      }, timeWindow + 50)
    })
  })

  it('應該返回正確的時間差', async () => {
    const { checkDuplicate, addRecord } = useDuplicateDetection()

    addRecord('Test', ['group-1'])

    // 等待一小段時間
    await new Promise((resolve) => setTimeout(resolve, 100))

    const result = checkDuplicate('Test', ['group-1'])
    expect(result.isDuplicate).toBe(true)
    // timeAgo 以分鐘為單位，100ms 應該是 0 分鐘
    expect(result.timeAgo).toBe(0)
  })

  it('應該能清除所有記錄', () => {
    const { addRecord, clearRecords, getRecordCount } = useDuplicateDetection()

    addRecord('Message 1', ['group-1'])
    addRecord('Message 2', ['group-2'])

    expect(getRecordCount()).toBe(2)

    clearRecords()

    expect(getRecordCount()).toBe(0)
  })

  it('應該自動清理過期記錄', () => {
    const timeWindow = 100 // 100ms
    const { addRecord, checkDuplicate, getRecordCount } = useDuplicateDetection(timeWindow)

    addRecord('Old message', ['group-1'])
    expect(getRecordCount()).toBe(1)

    // 等待記錄過期
    return new Promise((resolve) => {
      setTimeout(() => {
        // 觸發清理（透過檢查）
        checkDuplicate('New message', ['group-2'])

        expect(getRecordCount()).toBe(0)
        resolve(undefined)
      }, timeWindow + 50)
    })
  })

  it('應該處理多條記錄', () => {
    const { addRecord, checkDuplicate, getRecordCount } = useDuplicateDetection()

    addRecord('Message 1', ['group-1'])
    addRecord('Message 2', ['group-2'])
    addRecord('Message 3', ['group-3'])

    expect(getRecordCount()).toBe(3)

    // 應該檢測到第一條
    const result1 = checkDuplicate('Message 1', ['group-1'])
    expect(result1.isDuplicate).toBe(true)

    // 應該檢測到第二條
    const result2 = checkDuplicate('Message 2', ['group-2'])
    expect(result2.isDuplicate).toBe(true)

    // 應該檢測到第三條
    const result3 = checkDuplicate('Message 3', ['group-3'])
    expect(result3.isDuplicate).toBe(true)
  })

  it('應該返回最近的重複記錄', () => {
    const { addRecord, checkDuplicate } = useDuplicateDetection()

    const message = 'Same message'
    const groupIds = ['group-1']

    addRecord(message, groupIds)

    // 等待一段時間
    return new Promise((resolve) => {
      setTimeout(() => {
        addRecord(message, groupIds)

        // 檢查時應該返回最近的記錄
        const result = checkDuplicate(message, groupIds)
        expect(result.isDuplicate).toBe(true)
        expect(result.timeAgo).toBeLessThan(1) // 應該是剛剛添加的
        resolve(undefined)
      }, 100)
    })
  })
})
