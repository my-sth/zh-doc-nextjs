---
title: "部署"
slug: "docs/app/getting-started/deploying"
original: "https://nextjs.org/docs/app/getting-started/deploying"
sourceHash: "fa62ecddd3bbd49279369c7da7ac711334f0c16c180fffab0ae75b333c2d1c69"
---

Next.js 可以部署为 Node.js 服务器、Docker 容器、静态导出，也可以通过适配器运行在不同平台上。

| 部署方式 | 功能支持 |
| --- | --- |
| [Node.js 服务器](#nodejs-server) | 全部 |
| [Docker 容器](#docker) | 全部 |
| [静态导出](#static-export) | 有限 |
| [适配器](#adapters) | 各不相同（[经过验证的适配器](#verified-adapters)会运行测试套件） |

## Node.js 服务器 {#nodejs-server}

Next.js 可以部署到任何支持 Node.js 的服务商。确保 `package.json` 中包含 `"build"` 和 `"start"` 脚本：

```json filename="package.json"
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

然后执行 `npm run build` [构建应用](/zh-doc-nextjs/docs/app/guides/building/)，再执行 `npm run start` 启动 Node.js 服务器。该服务器支持 Next.js 的全部功能。如有需要，也可以脱离默认服务器，使用[自定义服务器](/zh-doc-nextjs/docs/app/guides/custom-server/)。

Node.js 部署支持 Next.js 的全部功能。了解如何针对自己的基础设施[进行配置](/zh-doc-nextjs/docs/app/guides/self-hosting/)。

### 模板 {#templates}

- [Flightcontrol](https://github.com/nextjs/deploy-flightcontrol)
- [Railway](https://github.com/nextjs/deploy-railway)
- [Replit](https://github.com/nextjs/deploy-replit)
- [Hostinger](https://github.com/hostinger/deploy-nextjs)

## Docker {#docker}

Next.js 可以部署到任何支持 [Docker](https://www.docker.com/) 容器的服务商，包括 Kubernetes 等容器编排平台或运行 Docker 的云服务商。有关应用容器化的最佳实践，请参阅 Docker 官方的 [Next.js](https://docs.docker.com/guides/nextjs) 和 [React.js](https://docs.docker.com/guides/reactjs) 指南。

Docker 部署支持 Next.js 的全部功能。了解如何针对自己的基础设施[进行配置](/zh-doc-nextjs/docs/app/guides/self-hosting/)。

> **开发时注意：** Docker 非常适合生产部署，但在 Mac 和 Windows 上开发时，建议使用本地开发（`npm run dev`）而不是 Docker，以获得更好的性能。[进一步了解如何优化本地开发](/zh-doc-nextjs/docs/app/guides/local-development/)。

### 模板 {#templates-1}

以下示例展示了 Next.js 应用容器化的最佳实践：

- [Docker Standalone Output](https://github.com/vercel/next.js/tree/canary/examples/with-docker)：使用 `output: "standalone"` 部署 Next.js 应用，生成仅包含必要运行时文件和依赖、可用于生产环境的最小 Docker 镜像。
- [Docker Export Output](https://github.com/vercel/next.js/tree/canary/examples/with-docker-export-output)：使用 `output: "export"` 部署完全静态的 Next.js 应用，生成优化后的 HTML 文件，可通过轻量级容器或任意静态托管环境提供服务。
- [Docker Multi-Environment](https://github.com/vercel/next.js/tree/canary/examples/with-docker-multi-env)：为开发、预发布和生产环境管理相互独立的 Docker 配置，并使用不同的环境变量。

此外，托管服务商也提供了部署 Next.js 的指南：

- [DigitalOcean](https://github.com/nextjs/deploy-digitalocean)
- [Fly.io](https://github.com/nextjs/deploy-fly)
- [Google Cloud Run](https://github.com/nextjs/deploy-google-cloud-run)
- [Render](https://github.com/nextjs/deploy-render)
- [SST](https://github.com/nextjs/deploy-sst)

## 静态导出 {#static-export}

Next.js 允许先开发静态站点或[单页应用（SPA）](/zh-doc-nextjs/docs/app/guides/single-page-applications/)，随后按需升级以使用需要服务器的功能。

由于 Next.js 支持[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)，可以将其部署和托管在任何能够提供 HTML/CSS/JS 静态资源的 Web 服务器上，包括 AWS S3、Nginx 或 Apache 等工具。

以[静态导出](/zh-doc-nextjs/docs/app/guides/static-exports/)方式运行时，**不支持**需要服务器的 Next.js 功能。[了解更多](/zh-doc-nextjs/docs/app/guides/static-exports/#unsupported-features)。

### 模板 {#templates-2}

- [GitHub Pages](https://github.com/nextjs/deploy-github-pages)

## 适配器 {#adapters}

Next.js 可以通过适配运行在不同平台上，以利用这些平台的基础设施能力。[部署适配器 API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/) 允许平台自定义 Next.js 应用的构建和部署方式。

### 经过验证的适配器 {#verified-adapters}

经过验证的适配器是开源的，会运行完整的 [Next.js 兼容性测试套件](/zh-doc-nextjs/docs/app/api-reference/adapters/testing-adapters/)，并托管在 [Next.js GitHub 组织](https://github.com/nextjs)下。Next.js 团队会在主要版本发布前协调这些平台进行测试。各适配器的公开测试结果即将提供。[进一步了解经过验证的适配器](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/#verified-adapters)。

- [Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)
- [Bun](https://bun.com/docs/guides/ecosystem/nextjs)

Cloudflare 和 Netlify 正在开发基于适配器 API 的经过验证的适配器。在此期间，它们提供自己的 Next.js 集成（见下文）。

### 其他平台 {#other-platforms}

以下平台提供自己的 Next.js 集成。这些集成并非基于公开的[适配器 API](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/adapterPath/) 构建，也没有经过 Next.js 团队验证，因此功能支持及兼容性可能有所不同。详情请参阅各服务商的文档：

- [Appwrite Sites](https://appwrite.io/docs/products/sites/quick-start/nextjs)
- [AWS Amplify Hosting](https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components)
- [Cloudflare](https://developers.cloudflare.com/workers/frameworks/framework-guides/nextjs)
- [Deno Deploy](https://docs.deno.com/examples/next_tutorial)
- [Firebase App Hosting](https://firebase.google.com/docs/app-hosting/get-started)
- [Netlify](https://docs.netlify.com/frameworks/next-js/overview/#next-js-support-on-netlify)

有关哪些 Next.js 功能需要特定的平台能力的详细信息，参见[部署到不同平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/)。
