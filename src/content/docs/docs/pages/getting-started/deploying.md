---
title: "如何部署 Next.js 应用"
slug: "docs/pages/getting-started/deploying"
original: "https://nextjs.org/docs/pages/getting-started/deploying"
sourceHash: "5e08a58bf8180159c4ca6b5ec19ecf3e8a0c034eae86d28cb4fff8d173db9acc"
---

Next.js 可以部署为 Node.js 服务器、Docker 容器或静态导出，也可以通过适配器在不同平台上运行。

| 部署选项 | 功能支持 |
| --- | --- |
| [Node.js 服务器](#nodejs-server) | 全部 |
| [Docker 容器](#docker) | 全部 |
| [静态导出](#static-export) | 有限 |
| [适配器](#adapters) | 不尽相同（[经过验证的适配器](#verified-adapters) 会运行测试套件） |

## Node.js 服务器 {#nodejs-server}

Next.js 可以部署在任意支持 Node.js 的供应商上。确保 `package.json` 中含有 `"build"` 和 `"start"` 脚本：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

然后运行 `npm run build` [构建应用](/zh-doc-nextjs/docs/app/guides/building/)，运行 `npm run start` 启动 Node.js 服务器。这种服务器支持 Next.js 的全部功能。如有需要，也可以改用[自定义服务器](/zh-doc-nextjs/docs/app/guides/custom-server/)。

Node.js 部署支持所有 Next.js 功能。了解如何针对你的基础设施[配置这些功能](/zh-doc-nextjs/docs/app/guides/self-hosting/)。

### 模板 {#templates}

- [Flightcontrol](https://github.com/nextjs/deploy-flightcontrol)
- [Railway](https://github.com/nextjs/deploy-railway)
- [Replit](https://github.com/nextjs/deploy-replit)
- [Hostinger](https://github.com/hostinger/deploy-nextjs)

## Docker {#docker}

Next.js 可以部署到任何支持 [Docker](https://www.docker.com/) 容器的供应商。这包括 Kubernetes 等容器编排器或运行 Docker 的云供应商。关于应用容器化的最佳实践，请参阅 Docker 官方的 [Next.js](https://docs.docker.com/guides/nextjs) 与 [React.js](https://docs.docker.com/guides/reactjs) 指南。

Docker 部署支持所有 Next.js 功能。了解如何针对你的基础设施[配置这些功能](/zh-doc-nextjs/docs/app/guides/self-hosting/)。

> **开发注意事项：** 虽然 Docker 非常适合生产部署，但在 Mac 和 Windows 上开发时，建议考虑使用本地开发（`npm run dev`）而非 Docker，以获得更佳性能。[进一步了解如何优化本地开发](/zh-doc-nextjs/docs/app/guides/local-development/)。

### 模板 {#templates-1}

以下示例演示 Next.js 应用容器化的最佳实践：

- [Docker Standalone 输出](https://github.com/vercel/next.js/tree/canary/examples/with-docker)：使用 `output: "standalone"` 部署 Next.js 应用，生成仅包含必要运行时文件和依赖的最小化生产就绪 Docker 镜像。
- [Docker Export 输出](https://github.com/vercel/next.js/tree/canary/examples/with-docker-export-output)：使用 `output: "export"` 部署完全静态的 Next.js 应用，生成优化后的 HTML 文件，可由轻量容器或任意静态托管环境提供服务。
- [Docker 多环境](https://github.com/vercel/next.js/tree/canary/examples/with-docker-multi-env)：为开发、预发布和生产环境分别管理 Docker 配置，并使用不同的环境变量。

此外，托管供应商还提供了部署 Next.js 的指导：

- [DigitalOcean](https://github.com/nextjs/deploy-digitalocean)
- [Fly.io](https://github.com/nextjs/deploy-fly)
- [Google Cloud Run](https://github.com/nextjs/deploy-google-cloud-run)
- [Render](https://github.com/nextjs/deploy-render)
- [SST](https://github.com/nextjs/deploy-sst)

## 静态导出 {#static-export}

Next.js 可以从静态网站或[单页应用（SPA）](/zh-doc-nextjs/docs/app/guides/single-page-applications/)起步，之后再按需升级，使用需要服务器的功能。

由于 Next.js 支持[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)，所以可部署并托管于任何能够提供 HTML/CSS/JS 静态资源的 Web 服务器，包括 AWS S3、Nginx 或 Apache 等工具。

以[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)形式运行时，**不支持**需要服务器的 Next.js 功能。[了解更多](/zh-doc-nextjs/docs/app/guides/static-exports/#unsupported-features)。

### 模板 {#templates-2}

- [GitHub Pages](https://github.com/nextjs/deploy-github-pages)

## 适配器 {#adapters}

Next.js 可以通过适配器在不同平台上运行，以支持其基础设施能力。[部署适配器 API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/) 让平台能够自定义 Next.js 应用的构建和部署方式。

### 经过验证的适配器 {#verified-adapters}

经过验证的适配器是开源的，会运行完整的 [Next.js 兼容性测试套件](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/)，并托管于 [Next.js GitHub 组织](https://github.com/nextjs)下。Next.js 团队在主要版本发布前与这些平台协调测试。每个适配器的公开测试结果即将推出。[进一步了解经过验证的适配器](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/#verified-adapters)。

- [Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
- [Bun](https://bun.com/docs/guides/ecosystem/nextjs)

Cloudflare 和 Netlify 正在基于 Adapter API 开发经过验证的适配器。同时，它们也提供各自的 Next.js 集成（见下文）。

### 其他平台 {#other-platforms}

以下平台提供各自的 Next.js 集成。它们并非建立在公开的 [Adapter API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/) 之上，也未经 Next.js 团队验证，因此功能支持和兼容性可能存在差异。详情参阅各供应商的文档：

- [Appwrite Sites](https://appwrite.io/docs/products/sites/quick-start/nextjs)
- [AWS Amplify Hosting](https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components)
- [Cloudflare](https://developers.cloudflare.com/workers/frameworks/framework-guides/nextjs)
- [Deno Deploy](https://docs.deno.com/examples/next_tutorial)
- [Firebase App Hosting](https://firebase.google.com/docs/app-hosting/get-started)
- [Netlify](https://docs.netlify.com/frameworks/next-js/overview/#next-js-support-on-netlify)

有关哪些 Next.js 功能需要特定平台能力的详情，参阅[部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/)。
