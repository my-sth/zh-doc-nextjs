---
title: "如何在 Next.js 中使用调试工具"
slug: "docs/app/guides/debugging"
original: "https://nextjs.org/docs/app/guides/debugging"
sourceHash: "81664026eeedd7e79c62a3e0a4a57df9bf414b3cae1525fa104e10c4ff4a5546"
---

本文介绍如何使用 [VS Code 调试器](https://code.visualstudio.com/docs/editor/debugging)、[Chrome DevTools](https://developers.google.com/web/tools/chrome-devtools) 或 [Firefox DevTools](https://firefox-source-docs.mozilla.org/devtools-user/)，借助完整的 source map 支持来调试 Next.js 的前端和后端代码。

任何能够附加到 Node.js 进程的调试器都可用于调试 Next.js 应用。详情参见 Node.js [调试指南](https://nodejs.org/learn/getting-started/debugging/)。

## 使用 VS Code 调试 {#debugging-with-vs-code}

在项目根目录创建名为 `.vscode/launch.json` 的文件，内容如下：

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

> **注意：** 如果要在 VS Code 中使用 Firefox 调试，需要安装 [Firefox Debugger 扩展](https://marketplace.visualstudio.com/items?itemName=firefox-devtools.vscode-firefox-debug)。

如果使用 Yarn，可以将 `npm run dev` 替换为 `yarn dev`；如果使用 pnpm，则替换为 `pnpm dev`。

在 “Next.js: debug full stack” 配置中，`serverReadyAction.action` 指定服务器就绪后打开哪个浏览器。`debugWithEdge` 表示启动 Edge 浏览器。如果使用 Chrome，将此值更改为 `debugWithChrome`。

如果[修改了应用启动的端口号](/zh-doc-nextjs/docs/pages/api-reference/cli/next/#next-dev-options)，请将 `http://localhost:3000` 中的 `3000` 替换为实际使用的端口。

如果从根目录以外的目录运行 Next.js（例如使用 Turborepo），则需要在服务端和全栈调试任务中添加 `cwd`。例如，`"cwd": "${workspaceFolder}/apps/web"`。

现在进入调试面板（Windows/Linux 使用 `Ctrl+Shift+D`，macOS 使用 `⇧+⌘+D`），选择一个启动配置，再按 `F5`，或从命令面板选择 **Debug: Start Debugging**（调试：开始调试）来启动调试会话。

## 使用 JetBrains WebStorm 中的调试器 {#using-the-debugger-in-jetbrains-webstorm}

点击列出运行配置的下拉菜单，再点击 `Edit Configurations...`。创建一个 `JavaScript Debug` 调试配置，将 `http://localhost:3000` 设为 URL。按自己的需要调整（例如用于调试的浏览器、是否保存为项目文件），然后点击 `OK`。运行该调试配置，所选浏览器应自动打开。此时应有两个应用处于调试模式：Next.js Node.js 应用和客户端／浏览器应用。

## 使用浏览器 DevTools 调试 {#debugging-with-browser-devtools}

### 客户端代码 {#client-side-code}

像平常一样运行 `next dev`、`npm run dev` 或 `yarn dev` 来启动开发服务器。启动后，在你喜欢的浏览器中打开 `http://localhost:3000`（或其他 URL）。

Chrome：

- 打开 Chrome 开发者工具（Windows/Linux 使用 `Ctrl+Shift+J`，macOS 使用 `⌥+⌘+I`）。
- 进入 **Sources**（源代码）标签页。

Firefox：

- 打开 Firefox 开发者工具（Windows/Linux 使用 `Ctrl+Shift+I`，macOS 使用 `⌥+⌘+I`）。
- 进入 **Debugger**（调试器）标签页。

在任一浏览器中，只要客户端代码执行到 [`debugger`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/debugger) 语句，代码执行就会暂停，该文件将出现在调试区域。你也可以搜索文件以手动设置断点：

- Chrome：Windows/Linux 使用 `Ctrl+P`，macOS 使用 `⌘+P`。
- Firefox：Windows/Linux 使用 `Ctrl+P`，macOS 使用 `⌘+P`，也可以使用左侧面板的文件树。

请注意，搜索时源文件路径以 `webpack://_N_E/./` 开头。

### React Developer Tools {#react-developer-tools}

针对 React 的调试，请安装 [React Developer Tools](https://react.dev/learn/react-developer-tools) 浏览器扩展。该工具有助于：

- 检查 React 组件。
- 编辑 props 和 state。
- 识别性能问题。

### 服务端代码 {#server-side-code}

要使用浏览器 DevTools 调试 Next.js 服务端代码，需要传入 `--inspect` 标志：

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

`--inspect` 的值会传给底层 Node.js 进程。关于高级应用场景，参见 [`--inspect` 文档](https://nodejs.org/api/cli.html#--inspecthostport)。

> **提示：** 使用 `--inspect=0.0.0.0` 可以允许来自 localhost 以外的远程调试访问，例如应用运行在 Docker 容器中时。

:::warning[安全提示（译者注）]
仅在受控开发网络使用远程调试，切勿将 Node.js 调试端口暴露到公网。
:::

通过 `--inspect` 标志启动 Next.js 服务器时，输出类似如下：

```bash filename="Terminal"
Debugger listening on ws://127.0.0.1:9229/0cf90313-350d-4466-a748-cd60f4e47c95
For help, see: https://nodejs.org/learn/getting-started/debugging
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

Chrome：

1. 新建标签页，访问 `chrome://inspect`。
2. 在 **Remote Target**（远程目标）区域找到你的 Next.js 应用。
3. 点击 **inspect**，打开独立 DevTools 窗口。
4. 进入 **Sources** 标签页。

Firefox：

1. 新建标签页，访问 `about:debugging`。
2. 点击左侧边栏中的 **This Firefox**。
3. 在 **Remote Targets**（远程目标）下找到你的 Next.js 应用。
4. 点击 **Inspect** 打开调试器。
5. 进入 **Debugger** 标签页。

服务端代码的调试方式与客户端相似。搜索文件时（`Ctrl+P`/`⌘+P`），源文件路径以 `webpack://{application-name}/./` 开头（`{application-name}` 将根据 `package.json` 替换为应用名称）。

要使用 `--inspect-brk` 或 `--inspect-wait`，必须改为指定 `NODE_OPTIONS`。例如 `NODE_OPTIONS=--inspect-brk next dev`。

### 使用浏览器 DevTools 检查服务端错误 {#inspect-server-errors-with-browser-devtools}

遇到错误时，检查源代码可以帮助追踪错误的根本原因。

Next.js 会在错误浮层的 Next.js 版本指示器下方显示 Node.js 图标。点击该图标后，DevTools URL 会复制到剪贴板。可以在浏览器新标签页中打开此 URL，检查 Next.js 服务端进程。

### 在 Windows 上调试 {#debugging-on-windows}

官方原文建议在 Windows 开发机器上停用 Defender，因为该外部服务会检查*每次文件读取*，据反馈这大幅增加了 `next dev` 的 Fast Refresh 耗时。这是已知问题，与 Next.js 本身无关，但会影响 Next.js 的开发体验。

:::warning[安全提示（译者注）]
不建议为了调试关闭整机安全防护。应先测量瓶颈，在隔离的开发环境中采用经过审慎配置的解决办法。
:::

## 更多信息 {#more-information}

想了解如何使用 JavaScript 调试器，可以查看以下文档：

- [VS Code 中的 Node.js 调试：断点](https://code.visualstudio.com/docs/nodejs/nodejs-debugging#_breakpoints)
- [Chrome DevTools：调试 JavaScript](https://developers.google.com/web/tools/chrome-devtools/javascript)
- [Firefox DevTools：调试器](https://firefox-source-docs.mozilla.org/devtools-user/debugger/)
