---
title: "serverExternalPackages"
slug: "docs/app/api-reference/config/next-config-js/serverExternalPackages"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages"
sourceHash: "bf40dee7b07d2e971b11018fefc37634ab13de185a9998e33d43909ff2c74738"
---

[Server Components](/zh-doc-nextjs/docs/app/getting-started/server-and-client-components/) 和 [Route Handlers](/zh-doc-nextjs/docs/app/api-reference/file-conventions/route/) 中使用的依赖会由 Next.js 自动打包。

如果某个依赖使用了 Node.js 特有的功能，可以选择将特定依赖排除在 Server Components 打包之外，并使用 Node.js 原生的 `require`。

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['@acme/ui'],
}

module.exports = nextConfig
```

Next.js 提供了一份[常用包的简短列表](https://github.com/vercel/next.js/blob/canary/packages/next/src/lib/server-external-packages.jsonc)。这些包目前正在完善兼容性，因此会被自动排除在打包之外：

- `@alinea/generated`
- `@appsignal/nodejs`
- `@aws-sdk/client-s3`
- `@aws-sdk/s3-presigned-post`
- `@blockfrost/blockfrost-js`
- `@highlight-run/node`
- `@huggingface/transformers`
- `@jpg-store/lucid-cardano`
- `@libsql/client`
- `@mikro-orm/core`
- `@mikro-orm/knex`
- `@next/safe-image-optimization`
- `@node-rs/argon2`
- `@node-rs/bcrypt`
- `@prisma/client`
- `@react-pdf/renderer`
- `@sentry/profiling-node`
- `@sparticuz/chromium`
- `@sparticuz/chromium-min`
- `@statsig/statsig-node-core`
- `@swc/core`
- `@xenova/transformers`
- `@zenstackhq/runtime`
- `argon2`
- `autoprefixer`
- `aws-crt`
- `bcrypt`
- `better-sqlite3`
- `canvas`
- `chromadb-default-embed`
- `config`
- `cpu-features`
- `cypress`
- `dd-trace`
- `eslint`
- `express`
- `firebase-admin`
- `htmlrewriter`
- `import-in-the-middle`
- `isolated-vm`
- `jest`
- `jsdom`
- `keyv`
- `libsql`
- `mdx-bundler`
- `mongodb`
- `mongoose`
- `newrelic`
- `next-mdx-remote`
- `next-seo`
- `node-cron`
- `node-pty`
- `node-web-audio-api`
- `onnxruntime-node`
- `oslo`
- `pg`
- `pino`
- `pino-pretty`
- `pino-roll`
- `playwright`
- `playwright-core`
- `postcss`
- `prettier`
- `prisma`
- `puppeteer-core`
- `puppeteer`
- `ravendb`
- `require-in-the-middle`
- `rimraf`
- `sharp`
- `shiki`
- `sqlite3`
- `thread-stream`
- `ts-morph`
- `ts-node`
- `typescript`
- `vscode-oniguruma`
- `webpack`
- `websocket`
- `zeromq`

| 版本 | 变化 |
| --- | --- |
| `v15.0.0` | 从实验功能转为稳定功能。由 `serverComponentsExternalPackages` 更名为 `serverExternalPackages`。 |
