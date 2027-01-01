---
title: "如何升级至版本 12"
slug: "docs/pages/guides/upgrading/version-12"
original: "https://nextjs.org/docs/pages/guides/upgrading/version-12"
sourceHash: "6508f2bf1d8e199a11f9d2a7b8cda2f5e18ed653da201cca820d87e3fca7fba4"
---

若要升级至版本 12，请运行以下命令：

```bash filename="Terminal"
npm i next@12 react@17 react-dom@17 eslint-config-next@12
```

```bash filename="Terminal"
yarn add next@12 react@17 react-dom@17 eslint-config-next@12
```

```bash filename="Terminal"
pnpm up next@12 react@17 react-dom@17 eslint-config-next@12
```

```bash filename="Terminal"
bun add next@12 react@17 react-dom@17 eslint-config-next@12
```

> **值得了解**：如果使用 TypeScript，请确保同时将 `@types/react` 和 `@types/react-dom` 升级至相应版本。

### 升级至 12.2 {#upgrading-to-122}

[Middleware](https://nextjs.org/docs/messages/middleware-upgrade-guide)：如果在 `12.2` 之前就已使用 Middleware，请参阅[升级指南](https://nextjs.org/docs/messages/middleware-upgrade-guide)，了解更多信息。

### 升级至 12.0 {#upgrading-to-120}

[最低 Node.js 版本](https://nodejs.org/en/)：最低 Node.js 版本已从 `12.0.0` 提升至 `12.22.0`，这是 Node.js 首个原生支持 ES Modules 的版本。

[最低 React 版本](https://react.dev/learn/add-react-to-an-existing-project)：最低要求的 React 版本为 `17.0.2`。若要升级，可以在终端中运行以下命令：

```bash filename="Terminal"
npm install react@latest react-dom@latest

yarn add react@latest react-dom@latest

pnpm update react@latest react-dom@latest

bun add react@latest react-dom@latest
```

#### SWC 取代 Babel {#swc-replacing-babel}

Next.js 现在使用基于 Rust 的编译器 [SWC](https://swc.rs/) 编译 JavaScript/TypeScript。新编译器编译单个文件时速度最快可达 Babel 的 17 倍，Fast Refresh 最快可达原来的 5 倍。

对于具有[自定义 Babel 配置](/zh-doc-nextjs/docs/pages/guides/babel/)的应用，Next.js 提供完整的向后兼容性。Next.js 默认处理的所有转换，包括 styled-jsx 转换以及对 `getStaticProps` / `getStaticPaths` / `getServerSideProps` 进行 tree-shaking，均已经移植到 Rust。

当应用采用自定义 Babel 配置时，Next.js 会自动退出使用 SWC 编译 JavaScript/TypeScript，回退至与 Next.js 11 相同的 Babel 编译方式。

目前许多需要自定义 Babel 转换的外部库集成，将在不久的将来移植至基于 Rust 的 SWC 转换，包括但不限于：

- Styled Components
- Emotion
- Relay

为便于优先实现有助于你采用 SWC 的转换，请在[此反馈讨论](https://github.com/vercel/next.js/discussions/30174)中提供你的 `.babelrc`。

#### SWC 取代 Terser 进行压缩 {#swc-replacing-terser-for-minification}

你可以通过 `next.config.js` 中的一个标志，选择使用 SWC 替代 Terser 压缩 JavaScript，速度最快可提升至原来的 7 倍：

```js filename="next.config.js"
module.exports = {
  swcMinify: true,
}
```

SWC 压缩暂时采用主动启用的标志，以便在其成为 Next.js 12.1 的默认行为前，能在更多真实 Next.js 应用中进行测试。如果你对压缩有反馈意见，请在[此反馈讨论](https://github.com/vercel/next.js/discussions/30237)中留言。

#### styled-jsx CSS 解析改进 {#improvements-to-styled-jsx-css-parsing}

在基于 Rust 的编译器之上，我们依据 styled-jsx Babel 转换所使用的 CSS 解析器，实现了一个新的 CSS 解析器。新解析器改进了 CSS 的处理方式，遇到无效 CSS 时现在会报错，而过去这些无效 CSS 可能被放过并导致意外行为。

由于这个变更，无效的 CSS 会在开发和 `next build` 期间抛出错误。此变更仅影响 styled-jsx 的使用。

#### `next/image` 的外层包裹元素变更 {#nextimage-changed-wrapping-element}

现在 `next/image` 将 `<img>` 渲染在 `<span>` 内，而不再是 `<div>`。

如果应用存在针对 span 的 CSS（例如 `.container span`），升级至 Next.js 12 后可能错误地匹配 `<Image>` 组件内部的包裹元素。可以将选择器收窄至特定类名，例如 `.container span.item`，并为相关组件添加该 className，例如 `<span className="item" />`，从而避免此问题。

如果应用存在针对 `next/image` 的 `<div>` 标签的 CSS（例如 `.container div`），则可能不再匹配。可以更新为 `.container span`，但更推荐添加一个新的 `<div className="wrapper">` 包裹 `<Image>` 组件，然后用 `.container .wrapper` 之类的选择器匹配它。

`className` prop 不变，仍然会传给底层 `<img>` 元素。

更多信息请参阅[文档](/zh-doc-nextjs/docs/pages/api-reference/components/image/#styling-images)。

#### HMR 连接现在使用 WebSocket {#hmr-connection-now-uses-a-websocket}

此前 Next.js 使用 [Server-Sent Events](https://developer.mozilla.org/docs/Web/API/Server-sent_events) 连接接收 HMR 事件。Next.js 12 改为使用 WebSocket 连接。

某些情况下，当通过代理向 Next.js 开发服务器转发请求时，需要确保正确处理 Upgrade 请求。例如，使用 `nginx` 时需要添加以下配置：

```nginx
location /_next/webpack-hmr {
    proxy_pass http://localhost:3000/_next/webpack-hmr;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
```

如果使用 Apache（2.x），可以添加以下配置以允许连接服务器的 WebSocket。请检查端口、主机名和服务器名称。

```
<VirtualHost *:443>
 # ServerName yourwebsite.local
 ServerName "${WEBSITE_SERVER_NAME}"
 ProxyPass / http://localhost:3000/
 ProxyPassReverse / http://localhost:3000/
 # Next.js 12 uses websocket
 <Location /_next/webpack-hmr>
    RewriteEngine On
    RewriteCond %{QUERY_STRING} transport=websocket [NC]
    RewriteCond %{HTTP:Upgrade} websocket [NC]
    RewriteCond %{HTTP:Connection} upgrade [NC]
    RewriteRule /(.*) ws://localhost:3000/_next/webpack-hmr/$1 [P,L]
    ProxyPass ws://localhost:3000/_next/webpack-hmr retry=0 timeout=30
    ProxyPassReverse ws://localhost:3000/_next/webpack-hmr
 </Location>
</VirtualHost>
```

对于 `express` 等自定义服务器，可能需要使用 `app.all` 确保正确传递请求，例如：

```js
app.all('/_next/webpack-hmr', (req, res) => {
  nextjsRequestHandler(req, res)
})
```

> **注意**：在 Next.js 16 中，HMR WebSocket 路径已从 `/_next/webpack-hmr` 改名为 `/_next/hmr`。

#### 移除 Webpack 4 支持 {#webpack-4-support-has-been-removed}

如果已经使用 webpack 5，可以跳过本节。

Next.js 11 已采用 webpack 5 作为默认编译工具。正如 [webpack 5 升级文档](https://nextjs.org/docs/messages/webpack5)中所说明，Next.js 12 移除了对 webpack 4 的支持。

如果应用仍通过退出标志使用 webpack 4，现在将看到一个指向 [webpack 5 升级文档](https://nextjs.org/docs/messages/webpack5)的错误。

#### `target` 选项已弃用 {#target-option-deprecated}

如果 `next.config.js` 中没有 `target`，可以跳过本节。

`target` 选项已弃用，取而代之的是对运行页面所需依赖进行追踪的内置支持。

在 `next build` 期间，Next.js 会自动追踪每个页面及其依赖，以确定部署应用生产版本所需的全部文件。

如果目前将 `target` 选项设置为 `serverless`，请阅读[如何利用新的输出功能的文档](/zh-doc-nextjs/docs/pages/api-reference/config/next-config-js/output/)。
