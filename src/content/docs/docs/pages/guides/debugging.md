---
title: "如何使用调试工具调试 Next.js"
slug: "docs/pages/guides/debugging"
original: "https://nextjs.org/docs/pages/guides/debugging"
sourceHash: "ae194f40d04c128caafc92f22f202e9305c3b77284b6a8eeaaa47f96243e57a8"
---

本文介绍如何使用 [VS Code 调试器](https://code.visualstudio.com/docs/editor/debugging)、[Chrome DevTools](https://developers.google.com/web/tools/chrome-devtools) 或 [Firefox DevTools](https://firefox-source-docs.mozilla.org/devtools-user/)，在完整 source map 支持下调试 Next.js 前端与后端代码。

任何可以附加到 Node.js 的调试器均可用于调试 Next.js 应用。更多详情见 Node.js [调试指南](https://nodejs.org/learn/getting-started/debugging/)。

## 使用 VS Code 调试 {#debugging-with-vs-code}

在项目根目录创建一个名为 `.vscode/launch.json` 的文件，内容如下：

```json filename="launch.json"
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev -- --inspect"
    },
    {
      "name": "Next.js: debug client-side",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    },
    {
      "name": "Next.js: debug client-side (Firefox)",
      "type": "firefox",
      "request": "launch",
      "url": "http://localhost:3000",
      "reAttach": true,
      "pathMappings": [
        {
          "url": "webpack://_N_E",
          "path": "${workspaceFolder}"
        }
      ]
    },
    {
      "name": "Next.js: debug full stack",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/next/dist/bin/next",
      "runtimeArgs": ["--inspect"],
      "skipFiles": ["<node_internals>/**"],
      "serverReadyAction": {
        "action": "debugWithEdge",
        "killOnServerStop": true,
        "pattern": "- Local:.+(https?://.+)",
        "uriFormat": "%s",
        "webRoot": "${workspaceFolder}"
      }
    }
  ]
}
```

> **注意**：要在 VS Code 中调试 Firefox，需要安装 [Firefox Debugger 扩展](https://marketplace.visualstudio.com/items?itemName=firefox-devtools.vscode-firefox-debug)。

如果使用 Yarn，可以用 `yarn dev` 代替 `npm run dev`；如果使用 pnpm，则可用 `pnpm dev`。

在 "Next.js: debug full stack" 配置中，`serverReadyAction.action` 指定服务器就绪后打开哪个浏览器。`debugWithEdge` 表示启动 Edge 浏览器。如果使用 Chrome，请将该值更改为 `debugWithChrome`。

如果你[更改了应用启动的端口号](/zh-doc-nextjs/docs/pages/api-reference/cli/next/#next-dev-options)，请将 `http://localhost:3000` 中的 `3000` 替换为正在使用的端口。

如果从根目录以外的目录运行 Next.js（例如使用 Turborepo），则需要向服务端和全栈调试任务添加 `cwd`。例如 `"cwd": "${workspaceFolder}/apps/web"`。

现在转到调试面板（Windows/Linux 为 `Ctrl+Shift+D`，macOS 为 `⇧+⌘+D`），选择一个启动配置，然后按 `F5`，或者从命令面板选择 **Debug: Start Debugging**（调试：开始调试），启动调试会话。

## 使用 JetBrains WebStorm 调试器 {#using-the-debugger-in-jetbrains-webstorm}

点击列出运行时配置的下拉菜单，再点击 `Edit Configurations...`。创建一个 URL 为 `http://localhost:3000` 的 `JavaScript Debug` 调试配置。按需要自定义（例如选择调试浏览器、保存为项目文件），然后点击 `OK`。运行该调试配置，所选浏览器应自动打开。此时应该有两个应用处于调试模式：Next.js 的 Node 应用及客户端/浏览器应用。

## 使用浏览器 DevTools 调试 {#debugging-with-browser-devtools}

### 客户端代码 {#client-side-code}

照常通过运行 `next dev`、`npm run dev` 或 `yarn dev` 启动开发服务器。服务器启动后，在偏好的浏览器中打开 `http://localhost:3000`（或你的其他 URL）。

Chrome：

- 打开 Chrome 开发者工具（Windows/Linux 为 `Ctrl+Shift+J`，macOS 为 `⌥+⌘+I`）
- 转到 **Sources** 面板。

Firefox：

- 打开 Firefox 开发者工具（Windows/Linux 为 `Ctrl+Shift+I`，macOS 为 `⌥+⌘+I`）
- 转到 **Debugger** 面板。

在任一浏览器中，当客户端代码到达 [`debugger`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/debugger) 语句时，代码执行都会暂停，此文件显示在调试区域。也可以搜索文件以手动设置断点：

- Chrome：在 Windows/Linux 上按 `Ctrl+P`，macOS 上按 `⌘+P`。
- Firefox：在 Windows/Linux 上按 `Ctrl+P`，macOS 上按 `⌘+P`，或使用左侧面板的文件树。

请注意，搜索时，源文件的路径将以 `webpack://_N_E/./` 开头。

### React Developer Tools {#react-developer-tools}

对于 React 专用调试，请安装 [React Developer Tools](https://react.dev/learn/react-developer-tools) 浏览器扩展。此必备工具可以：

- 检查 React 组件
- 编辑 props 和状态
- 识别性能问题

### 服务端代码 {#server-side-code}

要使用浏览器 DevTools 调试 Next.js 服务端代码，需要传递 `--inspect` 参数：

```bash package="pnpm"
pnpm dev --inspect
```

```bash package="npm"
npm run dev -- --inspect
```

```bash package="yarn"
yarn dev --inspect
```

```bash package="bun"
bun run dev --inspect
```

`--inspect` 的值会传给底层 Node.js 进程。高级用法参见 [`--inspect` 文档](https://nodejs.org/api/cli.html#--inspecthostport)。

> **须知**：使用 `--inspect=0.0.0.0` 可以允许 localhost 之外的远程调试访问，例如在 Docker 容器内运行应用时。

使用 `--inspect` 参数启动 Next.js 服务器时，输出类似如下：

```bash filename="Terminal"
Debugger listening on ws://127.0.0.1:9229/0cf90313-350d-4466-a748-cd60f4e47c95
For help, see: https://nodejs.org/learn/getting-started/debugging
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

Chrome：

1. 打开新标签页并访问 `chrome://inspect`。
2. 在 **Remote Target** 部分查找 Next.js 应用。
3. 点击 **inspect** 打开独立的 DevTools 窗口。
4. 转到 **Sources** 面板。

Firefox：

1. 打开新标签页并访问 `about:debugging`。
2. 点击左侧栏的 **This Firefox**。
3. 在 **Remote Targets** 下找到 Next.js 应用。
4. 点击 **Inspect** 打开调试器。
5. 转到 **Debugger** 面板。

调试服务端代码与调试客户端代码类似。搜索文件（`Ctrl+P`/`⌘+P`）时，源文件的路径将以 `webpack://{application-name}/./` 开头（其中 `{application-name}` 会替换为 `package.json` 文件中的应用名称）。

要使用 `--inspect-brk` 或 `--inspect-wait`，必须改为指定 `NODE_OPTIONS`。例如 `NODE_OPTIONS=--inspect-brk next dev`。

### 使用浏览器 DevTools 检查服务端错误 {#inspect-server-errors-with-browser-devtools}

遇到错误时，检查源代码有助于追踪错误的根本原因。

Next.js 会在错误浮层的 Next.js 版本指示器下方显示 Node.js 图标。点击该图标，DevTools URL 就会复制到剪贴板。可以使用该 URL 打开一个新的浏览器标签页，检查 Next.js 服务端进程。

### 在 Windows 上调试 {#debugging-on-windows}

确保本机的 Windows Defender 已禁用。这个外部服务会检查**每次文件读取**，据报告，这会显著延长 `next dev` 的 Fast Refresh 耗时。这是一个已知问题，与 Next.js 无关，但确实会影响 Next.js 开发。

> 译者注：原文描述的是排查性能问题的情境；不建议长期关闭安全防护，请优先评估项目目录扫描等安全的排查方式。

## 更多信息 {#more-information}

要进一步了解如何使用 JavaScript 调试器，请查看以下文档：

- [VS Code 中的 Node.js 调试：断点](https://code.visualstudio.com/docs/nodejs/nodejs-debugging#_breakpoints)
- [Chrome DevTools：调试 JavaScript](https://developers.google.com/web/tools/chrome-devtools/javascript)
- [Firefox DevTools：Debugger](https://firefox-source-docs.mozilla.org/devtools-user/debugger/)
