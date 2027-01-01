---
title: "优化本地开发环境"
slug: "docs/app/guides/local-development"
original: "https://nextjs.org/docs/app/guides/local-development"
sourceHash: "65b5d46564310fbb45f33582c7948cfe97d440c83c70aac148a9aea0a64046d4"
---

Next.js 的设计旨在提供出色的开发体验。随着应用规模增长，你可能会在本地开发时遇到编译变慢的问题。本指南将帮助你识别并解决常见的编译性能问题。

## 本地开发与生产环境的区别 {#local-dev-vs-production}

`next dev` 的开发流程与 `next build`、`next start` 不同。

`next dev` 在你打开或导航至应用中的路由时编译该路由。这使你无需等待应用的所有路由都编译完成就能启动开发服务器，既更快，也更节省内存。生产构建还会应用其他优化，如压缩文件和生成内容哈希，这些优化对于本地开发而言并非必需。

## 系统配置 {#system-configuration}

### 1. 检查计算机的杀毒软件 {#check-your-computers-antivirus}

杀毒软件可能降低文件访问速度。这在 Windows 设备上较为常见，但任何安装杀毒工具的系统都可能受到影响。

**在 Windows 上**，你可以将项目加入 [Microsoft Defender 防病毒软件的排除列表](https://support.microsoft.com/en-us/windows/virus-and-threat-protection-in-the-windows-security-app-1362f4cd-d71a-b52a-0b66-c2820032b65e#bkmk_threat-protection-settings)。

1. 打开 **Windows 安全中心**，依次选择 **病毒和威胁防护** → **管理设置** → **添加或删除排除项**。
2. 添加一个**文件夹**排除项，选择项目文件夹。

或者，你可以启用并使用 [Dev Drive（开发驱动器）](#windows-use-dev-drive-or-wsl-2)，它[使用 Microsoft Defender 的性能模式](https://learn.microsoft.com/en-us/windows/dev-drive/#understanding-security-risks-and-trust-in-relation-to-dev-drive)。

**在 macOS 上**，你可以在终端中停用 [Gatekeeper](https://support.apple.com/guide/security/gatekeeper-and-runtime-protection-sec5599b66df/web)。

1. 在终端中运行 `sudo spctl developer-mode enable-terminal`。
2. 打开**系统设置**，选择**隐私与安全性** → **开发者工具**。
3. 确保终端出现在列表中并已启用。如果使用 iTerm 或 Ghostty 等第三方终端，请将其添加到列表中。
4. 重启终端。

:::info[原文图例]
原文提供了两张 macOS 系统设置截图：隐私与安全性面板，以及开发者工具选项。
[查看官网截图（包含浅色与深色版本）](https://nextjs.org/docs/app/guides/local-development#check-your-computers-antivirus)
:::

如果你或你的雇主在系统中配置了其他杀毒方案，则应检查相应产品的相关设置。

### 2. 避免常见的 Docker 陷阱 {#avoid-common-docker-pitfalls}

如果在 Mac 或 Windows 上使用 Docker 进行开发，与不使用 Docker 直接运行 Next.js 相比，你可能会遇到明显更慢的性能。

在生产环境中或 Docker 原生运行于 Linux 时，这通常不是问题，因为项目文件不需要跨越 Docker Desktop 的宿主机与虚拟机之间的文件共享层。

当项目文件存储在 macOS 或 Windows 宿主机上，并通过 Docker Desktop 或类似工具挂载到容器中时，宿主机到虚拟机的文件共享层可能延迟文件系统事件的传播，甚至无法传播事件。这可能使 [Fast Refresh](/zh-doc-nextjs/docs/architecture/fast-refresh/) 需要数秒乃至数分钟才能生效，而同一应用直接在宿主机上开发时却能快速显示更新。

为了获得最佳开发体验：

- 开发期间不使用 Docker，直接运行 Next.js（`npm run dev` 或 `pnpm dev`）。
- 将 Docker 保留给生产部署和生产构建测试。
- 如果必须使用 Docker 开发，考虑在 Linux 机器或手动配置的虚拟机中原生运行 Docker。如果使用手动配置的虚拟机，将源代码移动到虚拟机内，不要从宿主机共享源代码。
- 如果使用 Docker Desktop，可以评估使用[同步文件共享](https://docs.docker.com/desktop/features/synchronized-file-sharing/)。与直接在宿主机运行 Next.js 相比，同步文件共享仍然增加延迟，但能够在不依赖轮询的情况下提高文件监听的可靠性。
- 避免通过 `next.config.js` 中的 `watchOptions.pollIntervalMs` 绕过 Fast Refresh 的问题。只在别无选择时使用。轮询会带来明显延迟，并可能大幅增加 CPU 和 I/O 使用量。

[了解更多生产环境 Docker 部署](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker)。

### 3. （Windows）使用 Dev Drive 或 WSL 2 {#windows-use-dev-drive-or-wsl-2}

Windows 11 的 Dev Drive 功能使用另一种文件系统，以提高常见开发工作流程的性能。[Microsoft 提供了配置指南](https://learn.microsoft.com/en-us/windows/dev-drive/)。

此外，Windows 还提供了通过 [Windows Subsystem for Linux（适用于 Linux 的 Windows 子系统）](https://learn.microsoft.com/en-us/windows/wsl/) 轻松设置 Linux 虚拟机的方式。使用 WSL 2 可能带来更好的性能。

使用 WSL 2 时，将项目目录存放在虚拟机的文件系统中（例如 `/home/$USER/project`），而不是 Windows 驱动器上（例如 `C:\` 或 `/mnt/c`）。如果不这样做，你将遇到较差的性能，并且文件更新可能无法在开发环境中正确反映。

## 提高应用开发性能 {#improving-application-development-performance}

### 1. 更新 Next.js 并使用 Turbopack {#update-nextjs-and-use-turbopack}

确保使用最新版本的 Next.js。每个新版本通常都包含性能改进。

Turbopack 现在是 Next.js 开发环境的默认打包器，与 webpack 相比，能够显著改善性能。

```bash package="pnpm"
pnpm add next@latest
pnpm dev  # Turbopack is used by default
```

```bash package="npm"
npm install next@latest
npm run dev  # Turbopack is used by default
```

```bash package="yarn"
yarn add next@latest
yarn dev  # Turbopack is used by default
```

```bash package="bun"
bun add next@latest
bun dev  # Turbopack is used by default
```

如果需要使用 Webpack 而不是 Turbopack，可以显式选择：

```bash package="pnpm"
pnpm dev --webpack
```

```bash package="npm"
npm run dev -- --webpack
```

```bash package="yarn"
yarn dev --webpack
```

```bash package="bun"
bun run dev --webpack
```

[了解更多 Turbopack](https://nextjs.org/blog/turbopack-for-development-stable)。更多信息请参阅我们的[升级指南](/zh-doc-nextjs/docs/app/guides/upgrading/)和 codemod 工具。

### 2. 检查导入方式 {#check-your-imports}

代码导入的方式会极大影响编译与打包时间。进一步了解[优化包的打包](/zh-doc-nextjs/docs/app/guides/package-bundling/)，并探索 [Dependency Cruiser](https://github.com/sverweij/dependency-cruiser) 或 [Madge](https://github.com/pahen/madge) 等工具。

#### 图标库 {#icon-libraries}

像 `@material-ui/icons`、`@phosphor-icons/react` 或 `react-icons` 这样的库可能会导入数千个图标，即使你只使用其中少数几个。尽量只导入实际需要的图标：

```jsx
// Instead of this:
import { TriangleIcon } from '@phosphor-icons/react'

// Do this:
import { TriangleIcon } from '@phosphor-icons/react/dist/csr/Triangle'
```

通常可以在所用图标库的文档中找到推荐的导入方式。这个示例遵循 [`@phosphor-icons/react`](https://www.npmjs.com/package/@phosphor-icons/react#import-performance-optimization) 的建议。

`react-icons` 等库包含许多不同的图标集合。请选择一套并坚持使用这一套。

例如，如果应用使用 `react-icons`，并导入了以下所有集合：

- `pi`（Phosphor Icons）
- `md`（Material Design Icons）
- `tb`（tabler-icons）
- `cg`（cssgg）

即使每套只导入一个图标，编译器合计也要处理数万个模块。

#### 汇总导出文件（Barrel files） {#barrel-files}

Barrel files 是从其他文件汇总导出大量项目的文件。它们可能减慢构建，因为编译器必须解析这些文件，判断模块作用域内是否存在由导入触发的副作用。

尽量直接从具体文件导入。[了解更多有关 Barrel files 的内容](https://vercel.com/blog/how-we-optimized-package-imports-in-next-js)，以及 Next.js 内置的优化。

#### 优化包导入 {#optimize-package-imports}

Next.js 可以自动优化某些包的导入。如果你使用了含有 Barrel files 的包，请将它们添加至 `next.config.js`：

```jsx
module.exports = {
  experimental: {
    optimizePackageImports: ['package-name'],
  },
}
```

Turbopack 会自动分析和优化导入，无需此配置。

### 3. 检查 Tailwind CSS 配置 {#check-your-tailwind-css-setup}

如果使用 Tailwind CSS，请确保已正确配置。

一个常见错误是 `content` 数组的配置涵盖了 `node_modules` 或其他不应被扫描的大型目录。

Tailwind CSS 3.4.8 及更高版本会对可能导致构建变慢的配置发出警告。

1. 在 `tailwind.config.js` 中，明确指定要扫描的文件：

   ```jsx
   module.exports = {
     content: [
       './src/**/*.{js,ts,jsx,tsx}', // Good
       // This might be too broad
       // It will match `packages/**/node_modules` too
       // '../../packages/**/*.{js,ts,jsx,tsx}',
     ],
   }
   ```

2. 避免扫描不必要的文件：

   ```jsx
   module.exports = {
     content: [
       // Better - only scans the 'src' folder
       '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
     ],
   }
   ```

### 4. 检查自定义 webpack 配置 {#check-custom-webpack-settings}

如果添加了自定义 webpack 配置，它们可能正在降低编译速度。

考虑本地开发是否真的需要这些配置。你可以选择仅在生产构建时引入某些工具，或者探索使用默认的 Turbopack 打包器并配置 [loader](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/turbopack/#configuring-webpack-loaders)。

### 5. 优化内存使用 {#optimize-memory-usage}

如果应用规模很大，它可能需要更多内存。

[了解更多内存使用优化方法](/zh-doc-nextjs/docs/app/guides/memory-usage/)。

### 6. 服务端组件与数据获取 {#server-components-and-data-fetching}

修改服务端组件会导致整个页面在本地重新渲染，以展示最新改动，其中包括为组件重新获取数据。

实验性的 `serverComponentsHmrCache` 选项允许在本地开发环境下，跨热模块替换（HMR）刷新缓存服务端组件中的 `fetch` 响应。这可以加快响应速度，并降低计费 API 调用的成本。

[了解更多此实验性选项](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverComponentsHmrCache/)。

## 查找问题的工具 {#tools-for-finding-problems}

### 详细的 fetch 日志 {#detailed-fetch-logging}

在 `next.config.js` 文件中使用 `logging.fetches` 选项，查看开发过程中发生情况的更详细信息：

```js
module.exports = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
}
```

[了解更多 fetch 日志](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/logging/)。

### Turbopack 追踪 {#turbopack-tracing}

Turbopack 追踪是一种帮助你了解应用本地开发性能的工具。
它提供每个模块的详细编译耗时信息，以及模块之间的关系。

1. 确保已经安装最新版本的 Next.js。
2. 生成 Turbopack 追踪文件：

   ```bash package="pnpm"
   pnpm dev --internal-trace
   ```

   ```bash package="npm"
   npm run dev -- --internal-trace
   ```

   ```bash package="yarn"
   yarn dev --internal-trace
   ```

   ```bash package="bun"
   bun dev --internal-trace
   ```

3. 在应用中导航，或者编辑文件以复现问题。
4. 停止 Next.js 开发服务器。
5. `.next-profiles` 目录中将出现名为 `trace-turbopack.bin` 的文件。
6. 使用 `npx next internal trace [path-to-file]` 解读该文件：

   ```bash
   npx next internal trace .next-profiles/trace-turbopack.bin
   ```

   在尚未提供 `trace` 命令的版本中，该命令称为 `turbo-trace-server`：

   ```bash
   npx next internal turbo-trace-server .next-profiles/trace-turbopack.bin
   ```

7. 追踪服务器运行后，你可以在 [https://trace.nextjs.org/](https://trace.nextjs.org/) 查看追踪。
8. 默认情况下，追踪查看器会聚合耗时信息。如需查看每项独立耗时，可以在查看器右上角从 “Aggregated in order” 切换至 “Spans in order”。

> **提示**：追踪文件存放于项目根目录的 `.next-profiles` 目录中。

### 仍然遇到问题？ {#still-having-problems}

请分享在 [Turbopack 追踪](#turbopack-tracing) 一节中生成的追踪文件，并在 [GitHub Discussions](https://github.com/vercel/next.js/discussions) 或 [Discord](https://nextjs.org/discord) 中发布。
