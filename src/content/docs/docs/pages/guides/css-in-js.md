---
title: "如何使用 CSS-in-JS 库"
slug: "docs/pages/guides/css-in-js"
original: "https://nextjs.org/docs/pages/guides/css-in-js"
sourceHash: "e7aa23101805b37319837572694ecfab1a0d57767bf70b2448a177c4edad4380"
---

:::details[示例]

- [Styled JSX](https://github.com/vercel/next.js/tree/canary/examples/with-styled-jsx)
- [Styled Components](https://github.com/vercel/next.js/tree/canary/examples/with-styled-components)
- [Emotion](https://github.com/vercel/next.js/tree/canary/examples/with-emotion)
- [Linaria](https://github.com/vercel/next.js/tree/canary/examples/with-linaria)
- [Fela](https://github.com/vercel/next.js/tree/canary/examples/with-fela)

:::

可以使用任何已有的 CSS-in-JS 方案。最简单的是内联样式：

```jsx
function HiThere() {
  return <p style={{ color: 'red' }}>hi there</p>
}

export default HiThere
```

我们内置 [styled-jsx](https://github.com/vercel/styled-jsx)，以支持隔离的局部作用域 CSS。其目标是支持类似 Web Components 的 "shadow CSS"，而遗憾的是，后者[不支持服务端渲染且仅适用于 JavaScript](https://github.com/w3c/webcomponents/issues/71)。

其他流行的 CSS-in-JS 方案（例如 Styled Components）请参阅上面的示例。

使用 `styled-jsx` 的组件如下所示：

```jsx
function HelloWorld() {
  return (
    <div>
      Hello world
      <p>scoped!</p>
      <style jsx>{`
        p {
          color: blue;
        }
        div {
          background: red;
        }
        @media (max-width: 600px) {
          div {
            background: blue;
          }
        }
      `}</style>
      <style global jsx>{`
        body {
          background: black;
        }
      `}</style>
    </div>
  )
}

export default HelloWorld
```

更多示例请参阅 [styled-jsx 文档](https://github.com/vercel/styled-jsx)。

### 禁用 JavaScript {#disabling-javascript}

是的，即使禁用 JavaScript，在生产构建（`next start`）中仍然会加载 CSS。开发期间，我们要求启用 JavaScript，以便通过 [Fast Refresh](https://nextjs.org/blog/next-9-4#fast-refresh) 提供最佳开发体验。
