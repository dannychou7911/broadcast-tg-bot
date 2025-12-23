# Quickstart Guide: Frontend Development

**Last Updated**: 2025-12-23
**Target**: Frontend-First Development with Mock Service

## Prerequisites

### Required Software

- **Node.js**: v18.x or later (LTS recommended)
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
nvm install 18
nvm use 18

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
nvm install 18
nvm use 18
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

# Create initial files
touch services/api.ts
touch services/mock/handlers.ts
touch services/mock/data.ts
touch services/mock/browser.ts
touch types/models.ts
touch types/api.ts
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

## Step 7: Setup Mock Service Worker (MSW)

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

Create `.prettierrc`:

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100,
  "tabWidth": 2
}
```

Create `.eslintrc.cjs`:

```javascript
module.exports = {
  root: true,
  extends: [
    'plugin:vue/vue3-recommended',
    'eslint:recommended',
    '@vue/eslint-config-typescript',
    '@vue/eslint-config-prettier'
  ],
  parserOptions: {
    ecmaVersion: 'latest'
  },
  rules: {
    'vue/multi-word-component-names': 'off'
  }
}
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

## Step 11: Create First Component

Create `src/views/LoginView.vue`:

```vue
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import axios from 'axios'
import { ref } from 'vue'

const router = useRouter()
const isLoading = ref(false)

// 定義驗證 schema
const loginSchema = toTypedSchema(
  z.object({
    username: z.string().min(3, '使用者名稱至少 3 字元'),
    password: z.string().min(8, '密碼至少 8 字元')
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
    console.log('Login success:', response.data)
    router.push('/dashboard')
  } catch (error) {
    console.error('Login failed:', error)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white p-8 rounded-lg shadow-md w-96">
      <h1 class="text-2xl font-bold mb-6">Telegram Broadcast</h1>
      <form @submit="onSubmit">
        <div class="mb-4">
          <label class="block text-sm font-medium mb-2">使用者名稱</label>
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
          <label class="block text-sm font-medium mb-2">密碼</label>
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
          {{ isLoading ? '登入中...' : '登入' }}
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

- [ ] `pnpm dev` starts without errors
- [ ] Browser console shows `[MSW] Mocking enabled`
- [ ] Login page displays at `http://localhost:5173`
- [ ] Clicking login button calls mock API (check Network tab)
- [ ] TypeScript strict mode enabled (no `any` types)
- [ ] ESLint and Prettier configured
- [ ] Tailwind CSS working (styles applied)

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

1. Node.js 版本是否為 18.x+
2. 所有套件是否正確安裝 (`pnpm install`)
3. OpenAPI spec 是否最新 (`pnpm gen:types`)
4. MSW service worker 是否正確初始化
