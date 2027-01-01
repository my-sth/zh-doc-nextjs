---
title: "在 Next.js 中配置 Playwright"
slug: "docs/app/guides/testing/playwright"
original: "https://nextjs.org/docs/app/guides/testing/playwright"
sourceHash: "35bd44454242b7c964dca0dcc957dad44a4b5909e9d1b7a6567102d96e3abe89"
---

Playwright 是一种测试框架，可通过统一 API 自动化操作 Chromium、Firefox 和 WebKit。你可以使用它编写**端到端（E2E）测试**。本指南将介绍如何在 Next.js 中配置 Playwright 并编写第一个测试。

## 快速开始 {#quickstart}

最快的入门方式是使用 `create-next-app` 与 [with-playwright 示例](https://github.com/vercel/next.js/tree/canary/examples/with-playwright)。这样会创建一个已完整配置 Playwright 的 Next.js 项目。

```bash package="pnpm"
pnpm create next-app --example with-playwright with-playwright-app
```

```bash package="npm"
npx create-next-app@latest --example with-playwright with-playwright-app
```

```bash package="yarn"
yarn create next-app --example with-playwright with-playwright-app
```

```bash package="bun"
bun create next-app --example with-playwright with-playwright-app
```

## 手动配置 {#manual-setup}

要安装 Playwright，请运行以下命令：

```bash package="pnpm"
pnpm create playwright
```

```bash package="npm"
npm init playwright
```

```bash package="yarn"
yarn create playwright
```

```bash package="bun"
bun create playwright
```

这个过程会通过一系列提示，引导你在项目中安装并配置 Playwright，包括添加 `playwright.config.ts` 文件。详细操作步骤请参见 [Playwright 安装指南](https://playwright.dev/docs/intro#installation)。

## 编写第一个 Playwright E2E 测试 {#creating-your-first-playwright-e2e-test}

创建两个新的 Next.js 页面：

```tsx filename="app/page.tsx"
import Link from 'next/link'

export default function Page() {
  return (
    <div>
      <h1>Home</h1>
      <Link href="/about">About</Link>
    </div>
  )
}
```

```tsx filename="app/about/page.tsx"
import Link from 'next/link'

export default function Page() {
  return (
    <div>
      <h1>About</h1>
      <Link href="/">Home</Link>
    </div>
  )
}
```

然后，添加一个测试，验证导航是否正常工作：

```ts filename="tests/example.spec.ts"
import { test, expect } from '@playwright/test'

test('should navigate to the about page', async ({ page }) => {
  // Start from the index page (the baseURL is set via the webServer in the playwright.config.ts)
  await page.goto('http://localhost:3000/')
  // Find an element with the text 'About' and click on it
  await page.getByRole('link', { name: 'About' }).click()
  // The new URL should be "/about" (baseURL is used there)
  await expect(page).toHaveURL('http://localhost:3000/about')
  // The new page should contain an h1 with "About"
  await expect(page.getByRole('heading', { level: 1 })).toContainText('About')
})
```

> **提示：** 如果在 `playwright.config.ts` [配置文件](https://playwright.dev/docs/test-configuration)中添加 [`"baseURL": "http://localhost:3000"`](https://playwright.dev/docs/api/class-testoptions#test-options-base-url)，就可以使用 `page.goto("/")` 代替 `page.goto("http://localhost:3000/")`。

### 测试由 Cache Components 保留的路由 {#testing-routes-preserved-by-cache-components}

启用 Cache Components 后，客户端导航会将此前的页面保留在 DOM 中，但将其隐藏。测试的定位器可能同时匹配可见路由和隐藏路由中的元素。请使用考虑元素可见性的定位器。参见[测试保留的 UI](/zh-doc-nextjs/docs/app/guides/preserving-ui-state/#testing)，了解示例及定位器行为。

### 运行 Playwright 测试 {#running-your-playwright-tests}

Playwright 会使用 Chromium、Firefox 和 WebKit 三种浏览器模拟用户在应用中导航，因此需要 Next.js 服务器处于运行状态。我们建议针对生产代码运行测试，使测试环境更接近应用的真实运行表现。

运行 `npm run build` 和 `npm run start`，然后在另一个终端窗口执行 `npx playwright test`，运行 Playwright 测试。

> **提示：** 你也可以使用 [`webServer`](https://playwright.dev/docs/test-webserver/) 功能，让 Playwright 启动开发服务器并等待其完全可用。

#### 测试独立输出 {#testing-standalone-output}

使用 `output: 'standalone'` 时，运行 `npm run build` 并[将静态资源复制到 standalone 文件夹](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/output/#running-standalone-output)。然后使用以下配置运行 `npx playwright test`，对生成的服务器进行测试：

```ts filename="playwright.config.ts"
import { defineConfig } from '@playwright/test'

const baseURL = 'http://localhost:3000'

export default defineConfig({
  webServer: {
    command: 'node .next/standalone/server.js',
    env: { HOSTNAME: 'localhost', PORT: '3000' },
    url: baseURL,
  },
  use: { baseURL },
})
```

### 在持续集成（CI）中运行 Playwright {#running-playwright-on-continuous-integration-ci}

Playwright 默认以[无头模式](https://playwright.dev/docs/ci#running-headed)运行测试。要安装 Playwright 所需的全部依赖，请运行 `npx playwright install-deps`。

以下资源可帮助你进一步了解 Playwright 和持续集成：

- [Next.js 的 Playwright 示例](https://github.com/vercel/next.js/tree/canary/examples/with-playwright)
- [在你的 CI 服务中使用 Playwright](https://playwright.dev/docs/ci)
- [Playwright Discord](https://discord.com/invite/playwright-807756831384403968)

## 测试即时导航 {#testing-instant-navigations}

如果使用 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，`@next/playwright` 提供的 `instant()` 辅助函数可让你断言导航刚完成、动态内容尚未流式到达时哪些内容可见。该辅助函数属于实验性功能。

> **提示：** 回调测试的 UI 与在[导航检查器](/zh-doc-nextjs/docs/app/guides/instant-navigation/#visualize-loading-states-with-the-nextjs-devtools)中使用 **Pause on navigations** 所检查的 UI 相同。回调执行完毕后，`instant()` 解除暂停，就像点击 **Resume** 一样。

### 安装辅助函数 {#installing-the-helper}

将辅助函数添加到执行 Playwright 检查的包中：

```bash package="pnpm"
pnpm add -D @next/playwright
```

```bash package="npm"
npm install -D @next/playwright
```

```bash package="yarn"
yarn add -D @next/playwright
```

```bash package="bun"
bun add -D @next/playwright
```

启用 Cache Components 后，你可以在 `next dev` 中直接使用此辅助函数，无需额外配置。在 `next build` 和 `next start` 中使用时，请按[生产构建](#production-builds)所示启用测试 API。

你也可以在独立脚本中，将来自 `playwright` 或 `playwright-core` 的 `Page` 传入 `instant()`。`@playwright/test` 测试运行器不是必需的。

### 首次页面加载 {#initial-page-loads}

首次加载或重新加载页面时，`instant()` 可让你在动态服务端内容保持暂停的情况下，测试路由的静态外壳：

```ts filename="e2e/initial-load.test.ts" highlight={5-15}
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('shows the initial shell', async ({ page, baseURL }) => {
  await instant(
    page,
    async () => {
      await page.goto('/dashboard')
      await expect(
        page.getByRole('heading', { name: 'Dashboard' })
      ).toBeVisible()
    },
    { baseURL }
  )
})
```

传入 Playwright 已配置的 `baseURL`，让辅助函数能在 `page.goto()` 之前设置暂停。在回调中断言静态内容和加载状态。`instant()` 返回后，动态内容可以流式传入，此时可对完整页面进行断言。

### 客户端导航 {#client-navigations}

客户端导航时，`instant()` 可让你测试目标页面已预取的 UI。在回调内点击链接：

```ts filename="e2e/navigation.test.ts" highlight={7-11}
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('shows the dashboard shell', async ({ page }) => {
  await page.goto('/')

  await instant(page, async () => {
    await page.getByRole('link', { name: 'Dashboard' }).click()
    await page.waitForURL((url) => url.pathname === '/dashboard')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  })
})
```

根据链接的[预取配置](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，预取的 UI 可能包含比初始静态外壳更多的内容。如果页面的全部内容均已缓存或预取，就可以在回调内对整个页面进行断言。待 `instant()` 返回后，再检查剩余的动态内容。

在对目标页面的 UI 进行断言前，先等待目标 URL。否则，导航完成前，共用的选择器可能匹配到来源页面。如果动态内容暂停时目标页面无法出现，等待 URL 的操作会超时，测试随之失败。

Cache Components 可以将此前的页面保留在 DOM 中并隐藏。使用默认排除隐藏元素的 `getByRole`，或使用 `.filter({ visible: true })` 筛选其他定位器。参见[测试保留的 UI](/zh-doc-nextjs/docs/app/guides/preserving-ui-state/#testing)。

### 生产构建 {#production-builds}

使用 Cache Components 时，测试 API 在 `next dev` 中自动可用。若要测试生产构建，请仅为测试服务器启用 [`experimental.exposeTestingApiInProductionBuild`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/exposeTestingApiInProductionBuild/)：

```ts filename="next.config.ts" switcher highlight={3,8}
import type { NextConfig } from 'next'

const exposeTestingApi = process.env.EXPOSE_TESTING_API === '1'

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher highlight={1,7}
const exposeTestingApi = process.env.EXPOSE_TESTING_API === '1'

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  experimental: {
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },
}

module.exports = nextConfig
```

构建并启动测试服务器时，设置 `EXPOSE_TESTING_API=1`。

```bash filename="Terminal"
EXPOSE_TESTING_API=1 pnpm build
EXPOSE_TESTING_API=1 pnpm start
```

面向用户的生产部署应保持此选项关闭。

### 参数 {#parameters}

```ts
function instant<T>(
  page: Page,
  callback: () => Promise<T>,
  options?: { baseURL?: string }
): Promise<T>
```

| 参数 | 说明 |
| --- | --- |
| `page` | 要进行导航并检查的 Playwright 页面。 |
| `callback` | 包含导航操作和断言的异步函数。在其执行完毕前，动态服务端内容保持暂停。 |
| `options.baseURL` | 应用 URL。首次页面加载前必需；加载页面之后，默认使用 `page.url()`。 |

返回的 Promise 会以回调结果兑现，或者以回调中的错误拒绝。回调完成时，辅助函数会解除暂停，即使断言失败也会如此。

### 开发环境中的请求拦截 {#request-interception-in-development}

Playwright 允许通过 [`page.route()`](https://playwright.dev/docs/api/class-page#page-route) 或 [`browserContext.route()`](https://playwright.dev/docs/api/class-browsercontext#browser-context-route) 拦截网络请求。例如，测试可延迟响应以检查加载状态，或返回错误以了解页面如何处理失败的请求。

注册任一处理器都会禁用浏览器的 HTTP 缓存，即使没有请求匹配。此时 Chromium 会在请求中发送 `Cache-Control: no-cache`，包括首次页面加载。当 `next dev` 收到该请求头时，它会[绕过服务端缓存](https://nextjs.org/docs/messages/cache-bypass-in-dev)并为该请求跳过[即时导航校验](https://nextjs.org/docs/messages/instant-navigation-validation)。因此，测试可能在导航存在阻塞却未报告的情况下通过。

- **检查导航期间的加载状态**：不要延迟请求，而是将页面加载或链接点击放入 [`instant()`](#testing-instant-navigations) 中。先在回调内断言加载中的 UI，再在回调返回后检查完成的页面。[即时导航指南](/zh-doc-nextjs/docs/app/guides/instant-navigation/#prevent-regressions-with-e2e-tests)展示了两种导航的示例。
- **模拟请求失败**：保留路由处理器。若要验证前往同一页面的导航，请在没有请求拦截的新浏览器上下文中打开它。如果路由发生阻塞，浏览器或 `next dev` 终端会显示[导致阻塞的原因](/zh-doc-nextjs/docs/app/guides/instant-navigation/#fixing-a-navigation-that-blocks)。

### 限制 {#limitations}

- 如果路由没有静态外壳，`instant()` 无法展示它，此时 Next.js 会解除暂停。在 `next dev` 中不使用 `instant()` 打开该路由，即可查看阻塞原因。参见[修复阻塞的导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/#fixing-a-navigation-that-blocks)。
- 这些测试假设缓存已经预热，检查哪些 UI 能在动态服务端内容到达之前渲染。它们不测量冷缓存加载时间或预取延迟。
- 暂停作用于整个浏览器上下文。在同一上下文中嵌套或并发调用 `instant()` 会抛出错误。并发测试请使用不同的上下文。
- 暂停会阻止动态服务端内容到达，但允许 hydration（激活）继续进行。不依赖这些内容的客户端组件在断言执行时可能已经可见。
- 暂停使用 Cookie，其作用域是主机名而不是端口。避免在同一浏览器上下文中对同一主机名上的不同应用使用该功能。

### 搜索参数更新 {#search-parameter-updates}

仅修改搜索参数会更新现有页面。如果更新因未预取的数据而挂起，React 可以保持此前的内容可见，而不是显示后备 UI。

`instant()` 会将这些数据保留到回调完成之后。因此，在回调中等待更新后的 URL 或内容可能会超时，即使正常导航可以工作。如果保留原内容正是预期体验，应测试[等待状态反馈](/zh-doc-nextjs/docs/app/guides/interactive-apps/#step-3-filter-with-pending-feedback)和未暂停时完成的更新。如果所需内容已经可用，搜索参数更新仍然可以是即时的。

## 相关资源

进一步了解如何测试即时导航。

- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)：了解如何组织应用结构，预取和预渲染更多内容，从而实现即时页面加载和客户端导航。
