---
title: "如何在 Next.js 中使用 Sass"
slug: "docs/pages/guides/sass"
original: "https://nextjs.org/docs/pages/guides/sass"
sourceHash: "d4768ee6d7dd6265b58467c254652f89f962c97f8f982911f317b1657e19b4ba"
---

安装 Sass 包之后，Next.js 内置对使用 `.scss` 和 `.sass` 扩展名集成 Sass 的支持。可以通过 CSS Modules，使用 `.module.scss` 或 `.module.sass` 扩展名实现组件级 Sass 样式。

首先安装 [`sass`](https://github.com/sass/sass)：

```bash package="pnpm"
pnpm add -D sass
```

```bash package="npm"
npm install --save-dev sass
```

```bash package="yarn"
yarn add -D sass
```

```bash package="bun"
bun add -D sass
```

> **提示：**
>
> Sass 支持[两种不同语法](https://sass-lang.com/documentation/syntax)，各有自己的扩展名。`.scss` 扩展名需要使用 [SCSS 语法](https://sass-lang.com/documentation/syntax#scss)，`.sass` 扩展名则需要使用[缩进语法（“Sass”）](https://sass-lang.com/documentation/syntax#the-indented-syntax)。
>
> 如果不知道如何选择，可以先使用 `.scss` 扩展名，它是 CSS 的超集，不需要学习缩进语法（“Sass”）。

### 自定义 Sass 选项 {#customizing-sass-options}

如果想配置 Sass 选项，可在 `next.config` 中使用 `sassOptions`。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  sassOptions: {
    additionalData: `$var: red;`,
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */

const nextConfig = {
  sassOptions: {
    additionalData: `$var: red;`,
  },
}

module.exports = nextConfig
```

#### 实现 {#implementation}

可以通过 `implementation` 属性指定要使用的 Sass 实现。默认情况下，Next.js 使用 [`sass`](https://www.npmjs.com/package/sass) 包。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  sassOptions: {
    implementation: 'sass-embedded',
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
/** @type {import('next').NextConfig} */

const nextConfig = {
  sassOptions: {
    implementation: 'sass-embedded',
  },
}

module.exports = nextConfig
```

### Sass 变量 {#sass-variables}

Next.js 支持从 CSS Module 文件导出的 Sass 变量。

例如，使用已导出的 Sass 变量 `primaryColor`：

```scss filename="app/variables.module.scss"
$primary-color: #64ff00;

:export {
  primaryColor: $primary-color;
}
```

```jsx filename="pages/_app.js"
import variables from '../styles/variables.module.scss'

export default function MyApp({ Component, pageProps }) {
  return (
    <Layout color={variables.primaryColor}>
      <Component {...pageProps} />
    </Layout>
  )
}
```
