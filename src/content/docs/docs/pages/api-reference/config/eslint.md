---
title: "ESLint"
slug: "docs/pages/api-reference/config/eslint"
original: "https://nextjs.org/docs/pages/api-reference/config/eslint"
sourceHash: "9f125fe98c95af034564fc84fce02e1a0fd22e8c491379bd3f4b3c79ec936c54"
---

Next.js 提供 ESLint 配置包 [`eslint-config-next`](https://www.npmjs.com/package/eslint-config-next)，让你轻松发现应用中的常见问题。它包含 [`@next/eslint-plugin-next`](https://www.npmjs.com/package/@next/eslint-plugin-next) 插件，以及 [`eslint-plugin-react`](https://www.npmjs.com/package/eslint-plugin-react) 和 [`eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks) 的推荐规则集。

该包提供两种主要配置：

- **`eslint-config-next`**：基础配置，包含 Next.js、React 和 React Hooks 规则。支持 JavaScript 和 TypeScript 文件。
- **`eslint-config-next/core-web-vitals`**：包含基础配置的全部内容，并将影响 [Core Web Vitals](https://web.dev/vitals/) 的规则从警告升级为错误。推荐用于大多数项目。

此外，对于 TypeScript 项目：

- **`eslint-config-next/typescript`**：添加来自 [`typescript-eslint`](https://typescript-eslint.io/) 的 TypeScript 专用 lint 规则。将其与基础配置或 core-web-vitals 配置一起使用。

## 设置 ESLint {#setup-eslint}

通过 ESLint CLI（flat config）快速启用 lint：

1. 安装 ESLint 和 Next.js 配置：

   ```bash package="pnpm"
   pnpm add -D eslint eslint-config-next
   ```

   ```bash package="npm"
   npm i -D eslint eslint-config-next
   ```

   ```bash package="yarn"
   yarn add --dev eslint eslint-config-next
   ```

   ```bash package="bun"
   bun add -d eslint eslint-config-next
   ```

2. 创建包含 Next.js 配置的 `eslint.config.mjs`：

   ```js filename="eslint.config.mjs"
   import { defineConfig, globalIgnores } from 'eslint/config'
   import nextVitals from 'eslint-config-next/core-web-vitals'

   const eslintConfig = defineConfig([
     ...nextVitals,
     // Override default ignores of eslint-config-next.
     globalIgnores([
       // Default ignores of eslint-config-next:
       '.next/**',
       'out/**',
       'build/**',
       'next-env.d.ts',
     ]),
   ])

   export default eslintConfig
   ```

3. 运行 ESLint：

   ```bash package="pnpm"
   pnpm exec eslint .
   ```

   ```bash package="npm"
   npx eslint .
   ```

   ```bash package="yarn"
   yarn eslint .
   ```

   ```bash package="bun"
   bunx eslint .
   ```

> **提示：**
>
> - `eslint-config-next` 支持 ESLint 9 和 ESLint 10。ESLint 10 要求 Node.js `^20.19.0`、`^22.13.0` 或 `>=24`。
> - 从 `eslint-config-next@16.4.0` 开始，默认 React 版本检测可在 ESLint 10 中工作。可以移除为解决 `context.getFilename` 错误而添加的 `settings.react.version` 覆盖设置。
> - `eslint-config-next` 所含部分插件尚未将 ESLint 10 列入 peer dependencies，因此包管理器可能显示 peer dependency 警告，或在启用严格 peer dependencies 时失败。

## 参考 {#reference}

`eslint-config-next` 包包含以下 ESLint 插件的 `recommended` 规则集：

- [`eslint-plugin-react`](https://www.npmjs.com/package/eslint-plugin-react)
- [`eslint-plugin-react-hooks`](https://www.npmjs.com/package/eslint-plugin-react-hooks)
- [`@next/eslint-plugin-next`](https://www.npmjs.com/package/@next/eslint-plugin-next)

### 规则 {#rules}

所包含的 `@next/eslint-plugin-next` 规则如下：

| 在推荐配置中启用 | 规则 | 说明 |
| :---: | --- | --- |
| ✓ | [@next/next/google-font-display](https://nextjs.org/docs/messages/google-font-display) | 强制 Google Fonts 使用 font-display 行为。 |
| ✓ | [@next/next/google-font-preconnect](https://nextjs.org/docs/messages/google-font-preconnect) | 确保在 Google Fonts 中使用 `preconnect`。 |
| ✓ | [@next/next/inline-script-id](https://nextjs.org/docs/messages/inline-script-id) | 强制使用内联内容的 `next/script` 组件具有 `id` 属性。 |
| ✓ | [@next/next/next-script-for-ga](https://nextjs.org/docs/messages/next-script-for-ga) | 使用 Google Analytics 内联脚本时优先选择 `next/script` 组件。 |
| ✓ | [@next/next/no-assign-module-variable](https://nextjs.org/docs/messages/no-assign-module-variable) | 禁止为 `module` 变量赋值。 |
| ✓ | [@next/next/no-async-client-component](https://nextjs.org/docs/messages/no-async-client-component) | 禁止 Client Components 为异步函数。 |
| ✓ | [@next/next/no-before-interactive-script-outside-document](https://nextjs.org/docs/messages/no-before-interactive-script-outside-document) | 禁止在 `pages/_document.js` 之外使用 `next/script` 的 `beforeInteractive` 策略。 |
| ✓ | [@next/next/no-css-tags](https://nextjs.org/docs/messages/no-css-tags) | 禁止手动编写样式表标签。 |
| ✓ | [@next/next/no-document-import-in-page](https://nextjs.org/docs/messages/no-document-import-in-page) | 禁止在 `pages/_document.js` 之外导入 `next/document`。 |
| ✓ | [@next/next/no-duplicate-head](https://nextjs.org/docs/messages/no-duplicate-head) | 禁止在 `pages/_document.js` 中重复使用 `<Head>`。 |
| ✓ | [@next/next/no-head-element](https://nextjs.org/docs/messages/no-head-element) | 禁止使用 `<head>` 元素。 |
| ✓ | [@next/next/no-head-import-in-document](https://nextjs.org/docs/messages/no-head-import-in-document) | 禁止在 `pages/_document.js` 中使用 `next/head`。 |
| ✓ | [@next/next/no-html-link-for-pages](https://nextjs.org/docs/messages/no-html-link-for-pages) | 禁止使用 `<a>` 元素导航到 Next.js 内部页面。 |
| ✓ | [@next/next/no-img-element](https://nextjs.org/docs/messages/no-img-element) | 禁止使用 `<img>` 元素，避免 LCP 变慢和带宽开销增加。 |
| ✓ | [@next/next/no-page-custom-font](https://nextjs.org/docs/messages/no-page-custom-font) | 禁止仅用于单页面的自定义字体。 |
| ✓ | [@next/next/no-script-component-in-head](https://nextjs.org/docs/messages/no-script-component-in-head) | 禁止在 `next/head` 组件中使用 `next/script`。 |
| ✓ | [@next/next/no-styled-jsx-in-document](https://nextjs.org/docs/messages/no-styled-jsx-in-document) | 禁止在 `pages/_document.js` 中使用 `styled-jsx`。 |
| ✓ | [@next/next/no-sync-scripts](https://nextjs.org/docs/messages/no-sync-scripts) | 禁止同步脚本。 |
| ✓ | [@next/next/no-title-in-document-head](https://nextjs.org/docs/messages/no-title-in-document-head) | 禁止将 `<title>` 与来自 `next/document` 的 `Head` 组件一起使用。 |
| ✓ | @next/next/no-typos | 防止 [Next.js 数据获取函数](/zh-doc-nextjs/docs/pages/building-your-application/data-fetching/)中的常见拼写错误。 |
| ✓ | [@next/next/no-unwanted-polyfillio](https://nextjs.org/docs/messages/no-unwanted-polyfillio) | 防止来自 Polyfill.io 的重复 polyfill。 |

建议使用合适的[集成方式](https://eslint.org/docs/user-guide/integrations#editors)，以便在开发期间直接在代码编辑器中查看警告和错误。

<details>
<summary>移除 next lint</summary>

从 Next.js 16 开始，`next lint` 已被移除。

作为此次移除的一部分，Next 配置文件中的 `eslint` 选项已不再需要，可以安全地删除。

</details>

## 示例 {#examples}

### 指定 monorepo 内的根目录 {#specifying-a-root-directory-within-a-monorepo}

如果在 Next.js 未安装于根目录的项目（例如 monorepo）中使用 `@next/eslint-plugin-next`，可以通过 `eslint.config.mjs` 中的 `settings` 属性告诉 `@next/eslint-plugin-next` 到何处查找 Next.js 应用：

```js filename="eslint.config.mjs"
import { defineConfig } from 'eslint/config'
import eslintNextPlugin from '@next/eslint-plugin-next'

const eslintConfig = defineConfig([
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      '@next/next': eslintNextPlugin,
    },
    settings: {
      next: {
        rootDir: 'packages/my-app/',
      },
    },
  },
])

export default eslintConfig
```

`rootDir` 可以是路径（相对或绝对）、glob（例如 `"packages/*/"`），或路径和/或 glob 的数组。

### 禁用规则 {#disabling-rules}

如果希望修改或禁用受支持插件（`react`、`react-hooks`、`next`）所提供的任何规则，可以直接使用 `eslint.config.mjs` 中的 `rules` 属性进行更改：

```js filename="eslint.config.mjs"
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      'react/no-unescaped-entities': 'off',
      '@next/next/no-page-custom-font': 'off',
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
])

export default eslintConfig
```

### 与 Core Web Vitals 一起使用 {#with-core-web-vitals}

在 ESLint 配置中启用 `eslint-config-next/core-web-vitals` 配置。

```js filename="eslint.config.mjs"
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
])

export default eslintConfig
```

`eslint-config-next/core-web-vitals` 将 `@next/eslint-plugin-next` 中的某些 lint 规则从警告升级为错误，以帮助改善 [Core Web Vitals](https://web.dev/vitals/) 指标。

> 对于使用 [Create Next App](/zh-doc-nextjs/docs/app/api-reference/cli/create-next-app/) 构建的新应用，自动包含 `eslint-config-next/core-web-vitals` 配置。

### 与 TypeScript 一起使用 {#with-typescript}

除了 Next.js ESLint 规则，`create-next-app --typescript` 还会通过 `eslint-config-next/typescript` 向配置添加 TypeScript 专用 lint 规则：

```js filename="eslint.config.mjs"
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
])

export default eslintConfig
```

这些规则基于 [`plugin:@typescript-eslint/recommended`](https://typescript-eslint.io/linting/configs#recommended)。
更多详情请参阅 [typescript-eslint > Configs](https://typescript-eslint.io/linting/configs)。

#### 与 TypeScript 7 一起使用 {#with-typescript-7}

使用 TypeScript 7 时，`eslint-config-next` 仍然需要为 `typescript-eslint` 提供 TypeScript 6 编译器 API。直接将 TypeScript 7 安装为 `typescript` 会使 ESLint 配置加载失败。

使用 npm 时，请在 `package.json` 中使用以下别名，执行 `npm install`：

```json filename="package.json"
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@7.0.2",
    "typescript": "npm:@typescript/typescript6@6.0.2"
  }
}
```

这使 lint 工具获得 TypeScript 6 API，而 `tsc` 运行 TypeScript 7。`tsc6` 命令运行 TypeScript 6。

参阅 Microsoft 的[并行安装说明](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0)和关于原生 TypeScript 7 支持的 [typescript-eslint 跟踪 issue](https://github.com/typescript-eslint/typescript-eslint/issues/10940)。

### 与 Prettier 一起使用 {#with-prettier}

ESLint 也包含代码格式化规则，可能与已有的 [Prettier](https://prettier.io/) 配置冲突。建议在 ESLint 配置中包含 [eslint-config-prettier](https://github.com/prettier/eslint-config-prettier)，使 ESLint 和 Prettier 能够协同工作。

首先，安装依赖：

```bash package="pnpm"
pnpm add -D eslint-config-prettier
```

```bash package="npm"
npm i -D eslint-config-prettier
```

```bash package="yarn"
yarn add --dev eslint-config-prettier
```

```bash package="bun"
bun add -d eslint-config-prettier
```

然后将 `prettier` 添加至已有 ESLint 配置：

```js filename="eslint.config.mjs"
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import prettier from 'eslint-config-prettier/flat'

const eslintConfig = defineConfig([
  ...nextVitals,
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
])

export default eslintConfig
```

### 对暂存文件运行 lint {#running-lint-on-staged-files}

如果希望使用 ESLint 与 [lint-staged](https://github.com/okonet/lint-staged) 配合，对 Git 暂存文件运行 linter，请将以下内容添加至项目根目录的 `.lintstagedrc.js` 文件中：

```js filename=".lintstagedrc.js"
const path = require('path')

const buildEslintCommand = (filenames) =>
  `eslint --fix ${filenames
    .map((f) => `"${path.relative(process.cwd(), f)}"`)
    .join(' ')}`

module.exports = {
  '*.{js,jsx,ts,tsx}': [buildEslintCommand],
}
```

## 迁移现有配置 {#migrating-existing-config}

如果应用已配置 ESLint，根据现有设置，有两种方式可以集成 Next.js lint 规则。

#### 直接使用插件 {#using-the-plugin-directly}

如果已有以下任何配置，请直接使用 `@next/eslint-plugin-next`：

- 单独安装或通过其他配置（如 `airbnb` 或 `react-app`）安装了有冲突的插件：
  - `react`
  - `react-hooks`
  - `jsx-a11y`
  - `import`
- 与 Next.js 默认配置不同的自定义 `parserOptions`（仅当你已[自定义 Babel 配置](/zh-doc-nextjs/docs/pages/guides/babel/)时）。
- 带有自定义 Node.js 和/或 TypeScript [解析器](https://github.com/benmosher/eslint-plugin-import#resolvers)的 `eslint-plugin-import`。

在这些情况下，直接使用 `@next/eslint-plugin-next` 以避免冲突：

首先，安装插件：

```bash package="pnpm"
pnpm add -D @next/eslint-plugin-next
```

```bash package="npm"
npm i -D @next/eslint-plugin-next
```

```bash package="yarn"
yarn add --dev @next/eslint-plugin-next
```

```bash package="bun"
bun add -d @next/eslint-plugin-next
```

然后，将其添加至 ESLint 配置：

```js filename="eslint.config.mjs"
import { defineConfig } from 'eslint/config'
import nextPlugin from '@next/eslint-plugin-next'

const eslintConfig = defineConfig([
  // Your other configurations...
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
    },
  },
])

export default eslintConfig
```

这种方式消除了在多个配置之间导入相同插件或解析器时可能发生的冲突或错误风险。

#### 添加到现有配置 {#adding-to-existing-config}

如果要将 Next.js 添加到现有 ESLint 设置，请将 Next.js 配置展开到数组中：

```js filename="eslint.config.mjs"
import nextConfig from 'eslint-config-next/core-web-vitals'
// Your other config imports...

const eslintConfig = [
  // Your other configurations...
  ...nextConfig,
]

export default eslintConfig
```

展开 `...nextConfig` 时，会添加多个配置对象，其中包含文件模式、插件、规则、忽略项和解析器设置。ESLint 按顺序应用配置，因此对于匹配的文件，后面的规则可覆盖前面的规则。

> **提示：** 此方式适合简单直接的配置。如果现有配置较复杂，有特定文件模式或相冲突的插件配置，请考虑直接使用插件（如上所示），以获得更细粒度的控制。

| 版本 | 变化 |
| --- | --- |
| `v16.4.0` | `eslint-config-next` 新增 ESLint 10 兼容性，包括对默认 React 版本检测的支持。 |
| `v16.0.0` | 移除 `next lint` 和 `next.config.js` 中的 `eslint` 选项，改用 ESLint CLI。提供 [codemod](/zh-doc-nextjs/docs/app/guides/upgrading/codemods/#migrate-from-next-lint-to-eslint-cli) 帮助迁移。 |
