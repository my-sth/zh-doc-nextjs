---
title: "使用 agent-browser 检查 React 组件"
slug: "docs/app/guides/ai-agents/react-introspection"
original: "https://nextjs.org/docs/app/guides/ai-agents/react-introspection"
sourceHash: "dceeb10c9690e497bc7ef544f3e144d66ddbdd76c11ebc2a4ddde4248e60b275"
---

当 DOM 显示了变化，但你需要找出渲染它的 React 组件时，请使用 React 内省。[ `agent-browser`](https://agent-browser.dev/react) 可以读取组件树、列出 Suspense 边界，并记录交互之后哪些组件发生了渲染。

使用 `--json` 时，这些命令会将格式化输出封装在 JSON 响应中。通过阅读报告文本获取组件 ID、渲染次数等值。

## 启用 React 检查并打开路由 {#open-the-route-with-react-inspection}

安装 [`agent-browser`](https://agent-browser.dev/)，在正在运行的 Next.js 开发服务器上启用 React 检查并打开一个路由。后续命令应使用相同的浏览器会话。

```bash filename="Terminal"
export AGENT_BROWSER_SESSION=react-introspection
agent-browser --enable react-devtools open http://localhost:3000
```

如果 Agent 正在使用 [`next-dev-loop`](/zh-doc-nextjs/docs/app/guides/ai-agents/#next-dev-loop)，请复用该 Skill 打开的浏览器会话。

## 找到某一部分 UI 背后的组件 {#find-the-component-behind-a-piece-of-ui}

列出当前 React 树，以查看组件名称、ID 和父子关系：

```bash filename="Terminal"
agent-browser react tree --json
```

选择负责渲染正在调查的页面部分的组件。将 `42` 替换成树中该组件的 ID，即可检查其 props、Hook、State 和源代码位置（如果可用）：

```bash filename="Terminal"
agent-browser react inspect 42 --json
```

## 列出 Suspense 边界 {#list-suspense-boundaries}

若难以定位某个加载 fallback，可以列出页面上的 Suspense 边界：

```bash filename="Terminal"
agent-browser react suspense --json
```

通过报告缩小需要在源码中检查的 fallback 的范围。添加 `--only-dynamic` 隐藏静态条目。如果你是因为布局偏移而来，请使用 [Chrome Performance 中的 Layout shifts 轨道](https://developer.chrome.com/docs/devtools/performance/reference#layout-shifts)确认哪些内容发生移动。边界列表可以帮助找到候选项，但不会测量偏移量，也无法证明哪个边界导致了布局偏移。

## 查看交互后发生了哪些渲染 {#see-what-rendered-after-an-interaction}

开始记录，然后复现一次交互，如切换筛选器或打开菜单：

```bash filename="Terminal"
agent-browser react renders start
```

待 UI 稳定后停止记录：

```bash filename="Terminal"
agent-browser react renders stop --json
```

根据组件名称和渲染次数决定接下来需要检查的组件。修改后重复相同的交互，并比较记录结果。

参见 [React 命令参考](https://agent-browser.dev/react#react-commands)，查看所有选项；也可参阅 [React Performance Tracks](https://react.dev/reference/dev-tools/react-performance-tracks)，在性能记录中同时检查 React 工作及浏览器活动。
