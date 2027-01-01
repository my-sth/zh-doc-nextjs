---
title: "如何使用 Next.js 构建渐进式 Web 应用（PWA）"
slug: "docs/app/guides/progressive-web-apps"
original: "https://nextjs.org/docs/app/guides/progressive-web-apps"
sourceHash: "14891001948b2b30c8fec3471be085c1c9742fb6a53088c843af4a526e9f96d7"
---

渐进式 Web 应用（Progressive Web Application，PWA）兼具 Web 应用的覆盖范围和易访问性，以及原生移动应用的功能和用户体验。借助 Next.js，可以构建跨平台、流畅且接近原生应用体验的 PWA，而无需维护多个代码库，也无需经过应用商店审核。

PWA 允许你：

- 即时部署更新，而无需等待应用商店审核
- 使用单一代码库创建跨平台应用
- 提供类似原生应用的功能，例如安装到主屏幕和推送通知

## 使用 Next.js 创建 PWA {#creating-a-pwa-with-nextjs}

### 1. 创建 Web App Manifest {#creating-the-web-app-manifest}

Next.js 的 App Router 内置对创建 [Web App Manifest](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/manifest/) 的支持。你可以创建静态或动态的 Manifest 文件：

例如，创建 `app/manifest.ts` 或 `app/manifest.json` 文件：

```tsx filename="app/manifest.ts" switcher
import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Next.js PWA',
    short_name: 'NextPWA',
    description: 'A Progressive Web App built with Next.js',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
```

```jsx filename="app/manifest.js" switcher
export default function manifest() {
  return {
    name: 'Next.js PWA',
    short_name: 'NextPWA',
    description: 'A Progressive Web App built with Next.js',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
```

这个文件应包含名称、图标，以及它作为图标在用户设备上应如何显示等信息。这将允许用户将 PWA 安装到主屏幕，提供类似原生应用的体验。

可以使用 [favicon 生成器](https://realfavicongenerator.net/)等工具创建各种图标，并将生成的文件放入 `public/` 目录中。

### 2. 实现 Web 推送通知 {#implementing-web-push-notifications}

所有现代浏览器都支持 Web 推送通知，包括：

- iOS 16.4 及以上版本（需要将应用安装到主屏幕）
- macOS 13 及以上版本中的 Safari 16
- 基于 Chromium 的浏览器
- Firefox

这使得 PWA 成为原生应用的可行替代方案。值得注意的是，你无需支持离线使用就可以触发安装提示。

Web 推送通知让你能够在用户未主动使用应用时，重新吸引用户参与。下面展示如何在 Next.js 应用中实现这一功能。

首先，在 `app/page.tsx` 中创建主页面组件。我们会将其拆分为几个较小的部分，便于理解。先添加需要的部分导入项和辅助函数。此时引用的 Server Actions 尚未存在也没有问题：

```tsx switcher
'use client'

import { useState, useEffect } from 'react'
import { subscribeUser, unsubscribeUser, sendNotification } from './actions'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}
```

```jsx switcher
'use client'

import { useState, useEffect } from 'react'
import { subscribeUser, unsubscribeUser, sendNotification } from './actions'

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}
```

接着添加一个组件，用于管理订阅、取消订阅以及发送推送通知。

```tsx switcher
function PushNotificationManager() {
  const [isSupported, setIsSupported] = useState(false)
  const [subscription, setSubscription] = useState<PushSubscription | null>(
    null
  )
  const [message, setMessage] = useState('')

  useEffect(() => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setIsSupported(true)
      registerServiceWorker()
    }
  }, [])

  async function registerServiceWorker() {
    const registration = await navigator.serviceWorker.register(
      new URL('../lib/service-worker.js', import.meta.url),
      {
        scope: '/',
        updateViaCache: 'none',
      }
    )
    const sub = await registration.pushManager.getSubscription()
    setSubscription(sub)
  }

  async function subscribeToPush() {
    const registration = await navigator.serviceWorker.ready
    const sub = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
      ),
    })
    setSubscription(sub)
    const serializedSub = JSON.parse(JSON.stringify(sub))
    await subscribeUser(serializedSub)
  }

  async function unsubscribeFromPush() {
    await subscription?.unsubscribe()
    setSubscription(null)
    await unsubscribeUser()
  }

  async function sendTestNotification() {
    if (subscription) {
      await sendNotification(message)
      setMessage('')
    }
  }

  if (!isSupported) {
    return <p>Push notifications are not supported in this browser.</p>
  }

  return (
    <div>
      <h3>Push Notifications</h3>
      {subscription ? (
        <>
          <p>You are subscribed to push notifications.</p>
          <button onClick={unsubscribeFromPush}>Unsubscribe</button>
          <input
            type="text"
            placeholder="Enter notification message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button onClick={sendTestNotification}>Send Test</button>
        </>
      ) : (
        <>
          <p>You are not subscribed to push notifications.</p>
          <button onClick={subscribeToPush}>Subscribe</button>
        </>
      )}
    </div>
  )
}
```

```jsx switcher
function PushNotificationManager() {
  const [isSupported, setIsSupported] = useState(false)
  const [subscription, setSubscription] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setIsSupported(true)
      registerServiceWorker()
    }
  }, [])

  async function registerServiceWorker() {
    const registration = await navigator.serviceWorker.register(
      new URL('../lib/service-worker.js', import.meta.url),
      {
        scope: '/',
        updateViaCache: 'none',
      }
    )
    const sub = await registration.pushManager.getSubscription()
    setSubscription(sub)
  }

  async function subscribeToPush() {
    const registration = await navigator.serviceWorker.ready
    const sub = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      ),
    })
    setSubscription(sub)
    const serializedSub = JSON.parse(JSON.stringify(sub))
    await subscribeUser(serializedSub)
  }

  async function unsubscribeFromPush() {
    await subscription?.unsubscribe()
    setSubscription(null)
    await unsubscribeUser()
  }

  async function sendTestNotification() {
    if (subscription) {
      await sendNotification(message)
      setMessage('')
    }
  }

  if (!isSupported) {
    return <p>Push notifications are not supported in this browser.</p>
  }

  return (
    <div>
      <h3>Push Notifications</h3>
      {subscription ? (
        <>
          <p>You are subscribed to push notifications.</p>
          <button onClick={unsubscribeFromPush}>Unsubscribe</button>
          <input
            type="text"
            placeholder="Enter notification message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button onClick={sendTestNotification}>Send Test</button>
        </>
      ) : (
        <>
          <p>You are not subscribed to push notifications.</p>
          <button onClick={subscribeToPush}>Subscribe</button>
        </>
      )}
    </div>
  )
}
```

最后创建一个组件，在 iOS 设备上显示提示，引导用户将应用安装到主屏幕；仅在应用尚未安装时显示。

```tsx switcher
function InstallPrompt() {
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    setIsIOS(
      /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    )

    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches)
  }, [])

  if (isStandalone) {
    return null // Don't show install button if already installed
  }

  return (
    <div>
      <h3>Install App</h3>
      <button>Add to Home Screen</button>
      {isIOS && (
        <p>
          To install this app on your iOS device, tap the share button
          <span role="img" aria-label="share icon">
            {' '}
            ⎋{' '}
          </span>
          and then "Add to Home Screen"
          <span role="img" aria-label="plus icon">
            {' '}
            ➕{' '}
          </span>
          .
        </p>
      )}
    </div>
  )
}

export default function Page() {
  return (
    <div>
      <PushNotificationManager />
      <InstallPrompt />
    </div>
  )
}
```

```jsx switcher
function InstallPrompt() {
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream)

    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches)
  }, [])

  if (isStandalone) {
    return null // Don't show install button if already installed
  }

  return (
    <div>
      <h3>Install App</h3>
      <button>Add to Home Screen</button>
      {isIOS && (
        <p>
          To install this app on your iOS device, tap the share button
          <span role="img" aria-label="share icon">
            {' '}
            ⎋{' '}
          </span>
          and then "Add to Home Screen"
          <span role="img" aria-label="plus icon">
            {' '}
            ➕{' '}
          </span>
          .
        </p>
      )}
    </div>
  )
}

export default function Page() {
  return (
    <div>
      <PushNotificationManager />
      <InstallPrompt />
    </div>
  )
}
```

现在创建该文件调用的 Server Actions。

### 3. 实现 Server Actions {#implementing-server-actions}

在 `app/actions.ts` 创建一个新的文件来存放 Action。该文件将负责创建订阅、删除订阅和发送通知。

```tsx filename="app/actions.ts" switcher
'use server'

import webpush from 'web-push'

webpush.setVapidDetails(
  '<mailto:your-email@example.com>',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

let subscription: PushSubscription | null = null

export async function subscribeUser(sub: PushSubscription) {
  subscription = sub
  // In a production environment, you would want to store the subscription in a database
  // For example: await db.subscriptions.create({ data: sub })
  return { success: true }
}

export async function unsubscribeUser() {
  subscription = null
  // In a production environment, you would want to remove the subscription from the database
  // For example: await db.subscriptions.delete({ where: { ... } })
  return { success: true }
}

export async function sendNotification(message: string) {
  if (!subscription) {
    throw new Error('No subscription available')
  }

  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: 'Test Notification',
        body: message,
        icon: '/icon.png',
      })
    )
    return { success: true }
  } catch (error) {
    console.error('Error sending push notification:', error)
    return { success: false, error: 'Failed to send notification' }
  }
}
```

```jsx filename="app/actions.js" switcher
'use server'

import webpush from 'web-push'

webpush.setVapidDetails(
  '<mailto:your-email@example.com>',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
)

let subscription = null

export async function subscribeUser(sub) {
  subscription = sub
  // In a production environment, you would want to store the subscription in a database
  // For example: await db.subscriptions.create({ data: sub })
  return { success: true }
}

export async function unsubscribeUser() {
  subscription = null
  // In a production environment, you would want to remove the subscription from the database
  // For example: await db.subscriptions.delete({ where: { ... } })
  return { success: true }
}

export async function sendNotification(message) {
  if (!subscription) {
    throw new Error('No subscription available')
  }

  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: 'Test Notification',
        body: message,
        icon: '/icon.png',
      })
    )
    return { success: true }
  } catch (error) {
    console.error('Error sending push notification:', error)
    return { success: false, error: 'Failed to send notification' }
  }
}
```

发送通知将由我们在第 5 步创建的 Service Worker 处理。

在生产环境下，应将订阅保存在数据库中，使订阅在服务端重启后仍能保留，并能够管理多个用户的订阅。

### 4. 生成 VAPID 密钥 {#generating-vapid-keys}

要使用 Web Push API，需要生成 [VAPID](https://vapidkeys.com/) 密钥。最简单的方法是直接使用 web-push CLI：

首先，全局安装 web-push：

```bash package="pnpm"
pnpm add -g web-push
```

```bash package="npm"
npm install -g web-push
```

```bash package="yarn"
yarn global add web-push
```

```bash package="bun"
bun add -g web-push
```

执行下面的命令生成 VAPID 密钥：

```bash filename="Terminal"
web-push generate-vapid-keys
```

复制输出，并将密钥粘贴到 `.env` 文件中：

```
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key_here
VAPID_PRIVATE_KEY=your_private_key_here
```

### 5. 创建 Service Worker {#creating-a-service-worker}

为 Service Worker 创建 `lib/service-worker.js` 文件：

```js filename="lib/service-worker.js"
self.addEventListener('push', function (event) {
  if (event.data) {
    const data = event.data.json()
    const options = {
      body: data.body,
      icon: data.icon || '/icon.png',
      badge: '/badge.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: '2',
      },
    }
    event.waitUntil(self.registration.showNotification(data.title, options))
  }
})

self.addEventListener('notificationclick', function (event) {
  console.log('Notification click received.')
  event.notification.close()
  event.waitUntil(clients.openWindow('<https://your-website.com>'))
})
```

该 Service Worker 支持自定义图片和通知。它处理传入的推送事件以及通知点击事件。

- 可以使用 `icon` 和 `badge` 属性为通知设置自定义图标。
- 可以调整 `vibrate` 模式，在支持振动的设备上创建自定义振动提醒。
- 可以使用 `data` 属性为通知附加额外数据。

请记得充分测试 Service Worker，确保它在不同设备和浏览器上都能按预期工作。此外，记得将 `notificationclick` 事件监听器中的 `'https://your-website.com'` 链接更新为你应用的正确 URL。

### 6. 添加到主屏幕 {#adding-to-home-screen}

第 2 步中定义的 `InstallPrompt` 组件会在 iOS 设备上显示提示，引导用户将应用安装到主屏幕。

为了确保应用可以安装到移动设备的主屏幕，必须满足以下条件：

1. 有效的 Web App Manifest（第 1 步中创建）。
2. 网站通过 HTTPS 提供服务。

满足这些条件时，现代浏览器会自动向用户显示安装提示。可以使用 [`beforeinstallprompt`](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event) 提供自定义安装按钮，但我们不推荐这样做，因为它并不支持所有浏览器和平台（在 iOS Safari 上无效）。

### 7. 在本地测试 {#testing-locally}

为了确保可以在本地看到通知，请确认：

- [使用 HTTPS 在本地运行](/zh-doc-nextjs/docs/app/api-reference/cli/next/#using-https-during-development)
  - 使用 `next dev --experimental-https` 进行测试
- 浏览器（Chrome、Safari、Firefox）已启用通知
  - 在本地出现提示时，授予通知权限
  - 确认没有在浏览器全局禁用通知
  - 如果仍然看不到通知，尝试使用其他浏览器进行调试

### 8. 保护应用安全 {#securing-your-application}

安全是任何 Web 应用的重要方面，尤其是 PWA。Next.js 允许使用 `next.config.js` 文件配置安全响应头。例如：

```js filename="next.config.js"
module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ]
  },
}
```

下面逐项了解这些选项：

1. 全局响应头（应用于所有路由）：
   1. `X-Content-Type-Options: nosniff`：阻止 MIME 类型嗅探，降低恶意文件上传的风险。
   2. `X-Frame-Options: DENY`：阻止站点嵌入 iframe，防范点击劫持攻击。
   3. `Referrer-Policy: strict-origin-when-cross-origin`：控制请求携带多少来源信息，兼顾安全和功能。
2. Service Worker 专用响应头：
   1. `Content-Type: application/javascript; charset=utf-8`：确保 Service Worker 被正确解析为 JavaScript。
   2. `Cache-Control: no-cache, no-store, must-revalidate`：防止 Service Worker 被缓存，确保用户始终获取最新版本。
   3. `Content-Security-Policy: default-src 'self'; script-src 'self'`：为 Service Worker 实施严格的内容安全策略，仅允许来自同一源的脚本。

进一步了解如何在 Next.js 中定义[内容安全策略](/zh-doc-nextjs/docs/app/guides/content-security-policy/)。

## 扩展 PWA {#extending-your-pwa}

1. **探索 PWA 能力：** PWA 可以借助各种 Web API 提供更高级的功能。考虑探索后台同步、周期性后台同步、File System Access API 等功能来增强应用。如需灵感和有关 PWA 能力的最新信息，可以参考 [What PWA Can Do Today](https://whatpwacando.today/) 等资源。
2. **静态导出：** 如果应用要求不运行服务端，而是使用静态导出的文件，可以更新 Next.js 配置以实现这一改变。参阅 [Next.js 静态导出文档](/zh-doc-nextjs/docs/app/guides/static-exports/)了解更多信息。不过，需要从 Server Actions 改为调用外部 API，并将已定义的响应头移至代理服务器配置。
3. **离线支持：** Next.js 提供实验性的 [`useOffline`](/zh-doc-nextjs/docs/app/api-reference/functions/use-offline/) Hook 及配套 [`experimental.useOffline`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/useOffline/) 配置，用于感知网络连接状态的 UI，以及自动重试失败的导航和 Server Action 请求。若要实现基于 Service Worker 的完整离线缓存，[Serwist](https://github.com/serwist/serwist) 是一种选择，它提供了 Next.js 与 [Turbopack](https://github.com/serwist/serwist/tree/main/examples/next-turbo-basic) 和 [webpack](https://github.com/serwist/serwist/tree/main/examples/next-basic) 的集成示例。
4. **安全注意事项：** 确保 Service Worker 得到妥善保护。这包括使用 HTTPS、验证推送消息的来源以及实施适当的错误处理。
5. **用户体验：** 考虑采用渐进增强技术，确保即使用户浏览器不支持某些 PWA 功能，应用仍能正常运行。

**相关参考文档。**

- [manifest.json](/zh-doc-nextjs/docs/app/api-reference/file-conventions/metadata/manifest/)：manifest.json 文件的 API 参考。
