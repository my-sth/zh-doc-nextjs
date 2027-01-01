---
title: "template.js"
slug: "docs/app/api-reference/file-conventions/template"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/template"
sourceHash: "a50a9809bff735f77e58c2810caa5a76ae37591c761566fe224abf1f8833802a"
---

**模板（template）** 文件与[布局（layout）](/zh-doc-nextjs/docs/app/getting-started/layouts-and-pages/#creating-a-layout)相似，都会包裹布局或页面。与跨路由保持存在并保留状态的布局不同，模板会被赋予一个唯一的 key，这意味着在导航时，其子客户端组件的状态会被重置。

当需要执行以下操作时，模板很有用：

- 在导航时重新同步 `useEffect`。
- 在导航时重置子客户端组件的状态，例如输入框的状态。
- 改变框架的默认行为。例如，布局中的 Suspense 边界只在首次加载时展示后备内容，而模板中的 Suspense 边界会在每次导航时都展示后备内容。

## 约定 {#convention}

可以通过从 `template.js` 文件默认导出一个 React 组件来定义模板。该组件应接受 `children` prop。

:::info[原文图示]
`template.js` 特殊文件。[查看官网原图（含明暗主题版本）](https://nextjs.org/docs/app/api-reference/file-conventions/template#convention)。
:::

```tsx filename="app/template.tsx" switcher
export default function Template({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>
}
```

```jsx filename="app/template.js" switcher
export default function Template({ children }) {
  return <div>{children}</div>
}
```

在嵌套关系上，`template.js` 渲染于布局及其子级之间。以下是简化后的输出：

```jsx filename="Output"
<Layout>
  {/* Note that the template is given a unique key. */}
  <Template key={routeParam}>{children}</Template>
</Layout>
```

在[组件层级结构](/zh-doc-nextjs/docs/app/getting-started/project-structure/#component-hierarchy)中，`template.js` 渲染在 `layout.js` 和 `error.js` 之间。它包裹 `error.js`、`loading.js`、`not-found.js` 和 `page.js`，但**不**包裹同一路由段中的 `layout.js`。

## Props {#props}

### `children`（必需） {#children-required}

模板接受 `children` prop。

```jsx filename="Output"
<Layout>
  {/* Note that the template is automatically given a unique key. */}
  <Template key={routeParam}>{children}</Template>
</Layout>
```

## 行为 {#behavior}

- **服务器组件**：默认情况下，模板是服务器组件。
- **导航时**：模板会在自身路由段层级接收一个唯一的 key。当该路由段（包括其动态参数）发生变化时，模板会重新挂载。更深层级路由段内部的导航不会使较高层级的模板重新挂载。搜索参数不会触发重新挂载。
- **状态重置**：在导航时，模板内部的所有客户端组件都会重置其状态。
- **Effect 重新运行**：随着组件重新挂载，`useEffect` 等 Effect 会重新同步。
- **DOM 重置**：模板内部的 DOM 元素会被完全重新创建。

### 导航和重新挂载时的模板行为 {#templates-during-navigation-and-remounting}

本节演示模板在导航过程中如何表现，逐步展示每次路由变化时哪些模板会重新挂载，以及背后的原因。

使用以下项目目录树：

```
app
├── about
│   ├── page.tsx
├── blog
│   ├── [slug]
│   │   └── page.tsx
│   ├── page.tsx
│   └── template.tsx
├── layout.tsx
├── page.tsx
└── template.tsx
```

从 `/` 开始时，React 树大致如下。

> 注意：示例中展示的 `key` 值仅用于说明，实际应用中的值可能有所不同。

```jsx filename="Output"
<RootLayout>
  {/* app/template.tsx */}
  <Template key="/">
    <Page />
  </Template>
</RootLayout>
```

导航到 `/about`（第一个路由段发生变化）时，根模板的 key 发生变化，根模板重新挂载：

```jsx filename="Output"
<RootLayout>
  {/* app/template.tsx */}
  <Template key="/about">
    <AboutPage />
  </Template>
</RootLayout>
```

导航到 `/blog`（第一个路由段发生变化）时，根模板的 key 发生变化、重新挂载，同时挂载 blog 层级的模板：

```jsx filename="Output"
<RootLayout>
  {/* app/template.tsx (root) */}
  <Template key="/blog">
    {/* app/blog/template.tsx */}
    <Template key="/blog">
      <BlogIndexPage />
    </Template>
  </Template>
</RootLayout>
```

在同一个首级路由段内导航到 `/blog/first-post`（子路由段发生变化）时，根模板的 key 不会变化，但 blog 层级模板的 key 会变化，因此该模板重新挂载：

```jsx filename="Output"
<RootLayout>
  {/* app/template.tsx (root) */}
  <Template key="/blog">
    {/* app/blog/template.tsx */}
    {/* remounts because the child segment at this level changed */}
    <Template key="/blog/first-post">
      <BlogPostPage slug="first-post" />
    </Template>
  </Template>
</RootLayout>
```

导航到 `/blog/second-post`（相同的首级路由段，不同的子路由段）时，根模板的 key 不会变化，但 blog 层级模板的 key 变化，因此该模板再次重新挂载：

```jsx filename="Output"
<RootLayout>
  {/* app/template.tsx (root) */}
  <Template key="/blog">
    {/* app/blog/template.tsx */}
    {/* remounts again due to changed child segment */}
    <Template key="/blog/second-post">
      <BlogPostPage slug="second-post" />
    </Template>
  </Template>
</RootLayout>
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v13.0.0` | 引入 `template`。 |
