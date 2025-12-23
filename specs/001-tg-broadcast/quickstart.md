# Quickstart Guide: Frontend Development

**Last Updated**: 2025-12-23
**Target**: Frontend-First Development with Mock Service

## Prerequisites

### Required Software

- **Node.js**: v20.x or later (LTS recommended)
- **Package Manager**: pnpm (recommended) or npm
- **Code Editor**: VS Code with recommended extensions
- **Git**: Latest version

### Recommended VS Code Extensions

Install these extensions for the best development experience:

```bash
# Install VS Code extensions via CLI
code --install-extension Vue.volar
code --install-extension Vue.vscode-typescript-vue-plugin
code --install-extension bradlc.vscode-tailwindcss
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
```

Or search in VS Code Extensions:

- **Vue - Official** (Vue.volar)
- **TypeScript Vue Plugin (Volar)**
- **Tailwind CSS IntelliSense**
- **ESLint**
- **Prettier - Code formatter**

## Step 1: Install Node.js and pnpm

### macOS

```bash
# Install Node.js via nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.zshrc
nvm install 20
nvm use 20

# Install pnpm
npm install -g pnpm
```

### Windows

```powershell
# Install via Chocolatey
choco install nodejs-lts
npm install -g pnpm
```

### Linux

```bash
# Install via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
npm install -g pnpm
```

## Step 2: Create Vue 3 Project

```bash
# Navigate to project root
cd /Users/dannychou/Jumbo/broadcast-tg-bot

# Create frontend directory
pnpm create vue@latest frontend

# Follow the prompts:
# ✔ Project name: frontend
# ✔ Add TypeScript? Yes
# ✔ Add JSX Support? No
# ✔ Add Vue Router for Single Page Application development? Yes
# ✔ Add Pinia for state management? Yes
# ✔ Add Vitest for Unit Testing? Yes
# ✔ Add an End-to-End Testing Solution? No (we'll add Playwright later)
# ✔ Add ESLint for code quality? Yes
# ✔ Add Prettier for code formatting? Yes
# ✔ Add DevTools 7+ support for debugging? Yes (if available)

# Navigate to frontend
cd frontend

# Install dependencies
pnpm install
```

## Step 3: Install Additional Dependencies

```bash
# HTTP client
pnpm add axios

# Mock Service Worker for API mocking
pnpm add -D msw

# shadcn/ui for Vue (Headless UI components)
# Note: Follow official shadcn-vue installation guide
pnpm add -D @vueuse/core class-variance-authority clsx tailwind-merge lucide-vue-next
pnpm add -D @tailwindcss/forms @tailwindcss/typography

# OpenAPI TypeScript generator
pnpm add -D openapi-typescript

# Date handling (optional but recommended)
pnpm add date-fns

# Form validation with Zod (TypeScript-first schema validation)
pnpm add zod vee-validate @vee-validate/zod

# Internationalization (i18n)
pnpm add vue-i18n@9
```

## Step 4: Configure Tailwind CSS

```bash
# Install Tailwind CSS
pnpm add -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Edit `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
```

Create `src/assets/main.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Step 5: Configure Path Aliases

Edit `vite.config.ts`:

```typescript
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

Edit `tsconfig.json` to add strict type checking:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## Step 6: Project Structure Setup

Create the recommended directory structure:

```bash
cd src

# Create directories
mkdir -p components/ui
mkdir -p components/broadcast
mkdir -p components/layout
mkdir -p views
mkdir -p stores
mkdir -p services/mock
mkdir -p composables
mkdir -p types
mkdir -p utils
mkdir -p i18n/locales

# Create initial files
touch services/api.ts
touch services/mock/handlers.ts
touch services/mock/data.ts
touch services/mock/browser.ts
touch types/models.ts
touch types/api.ts
touch i18n/index.ts
touch i18n/locales/zh-TW.json
touch i18n/locales/en-US.json
```

Final structure:

```
frontend/
├── src/
│   ├── assets/
│   │   └── main.css
│   ├── components/
│   │   ├── ui/              # shadcn/ui base components
│   │   ├── broadcast/       # Feature components
│   │   └── layout/          # Layout components
│   ├── views/               # Page components
│   ├── stores/              # Pinia stores
│   ├── services/            # API service layer
│   │   ├── api.ts
│   │   └── mock/
│   │       ├── handlers.ts
│   │       ├── data.ts
│   │       └── browser.ts
│   ├── composables/         # Vue composables
│   ├── types/               # TypeScript types
│   │   ├── models.ts
│   │   └── api.ts
│   ├── utils/               # Utility functions
│   ├── router/
│   │   └── index.ts
│   ├── App.vue
│   └── main.ts
├── public/
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Step 7: Setup Vue I18n (國際化)

### Create i18n Configuration

Create `src/i18n/index.ts`:

```typescript
import { createI18n } from 'vue-i18n'
import zhTW from './locales/zh-TW.json'
import enUS from './locales/en-US.json'

const i18n = createI18n({
  legacy: false, // 使用 Composition API 模式
  locale: 'zh-TW', // 預設語系：正體中文
  fallbackLocale: 'en-US', // 後備語系：英文
  messages: {
    'zh-TW': zhTW,
    'en-US': enUS
  },
  globalInjection: true // 全域注入 $t
})

export default i18n
```

### Create Locale Files

Create `src/i18n/locales/zh-TW.json`:

```json
{
  "common": {
    "submit": "提交",
    "cancel": "取消",
    "confirm": "確認",
    "delete": "刪除",
    "edit": "編輯",
    "save": "儲存",
    "search": "搜尋",
    "loading": "載入中...",
    "success": "成功",
    "error": "錯誤"
  },
  "auth": {
    "login": "登入",
    "logout": "登出",
    "username": "使用者名稱",
    "password": "密碼",
    "loginButton": "登入",
    "loggingIn": "登入中...",
    "loginSuccess": "登入成功",
    "loginFailed": "登入失敗"
  },
  "broadcast": {
    "title": "廣播訊息",
    "message": "訊息內容",
    "selectGroups": "選擇群組",
    "send": "發送",
    "sending": "發送中...",
    "history": "歷史記錄"
  },
  "validation": {
    "required": "此欄位為必填",
    "minLength": "至少需要 {min} 個字元",
    "maxLength": "最多 {max} 個字元",
    "invalidFormat": "格式不正確"
  }
}
```

Create `src/i18n/locales/en-US.json`:

```json
{
  "common": {
    "submit": "Submit",
    "cancel": "Cancel",
    "confirm": "Confirm",
    "delete": "Delete",
    "edit": "Edit",
    "save": "Save",
    "search": "Search",
    "loading": "Loading...",
    "success": "Success",
    "error": "Error"
  },
  "auth": {
    "login": "Login",
    "logout": "Logout",
    "username": "Username",
    "password": "Password",
    "loginButton": "Login",
    "loggingIn": "Logging in...",
    "loginSuccess": "Login successful",
    "loginFailed": "Login failed"
  },
  "broadcast": {
    "title": "Broadcast Message",
    "message": "Message Content",
    "selectGroups": "Select Groups",
    "send": "Send",
    "sending": "Sending...",
    "history": "History"
  },
  "validation": {
    "required": "This field is required",
    "minLength": "Minimum {min} characters required",
    "maxLength": "Maximum {max} characters",
    "invalidFormat": "Invalid format"
  }
}
```

### Register i18n in Main App

Update `src/main.ts`:

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import i18n from './i18n'
import './assets/main.css'

async function enableMocking() {
  if (import.meta.env.MODE === 'development') {
    const { worker } = await import('./services/mock/browser')
    return worker.start({
      onUnhandledRequest: 'warn'
    })
  }
}

enableMocking().then(() => {
  const app = createApp(App)
  app.use(createPinia())
  app.use(router)
  app.use(i18n) // 註冊 i18n
  app.mount('#app')
})
```

### Create Language Switcher Component

Create `src/components/layout/LanguageSwitcher.vue`:

```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()

const languages = [
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en-US', name: 'English' }
]

const switchLanguage = (lang: string) => {
  locale.value = lang
  localStorage.setItem('locale', lang)
}
</script>

<template>
  <div class="flex gap-2">
    <button
      v-for="lang in languages"
      :key="lang.code"
      type="button"
      :class="[
        'px-3 py-1 rounded text-sm transition-colors',
        locale === lang.code
          ? 'bg-blue-600 text-white'
          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
      ]"
      @click="switchLanguage(lang.code)"
    >
      {{ lang.name }}
    </button>
  </div>
</template>
```

## Step 8: Setup Mock Service Worker (MSW)

### Initialize MSW

```bash
# Initialize MSW in public directory
npx msw init public/ --save
```

### Create Mock Handlers

Create `src/services/mock/handlers.ts`:

```typescript
import { http, HttpResponse } from 'msw'

export const handlers = [
  // Auth
  http.post('/api/auth/login', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      data: {
        accessToken: 'mock-jwt-token',
        refreshToken: 'mock-refresh-token',
        user: {
          id: '1',
          username: body.username,
          displayName: 'Test User',
          role: 'admin'
        },
        expiresIn: 3600
      }
    })
  }),

  // Groups
  http.get('/api/groups', () => {
    return HttpResponse.json({
      data: [
        {
          id: '-1001234567890',
          name: 'Customer Support TW',
          memberCount: 156,
          isActive: true,
          categoryIds: ['cat-1']
        }
      ]
    })
  })
]
```

### Create Browser Worker

Create `src/services/mock/browser.ts`:

```typescript
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)
```

### Enable MSW in Development

Edit `src/main.ts`:

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'

async function enableMocking() {
  if (import.meta.env.MODE === 'development') {
    const { worker } = await import('./services/mock/browser')
    return worker.start({
      onUnhandledRequest: 'warn'
    })
  }
}

enableMocking().then(() => {
  const app = createApp(App)
  app.use(createPinia())
  app.use(router)
  app.mount('#app')
})
```

## Step 8: Generate TypeScript Types from OpenAPI

```bash
# Generate types from OpenAPI spec
npx openapi-typescript ../specs/001-tg-broadcast/contracts/api.yaml -o src/types/api.d.ts
```

Add script to `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview",
    "type-check": "vue-tsc --noEmit",
    "lint": "eslint . --ext .vue,.js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts --fix",
    "format": "prettier --write src/",
    "gen:types": "openapi-typescript ../specs/001-tg-broadcast/contracts/api.yaml -o src/types/api.d.ts"
  }
}
```

## Step 9: Configure ESLint and Prettier

### Prettier Configuration

Create `.prettierrc`:

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

Create `.prettierignore`:

```text
dist
node_modules
.nuxt
.output
.vite
coverage
public/mockServiceWorker.js
*.min.js
```

### ESLint Configuration (Vue 主流建議規範)

Create `.eslintrc.cjs`:

```javascript
/* eslint-env node */
module.exports = {
  root: true,
  extends: [
    'plugin:vue/vue3-strongly-recommended', // Vue 3 主流強烈建議規範
    'eslint:recommended',
    '@vue/eslint-config-typescript/recommended',
    '@vue/eslint-config-prettier/skip-formatting'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    // ===== Vue 主流建議規則 =====
    
    // 組件命名
    'vue/component-name-in-template-casing': ['error', 'PascalCase', {
      registeredComponentsOnly: false
    }],
    'vue/component-options-name-casing': ['error', 'PascalCase'],
    
    // 組件定義順序 (主流最佳實踐)
    'vue/component-api-style': ['error', ['script-setup']],
    'vue/block-order': ['error', {
      order: ['script', 'template', 'style']
    }],
    
    // Props 與 Emits
    'vue/require-prop-types': 'error',
    'vue/require-default-prop': 'warn',
    'vue/require-explicit-emits': 'error',
    'vue/prop-name-casing': ['error', 'camelCase'],
    
    // 模板語法
    'vue/no-v-html': 'warn',
    'vue/v-on-event-hyphenation': ['error', 'always'],
    'vue/attribute-hyphenation': ['error', 'always'],
    'vue/no-unused-vars': 'error',
    'vue/no-template-shadow': 'error',
    
    // Composition API 最佳實踐
    'vue/no-ref-as-operand': 'error',
    'vue/no-setup-props-destructure': 'error',
    
    // 可訪問性 (a11y)
    'vue/html-button-has-type': 'error',
    'vue/no-static-inline-styles': 'warn',
    
    // 允許單字組件名稱 (Login, Dashboard 等常見頁面)
    'vue/multi-word-component-names': ['error', {
      ignores: ['Login', 'Dashboard', 'Home', 'index']
    }],
    
    // ===== TypeScript 主流建議規則 =====
    
    '@typescript-eslint/no-unused-vars': ['error', { 
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      caughtErrorsIgnorePattern: '^_'
    }],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-non-null-assertion': 'warn',
    '@typescript-eslint/consistent-type-imports': ['error', {
      prefer: 'type-imports'
    }],
    
    // ===== 一般主流建議規則 =====
    
    'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
    'prefer-const': 'error',
    'no-var': 'error',
    'object-shorthand': ['error', 'always'],
    'prefer-template': 'error',
    'prefer-arrow-callback': 'error',
    'arrow-body-style': ['error', 'as-needed']
  },
  env: {
    node: true,
    browser: true,
    es2022: true
  }
}
```

Create `.eslintignore`:

```text
dist
node_modules
.nuxt
.output
.vite
coverage
public/mockServiceWorker.js
*.config.js
*.config.ts
```

## Step 10: Start Development Server

```bash
# Start dev server
pnpm dev

# Open browser at http://localhost:5173
```

You should see:

1. Vue welcome page
2. Console log: `[MSW] Mocking enabled.`
3. No errors in console

## Step 12: Create First Component (with i18n)

Create `src/views/LoginView.vue`:

```vue
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { useI18n } from 'vue-i18n'
import { z } from 'zod'
import axios from 'axios'
import { ref } from 'vue'
import LanguageSwitcher from '@/components/layout/LanguageSwitcher.vue'

const router = useRouter()
const { t } = useI18n()
const isLoading = ref(false)

// 定義驗證 schema (使用 i18n 錯誤訊息)
const loginSchema = toTypedSchema(
  z.object({
    username: z.string().min(3, t('validation.minLength', { min: 3 })),
    password: z.string().min(8, t('validation.minLength', { min: 8 }))
  })
)

const { handleSubmit, defineField, errors } = useForm({
  validationSchema: loginSchema
})

const [username, usernameAttrs] = defineField('username')
const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async (values) => {
  isLoading.value = true
  try {
    const response = await axios.post('/api/auth/login', values)
    console.log(t('auth.loginSuccess'), response.data)
    router.push('/dashboard')
  } catch (error) {
    console.error(t('auth.loginFailed'), error)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white p-8 rounded-lg shadow-md w-96">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">Telegram Broadcast</h1>
        <language-switcher />
      </div>
      <form @submit="onSubmit">
        <div class="mb-4">
          <label class="block text-sm font-medium mb-2">
            {{ t('auth.username') }}
          </label>
          <input
            v-model="username"
            v-bind="usernameAttrs"
            type="text"
            class="w-full px-3 py-2 border rounded-lg"
            :class="{ 'border-red-500': errors.username }"
          />
          <p v-if="errors.username" class="text-red-500 text-sm mt-1">
            {{ errors.username }}
          </p>
        </div>
        <div class="mb-6">
          <label class="block text-sm font-medium mb-2">
            {{ t('auth.password') }}
          </label>
          <input
            v-model="password"
            v-bind="passwordAttrs"
            type="password"
            class="w-full px-3 py-2 border rounded-lg"
            :class="{ 'border-red-500': errors.password }"
          />
          <p v-if="errors.password" class="text-red-500 text-sm mt-1">
            {{ errors.password }}
          </p>
        </div>
        <button
          type="submit"
          :disabled="isLoading"
          class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {{ isLoading ? t('auth.loggingIn') : t('auth.loginButton') }}
        </button>
      </form>
    </div>
  </div>
</template>
```

Update `src/router/index.ts`:

```typescript
import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue')
    }
  ]
})

export default router
```

## Verification Checklist

Before proceeding, verify:

- [ ] Node.js 版本為 20.x+ (`node -v`)
- [ ] pnpm 已安裝 (`pnpm -v`)
- [ ] `pnpm dev` starts without errors
- [ ] Browser console shows `[MSW] Mocking enabled`
- [ ] Login page displays at `http://localhost:5173`
- [ ] Clicking login button calls mock API (check Network tab)
- [ ] TypeScript strict mode enabled (no `any` types)
- [ ] ESLint 無錯誤 (`pnpm lint`)
- [ ] Prettier 正確格式化 (`pnpm format`)
- [ ] Tailwind CSS working (styles applied)
- [ ] i18n 語系切換功能正常 (繁體中文 ⇄ English)
- [ ] 驗證錯誤訊息依語系正確顯示

## Common Issues and Solutions

### Issue: MSW not intercepting requests

**Solution**: Check browser console for MSW initialization message. Ensure `public/mockServiceWorker.js` exists.

### Issue: TypeScript errors with OpenAPI types

**Solution**: Re-run `pnpm gen:types` after updating OpenAPI spec.

### Issue: Tailwind CSS not working

**Solution**: Ensure `main.css` is imported in `main.ts` and Tailwind directives are present.

### Issue: Path alias `@` not working

**Solution**: Check `vite.config.ts` and `tsconfig.json` have matching path configurations.

## Next Steps

1. Copy TypeScript interfaces from `data-model.md` to `src/types/models.ts`
2. Expand MSW handlers in `src/services/mock/handlers.ts`
3. Create Pinia stores (auth, groups, broadcasts, etc.)
4. Implement core feature pages (Broadcast, History, Groups)
5. Add shadcn/ui components as needed

## Development Workflow

```bash
# Daily workflow
pnpm dev              # Start dev server with MSW
pnpm type-check       # Check TypeScript errors
pnpm lint             # Lint and fix code
pnpm gen:types        # Regenerate API types (after spec changes)

# Before commit
pnpm format           # Format all files
pnpm type-check       # Ensure no type errors
pnpm lint             # Ensure no lint errors
```

## Resources

- [Vue 3 Documentation](https://vuejs.org/)
- [Pinia Documentation](https://pinia.vuejs.org/)
- [Vite Documentation](https://vitejs.dev/)
- [MSW Documentation](https://mswjs.io/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

## Support

如遇到問題,請檢查:

1. Node.js 版本是否為 20.x+ (`node -v`)
2. 所有套件是否正確安裝 (`pnpm install`)
3. OpenAPI spec 是否最新 (`pnpm gen:types`)
4. MSW service worker 是否正確初始化
5. ESLint 與 Prettier 設定檔是否正確
