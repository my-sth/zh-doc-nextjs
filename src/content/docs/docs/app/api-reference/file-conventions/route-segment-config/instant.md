---
title: "instant"
slug: "docs/app/api-reference/file-conventions/route-segment-config/instant"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant"
sourceHash: "7f1eb384356f8fcd7b477c9acbd9a792c9e3047602cf220fa2cdfba924eae6b3"
---

`instant` 路由段配置控制 Next.js 如何校验导航到该路由段时是否会立即显示 UI。

Next.js 使用预取来预加载当前页面中所有应用内链接的导航结果。但是，客户端数据获取或服务端的部分预渲染结果可能导致导航无法立即更新 UI。为帮助构建体感快速的导航，`instant` 允许你告知 Next.js 对经过该配置路由段的导航有什么预期。例如，可以指明导航到该路由段时应立即渲染 UI，无需等待外部加载的数据；也可以指明不要求导航立即完成。

当某个路由段被配置为要求即时 UI 时，Next.js 会指出应用中阻碍导航立即更新 UI 的任何代码。有关完整的操作流程，参见[即时导航指南](/zh-doc-nextjs/docs/app/guides/instant-navigation/)。

> **提示**：
>
> - 只有启用了 [`cacheComponents`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)，`instant` 导出项才有效。
> - `instant` 不能用于客户端组件，否则会抛出错误。
> - Next.js 在开发环境中不进行预取，因此导航的即时体验可能不及生产环境。校验反映的是启用预取的 `next start` 期间会发生的情况。

```tsx filename="layout.tsx | page.tsx" switcher
export const instant = true

export default function Page() {
  return <div>...</div>
}
```

```jsx filename="layout.js | page.js" switcher
export const instant = true

export default function Page() {
  return <div>...</div>
}
```

## 参考 {#reference}

该导出项接受：

- **`true`**：让路由段在全局配置的级别下启用校验（参见[配置默认校验行为](#configuring-validation-defaults)）。使用框架默认值时，校验只在开发环境运行，并在开发环境的错误浮层中显示错误。
- **`false`**：让路由段退出校验（参见[禁用 instant](#disabling-instant)）。
- **对象**：启用校验并传入附加选项。参见 [`level`](#level)。

### `level` {#level}

设置该路由段执行校验的严重级别。

```tsx filename="page.tsx"
export const instant = {
  level: 'warning',
}
```

- **`'warning'`**：仅在开发环境进行校验。错误会出现在开发环境浮层中；构建不受影响。

未来将支持在构建期间进行校验的级别。除非启用实验性校验模式，否则无需指定 level，因为目前唯一可用的级别是 `"warning"`。

省略 `level`（或使用 `instant = true`）时，路由段会按照全局配置的级别进行校验，参见[配置默认校验行为](#configuring-validation-defaults)。

### 禁用 instant {#disabling-instant}

在布局或页面上设置 `false`，表明导航到该路由段时允许阻塞。

当更深层的页面需要即时导航、而祖先不能做到时，这非常有用。例如，如果共享布局无法立即加载，但仍希望断言该布局下的页面可以即时导航，可以让页面设置 `instant = true`，而共享布局设置 `instant = false`。

```tsx filename="app/tabs/layout.tsx"
export const instant = false
```

```tsx filename="app/tabs/[tab]/page.tsx"
export const instant = true
```

从外部导航至某个标签页时，允许在布局处阻塞。标签页之间的导航会进行即时 UI 校验。

在布局上设置 `instant = false` 不会关闭所有子页面的导航校验。该共享布局下的页面之间仍会进行导航校验，包括默认参与校验的页面。要让某个子页面退出校验，请从该页面导出 `instant = false`。

无需仅仅因为即时页面的祖先执行了某些阻塞操作，就为它们添加 `false`。更高层的 `instant = true` 不会强制后代进行校验，祖先保持未配置也是可以的。只有当你将更深层的页面配置为即时导航，并需要让经过阻塞祖先的导航免于校验时，才应使用 `false`。

`instant = false` 控制的是即时导航校验。路由仍然使用预渲染与流式传输。参见[状态码](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/#status-codes)。

#### 客户端组件页面 {#client-component-pages}

`instant` 导出项不能用于[客户端组件](/zh-doc-nextjs/docs/app/api-reference/directives/use-client/)模块。如果页面包含 `'use client'` 指令，请将现有组件移入单独的文件，例如 `app/dashboard/dashboard.tsx`（或 `dashboard.js`），并将 `'use client'` 保留在该文件中。然后在导出 `instant = false` 的服务端组件页面中渲染它：

```tsx filename="app/dashboard/page.tsx" switcher
import Dashboard from './dashboard'

export const instant = false

export default function Page() {
  return <Dashboard />
}
```

```jsx filename="app/dashboard/page.js" switcher
import Dashboard from './dashboard'

export const instant = false

export default function Page() {
  return <Dashboard />
}
```

由页面负责校验配置，而 `Dashboard` 仍是客户端组件。请透传 `Dashboard` 使用的所有页面 props。

### 禁用静态 Shell 校验 {#disabling-static-shell-validation}

Cache Components 还会校验应用中的每个页面是否在预渲染时产生非空的静态 Shell。要让某个路由退出此项校验，请确保该路由树中最高层的 `instant` 配置为 `false`。对于静态 Shell 校验，较高层的 `false` 优先于更深层的任何 `true`。

在根布局设置 `false` 会禁用整个应用的静态 Shell 校验。请尽可能在低层设置 `false`，只设置到足以覆盖需要退出校验的路由的层级，使应用其余部分仍能继续校验。

## 校验如何工作 {#how-validation-works}

`instant` 会在路由中每个共享布局的边界处触发校验。校验会在开发期间（页面加载和 HMR 更新时）运行，并在开发错误浮层中显示错误。

每个错误都会指出可能阻塞导航的组件。通常的修复方式是用 `use cache` 缓存数据，或将其包裹在 `<Suspense>` 边界中。

## `instant` 与 `ensureStatic` 的区别 {#how-instant-differs-from-ensurestatic}

`instant` 校验导航是否立即显示 UI。[`ensureStatic`](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/) 要求选定的服务端渲染输出保持静态，而不是针对每次请求渲染。某个路由可能完全静态，但仍会阻塞导航，例如客户端组件在浏览器中加载数据时。

## 配置默认校验行为 {#configuring-validation-defaults}

默认情况下（`validationLevel: 'warning'`），使用 Cache Components 的应用在开发环境中会校验每个 Page 和 Default 路由段。`experimental.instantInsights.validationLevel` 配置可以调整这一行为，例如将校验限制在通过 `instant` 显式选择参与校验的路由段。

```js filename="next.config.js"
module.exports = {
  experimental: {
    instantInsights: {
      validationLevel: 'warning',
    },
  },
}
```

支持以下级别：

- **`'warning'`**（框架默认值）：每个 Page 和 Default 路由段都隐式参与警告级别的校验（仅开发环境）。
- **`'manual-warning'`**：仅对显式配置 `instant` 的路由段进行警告级别的校验（仅开发环境）。

在路由段上设置 `instant = false` 会使其完全退出校验。

> **提示**：
>
> - 在未来版本中，框架默认行为可能变更，让用户默认参与更高级别的校验。由于此功能仍处于实验阶段，此类更改不视为破坏性变更。若要固定特定行为，请显式设置 `validationLevel`。
> - 框架自动生成的错误路由（`/_global-error`、`/_not-found`）不会参与隐式校验。要校验它们，请使用 `instant` 显式启用。

## 检查加载状态 {#inspecting-loading-states}

启用 Cache Components 后即可使用 Navigation Inspector：

```js filename="next.config.js"
module.exports = {
  cacheComponents: true,
}
```

打开 Next.js DevTools 并选择 **Navigation Inspector**（导航检查器），然后打开 **Pause on navigations**（导航时暂停）。开关启用期间：

- 刷新页面，以在任何动态数据流入之前冻结为该路由生成的初始静态 UI。
- 点击链接，以冻结目标路由的预取 UI。

UI 冻结时，点击 **Resume**（继续）让当前导航完成。开关会保持开启，因此下一次刷新或点击链接也会暂停。使用完毕后将其关闭。请同时使用页面刷新和链接点击，检查首次访问和导航时加载状态是否符合预期。

## 测试即时导航 {#testing-instant-navigation}

使用 Cache Components 后，可以测试导航之后、动态内容流入之前立即可见的内容。`@next/playwright` 中的 `instant()` 辅助函数会暂停该内容，测试可以检查首次加载时的静态 Shell，或客户端导航时的预取 UI。

此辅助函数独立于路由选项 `export const instant`。有关配置和示例，参见[测试即时导航](/zh-doc-nextjs/docs/app/guides/testing/playwright/#testing-instant-navigations)。

## 已知问题：跨项目共享 Cookie {#known-issue-shared-cookie-across-projects}

DevTools 使用 `next-instant-navigation-testing` Cookie 来暂缓动态内容，并将页面冻结在即时 UI 状态。由于 Cookie 以域名而非端口为作用范围，当多个项目运行在同一个域名（通常为 `localhost`）上时，它们会共享该 Cookie，可能导致意外行为。在项目间切换时清除 Cookie 或关闭 Navigation Inspector 面板，以避免问题。

> **提示**：该功能稳定时，此问题将得到修复。

## TypeScript {#typescript}

```tsx
type InstantConfig =
  | true
  | false
  | {
      level?: 'warning'
    }

export const instant: InstantConfig = true
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | `instant` 导出项成为稳定功能，替代 `unstable_instant`（仅 Cache Components）。 |

## 后续步骤 {#next-steps}

了解如何在实践中使用即时导航。

- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)：了解如何组织应用以预取和预渲染更多内容，提供即时页面加载和客户端导航。
- [ensureStatic](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route-segment-config/ensureStatic/)：通过 ensureStatic 路由段配置要求选定的路由输出保持静态，而不是按请求渲染。
- [缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)：了解如何在 Next.js 中缓存数据和 UI。
- [重新验证](/zh-doc-nextjs/docs/app/getting-started/revalidating/)：了解如何通过基于时间和按需策略重新验证已缓存的数据。
- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何用 "use cache" 指令缓存 Next.js 应用中的数据。
