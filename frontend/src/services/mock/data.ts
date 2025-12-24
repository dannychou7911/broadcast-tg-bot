import type {
  Group,
  Category,
  Draft,
  BroadcastRecord,
  User,
  UserRole,
  MessageParseMode,
  DraftStatus,
  BroadcastStatus,
  SendStatus,
} from '@/types/models'

/**
 * 模擬群組資料
 */
export const mockGroups: Group[] = [
  {
    id: 'group-1',
    name: '技術討論群',
    memberCount: 156,
    joinedAt: new Date('2024-01-15'),
    lastUpdatedAt: new Date('2024-12-20'),
    isActive: true,
    categoryIds: ['cat-1'],
    avatarUrl: 'https://placehold.co/100x100/4F46E5/white?text=Tech',
    description: '討論各種技術話題',
  },
  {
    id: 'group-2',
    name: '產品更新通知',
    memberCount: 432,
    joinedAt: new Date('2024-02-01'),
    lastUpdatedAt: new Date('2024-12-22'),
    isActive: true,
    categoryIds: ['cat-2'],
    avatarUrl: 'https://placehold.co/100x100/10B981/white?text=Product',
    description: '產品功能更新與公告',
  },
  {
    id: 'group-3',
    name: '客戶服務群',
    memberCount: 89,
    joinedAt: new Date('2024-03-10'),
    lastUpdatedAt: new Date('2024-12-23'),
    isActive: true,
    categoryIds: ['cat-2'],
  },
  {
    id: 'group-4',
    name: 'VIP 會員專屬',
    memberCount: 45,
    joinedAt: new Date('2024-04-05'),
    lastUpdatedAt: new Date('2024-12-21'),
    isActive: true,
    categoryIds: ['cat-3'],
  },
  {
    id: 'group-5',
    name: '行銷活動群',
    memberCount: 567,
    joinedAt: new Date('2024-05-20'),
    lastUpdatedAt: new Date('2024-12-24'),
    isActive: true,
    categoryIds: ['cat-2', 'cat-3'],
  },
  {
    id: 'group-6',
    name: '開發者社群',
    memberCount: 234,
    joinedAt: new Date('2024-06-15'),
    lastUpdatedAt: new Date('2024-12-23'),
    isActive: true,
    categoryIds: ['cat-1'],
  },
  {
    id: 'group-7',
    name: '測試群組',
    memberCount: 12,
    joinedAt: new Date('2024-07-01'),
    lastUpdatedAt: new Date('2024-08-15'),
    isActive: false,
    categoryIds: [],
    description: '已停用的測試群組',
  },
  {
    id: 'group-8',
    name: '新手導引群',
    memberCount: 189,
    joinedAt: new Date('2024-08-10'),
    lastUpdatedAt: new Date('2024-12-22'),
    isActive: true,
    categoryIds: ['cat-2'],
  },
  {
    id: 'group-9',
    name: '社群管理員',
    memberCount: 8,
    joinedAt: new Date('2024-09-05'),
    lastUpdatedAt: new Date('2024-12-20'),
    isActive: true,
    categoryIds: ['cat-1'],
  },
  {
    id: 'group-10',
    name: '企業合作群',
    memberCount: 67,
    joinedAt: new Date('2024-10-12'),
    lastUpdatedAt: new Date('2024-12-24'),
    isActive: true,
    categoryIds: ['cat-3'],
  },
]

/**
 * 模擬分類資料
 */
export const mockCategories: Category[] = [
  {
    id: 'cat-1',
    name: '技術相關',
    createdBy: 'user-1',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
    color: '#4F46E5',
    description: '技術討論與開發相關群組',
  },
  {
    id: 'cat-2',
    name: '客戶服務',
    createdBy: 'user-1',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-06-20'),
    color: '#10B981',
    description: '客戶服務與支援群組',
  },
  {
    id: 'cat-3',
    name: '行銷推廣',
    createdBy: 'user-1',
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    color: '#F59E0B',
    description: '行銷活動與推廣群組',
  },
]

/**
 * 模擬使用者資料
 */
export const mockUsers: User[] = [
  {
    id: 'user-1',
    username: 'admin',
    displayName: '系統管理員',
    role: 'admin' as UserRole,
    allowedCategoryIds: null,
    createdAt: new Date('2024-01-01'),
    lastLoginAt: new Date(),
    email: 'admin@example.com',
  },
  {
    id: 'user-2',
    username: 'john',
    displayName: 'John Doe',
    role: 'user' as UserRole,
    allowedCategoryIds: ['cat-1', 'cat-2'],
    createdAt: new Date('2024-02-15'),
    lastLoginAt: new Date('2024-12-20'),
    email: 'john@example.com',
  },
  {
    id: 'user-3',
    username: 'jane',
    displayName: 'Jane Smith',
    role: 'readonly' as UserRole,
    allowedCategoryIds: ['cat-2'],
    createdAt: new Date('2024-03-10'),
    lastLoginAt: new Date('2024-12-22'),
    email: 'jane@example.com',
  },
]

/**
 * 模擬草稿資料
 */
export const mockDrafts: Draft[] = [
  {
    id: 'draft-1',
    title: '本週系統維護通知',
    content: '**系統維護通知**\n\n本週六晚上 22:00-24:00 將進行系統維護，期間服務可能暫時中斷。',
    parseMode: 'Markdown' as MessageParseMode,
    selectedGroupIds: ['group-1', 'group-2'],
    attachments: [],
    createdBy: 'user-1',
    createdAt: new Date('2024-12-20T10:00:00'),
    updatedAt: new Date('2024-12-20T15:30:00'),
    status: 'draft' as DraftStatus,
    lastModifiedBy: 'user-1',
  },
  {
    id: 'draft-2',
    title: '新功能上線公告',
    content: '我們很高興宣布新功能已經上線！快來體驗吧。',
    parseMode: 'plain' as MessageParseMode,
    selectedGroupIds: ['group-2', 'group-5'],
    attachments: [],
    createdBy: 'user-2',
    createdAt: new Date('2024-12-22T09:00:00'),
    updatedAt: new Date('2024-12-22T09:00:00'),
    status: 'draft' as DraftStatus,
    lastModifiedBy: 'user-2',
  },
  {
    id: 'draft-3',
    title: '聖誕節活動',
    content: '🎄 聖誕快樂！特別活動進行中...',
    parseMode: 'plain' as MessageParseMode,
    selectedGroupIds: ['group-4', 'group-5'],
    attachments: [],
    createdBy: 'user-1',
    createdAt: new Date('2024-12-15T14:00:00'),
    updatedAt: new Date('2024-12-23T10:00:00'),
    status: 'sent' as DraftStatus,
    broadcastRecordId: 'broadcast-1',
    lastModifiedBy: 'user-1',
  },
]

/**
 * 模擬廣播記錄資料
 */
export const mockBroadcastRecords: BroadcastRecord[] = [
  {
    id: 'broadcast-1',
    senderId: 'user-1',
    senderName: '系統管理員',
    sentAt: new Date('2024-12-23T10:30:00'),
    messageSnapshot: {
      content: '🎄 聖誕快樂！特別活動進行中...',
      parseMode: 'plain' as MessageParseMode,
      attachments: [],
    },
    totalGroups: 2,
    successCount: 2,
    failedCount: 0,
    results: [
      {
        groupId: 'group-4',
        groupName: 'VIP 會員專屬',
        status: 'success' as SendStatus,
        sentAt: new Date('2024-12-23T10:30:15'),
        telegramMessageId: 12345,
      },
      {
        groupId: 'group-5',
        groupName: '行銷活動群',
        status: 'success' as SendStatus,
        sentAt: new Date('2024-12-23T10:30:18'),
        telegramMessageId: 12346,
      },
    ],
    overallStatus: 'completed' as BroadcastStatus,
    createdAt: new Date('2024-12-23T10:29:00'),
    completedAt: new Date('2024-12-23T10:30:20'),
  },
  {
    id: 'broadcast-2',
    senderId: 'user-2',
    senderName: 'John Doe',
    sentAt: new Date('2024-12-22T15:00:00'),
    messageSnapshot: {
      content: '**重要公告**\n\n請注意系統更新時間。',
      parseMode: 'Markdown' as MessageParseMode,
      attachments: [],
    },
    totalGroups: 3,
    successCount: 2,
    failedCount: 1,
    results: [
      {
        groupId: 'group-1',
        groupName: '技術討論群',
        status: 'success' as SendStatus,
        sentAt: new Date('2024-12-22T15:00:10'),
        telegramMessageId: 12340,
      },
      {
        groupId: 'group-2',
        groupName: '產品更新通知',
        status: 'failed' as SendStatus,
        sentAt: null,
        errorMessage: 'Bot was kicked from group',
      },
      {
        groupId: 'group-6',
        groupName: '開發者社群',
        status: 'success' as SendStatus,
        sentAt: new Date('2024-12-22T15:00:15'),
        telegramMessageId: 12341,
      },
    ],
    overallStatus: 'partial_failure' as BroadcastStatus,
    createdAt: new Date('2024-12-22T14:59:00'),
    completedAt: new Date('2024-12-22T15:00:20'),
  },
]

/**
 * 當前登入使用者
 */
export const currentUser: User = {
  id: 'user-1',
  username: 'admin',
  displayName: '系統管理員',
  email: 'admin@example.com',
  role: 'admin' as UserRole,
  allowedCategoryIds: [],
  createdAt: new Date('2024-01-01'),
  lastLoginAt: new Date(),
}
