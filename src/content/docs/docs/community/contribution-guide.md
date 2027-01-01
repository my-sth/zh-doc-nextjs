---
title: "文档贡献指南"
slug: "docs/community/contribution-guide"
original: "https://nextjs.org/docs/community/contribution-guide"
sourceHash: "8f43c8a0aa59dbaa71773f1895c25a3c549113bb05e31916a7f8064aeb7945cf"
---

欢迎阅读 Next.js 文档贡献指南！很高兴你来到这里。

本页提供如何编辑 Next.js 文档的说明。我们的目标是让社区中的每个人都能参与贡献并改进文档。

## 为什么贡献？ {#why-contribute}

开源工作永远不会结束，文档也是如此。贡献文档既是初学者参与开源的好方式，也能让经验丰富的开发者阐明更复杂的话题，并与社区分享知识。

通过为 Next.js 文档作出贡献，你正在帮助我们为所有开发者构建更完善的学习资源。无论发现了拼写错误、令人困惑的章节，还是意识到某个主题尚未覆盖，我们都欢迎并感谢你的贡献。

## 如何贡献 {#how-to-contribute}

文档内容位于 [Next.js 仓库](https://github.com/vercel/next.js/tree/canary/docs)。要参与贡献，可以直接在 GitHub 上编辑文件，也可以克隆仓库后在本地编辑。

### GitHub 工作流 {#github-workflow}

如果刚开始使用 GitHub，建议阅读 [GitHub 开源指南](https://opensource.guide/how-to-contribute/#opening-a-pull-request)，了解如何 fork 仓库、创建分支及提交 Pull Request。

> **提示**：底层文档代码位于一个同步至 Next.js 公共仓库的私有代码库中。这意味着无法在本地预览整个文档站。但 Pull Request 合并后，就能在 [nextjs.org](/zh-doc-nextjs/docs/) 上看到修改。

### 编写 MDX {#writing-mdx}

文档使用 [MDX](https://mdxjs.com/) 编写，这是一种支持 JSX 语法的 Markdown 格式，使我们能够在文档中嵌入 React 组件。有关 Markdown 语法的简要介绍，请参阅 [GitHub Markdown 指南](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax)。

### VSCode {#vscode}

#### 在本地预览修改 {#previewing-changes-locally}

VSCode 内置 Markdown 预览器，可以在本地查看编辑内容。要为 MDX 文件启用预览器，需要在用户设置中添加一个配置选项。

打开命令面板（Mac 上为 `⌘ + ⇧ + P`，Windows 上为 `Ctrl + Shift + P`），搜索 `Preferences: Open User Settings (JSON)`。

然后在 `settings.json` 文件中添加以下一行：

```json filename="settings.json"
{
  "files.associations": {
    "*.mdx": "markdown"
  }
}
```

接下来再次打开命令面板，搜索 `Markdown: Preview File` 或 `Markdown: Open Preview to the Side`。这会打开预览窗口，让你查看格式化后的修改。

#### 扩展 {#extensions}

我们还为 VSCode 用户推荐以下扩展：

- [MDX](https://marketplace.visualstudio.com/items?itemName=unifiedjs.vscode-mdx)：为 MDX 提供 IntelliSense 和语法高亮。
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)：保存时格式化 MDX 文件。

### 审查流程 {#review-process}

提交贡献后，Next.js 团队或开发者体验团队会审查修改、提供反馈，并在准备就绪时合并 Pull Request。

如果有疑问或需要进一步帮助，请在 PR 的评论中告诉我们。感谢你为 Next.js 文档作出的贡献，也感谢你成为社区的一员！

> **技巧：** 在提交 PR 前运行 `pnpm prettier-fix`，以执行 Prettier 格式化。

## 文件结构 {#file-structure}

文档采用**文件系统路由**。[ `/docs`](https://github.com/vercel/next.js/tree/canary/docs) 中的每一个文件夹及文件都代表一个路由段。这些路由段用于生成 URL 路径、导航及面包屑。

文件结构反映了网站上的导航。默认情况下，导航项按字母顺序排列。不过，可以通过在文件夹或文件名之前添加两位数字前缀（`00-`）调整导航项的顺序。

例如，[函数 API 参考](/zh-doc-nextjs/docs/app/api-reference/functions/)中的页面按字母顺序排列，因为这样更利于开发者查找特定函数：

```txt
04-functions
├── after.mdx
├── cacheLife.mdx
├── cacheTag.mdx
└── ...
```

而在 [App Router 部分](/zh-doc-nextjs/docs/app/)，文件使用两位数字作为前缀，按开发者应当学习这些概念的顺序排列：

```txt
01-getting-started
├── 01-installation.mdx
├── 02-project-structure.mdx
├── 03-layouts-and-pages.mdx
└── ...
```

如需快速查找页面，可以使用 `⌘ + P`（Mac）或 `Ctrl + P`（Windows）打开 VSCode 搜索栏，随后输入要查找的页面 slug，例如 `installation`。

> **为什么不使用 manifest？**
>
> 我们曾考虑使用 manifest 文件（另一种流行的生成文档导航的方式），但发现 manifest 很快就会与文件不同步。文件系统路由迫使我们思考文档结构，也更符合 Next.js 的原生方式。

## 元数据 {#metadata}

每个页面在文件顶部都有一个由三条短横线分隔的元数据块。

### 必填字段 {#required-fields}

以下字段是**必填**的：

| 字段 | 说明 |
| --- | --- |
| `title` | 页面的 `<h1>` 标题，用于 SEO 和 OG 图片。 |
| `description` | 页面的描述，用于 SEO 的 `<meta name="description">` 标签。 |

```yaml filename="required-fields.mdx"
---
title: Page Title
description: Page Description
---
```

良好实践是将页面标题限制在 2–3 个单词（例如 Optimizing Images），描述限制在 1–2 句话（例如 Learn how to optimize images in Next.js）。

### 可选字段 {#optional-fields}

以下字段是**可选**的：

| 字段 | 说明 |
| --- | --- |
| `nav_title` | 覆盖导航中的页面标题。当页面标题太长而无法显示时很有用。如果未提供，则使用 `title` 字段。 |
| `source` | 将内容引入共享页面，参见[共享页面](#shared-pages)。 |
| `related` | 文档底部的相关页面列表，会自动转化为卡片，参见[相关链接](#related-links)。 |
| `version` | 开发阶段，例如 `experimental`、`legacy`、`unstable`、`RC`。 |

```yaml filename="optional-fields.mdx"
---
nav_title: Nav Item Title
source: app/building-your-application/optimizing/images
related:
  description: See the image component API reference.
  links:
    - app/api-reference/components/image
version: experimental
---
```

## `App` 与 `Pages` 文档 {#app-and-pages-docs}

由于 **App Router** 和 **Pages Router** 的大部分特性完全不同，其文档分别放在独立的部分（`02-app` 和 `03-pages`）。不过，其中也有一些共享的特性。

### 共享页面 {#shared-pages}

为了避免内容重复以及内容变得不同步的风险，我们使用 `source` 字段将一个页面的内容引入另一个页面。例如，`<Link>` 组件在 **App** 和 **Pages** 中的行为*大体*相同。无需复制内容，可以将 `app/.../link.mdx` 中的内容引入 `pages/.../link.mdx`：

```mdx filename="app/.../link.mdx"
---
title: <Link>
description: API reference for the <Link> component.
---

This API reference will help you understand how to use the props
and configuration options available for the Link Component.
```

```mdx filename="pages/.../link.mdx"
---
title: <Link>
description: API reference for the <Link> component.
source: app/api-reference/components/link
---

{/* DO NOT EDIT THIS PAGE. */}
{/* The content of this page is pulled from the source above. */}
```

这样，就可以在一个位置编辑内容，并在两个部分中反映修改。

### 共享内容 {#shared-content}

在共享页面中，有时可能包含 **App Router** 或 **Pages Router** 特有的内容。例如，`<Link>` 组件具有仅适用于 **Pages**、不适用于 **App** 的 `shallow` 属性。

为了确保内容仅在正确的路由器中显示，可以将内容块包裹在 `<AppOnly>` 或 `<PagesOnly>` 组件中：

```mdx filename="app/.../link.mdx"
This content is shared between App and Pages.

<PagesOnly>

This content will only be shown on the Pages docs.

</PagesOnly>

This content is shared between App and Pages.
```

你可能会将这些组件用于示例和代码块。

## 代码块 {#code-blocks}

代码块应包含一个可以复制并粘贴的最小可运行示例。这意味着代码应该能够在无需额外配置的情况下运行。

例如，如果正在展示如何使用 `<Link>` 组件，就应包含 `import` 语句及 `<Link>` 组件本身。

```tsx filename="app/page.tsx"
import Link from 'next/link'

export default function Page() {
  return <Link href="/about">About</Link>
}
```

提交示例之前，务必在本地运行这些示例。这有助于确保代码已更新且能够工作。

### 语言与文件名 {#language-and-filename}

代码块应具有包含语言和 `filename` 的头部信息。例如：

````mdx filename="code-example.mdx"
```tsx filename="app/page.tsx"
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```
````

对于 CLI 命令，使用 `package` 属性来展示不同包管理器各自的命令：

````mdx filename="code-example.mdx"
```bash package="pnpm"
pnpm create next-app
```

```bash package="npm"
npx create-next-app@latest
```

```bash package="yarn"
yarn create next-app
```

```bash package="bun"
bun create next-app
```
````

文档中的大部分示例以 `tsx` 和 `jsx` 编写，少量使用 `bash`。不过，可以使用任意受支持的语言，这里是[完整列表](https://github.com/shikijs/shiki/blob/main/docs/languages.md#all-languages)。

编写 JavaScript 代码块时，我们采用以下语言和扩展名组合。

| | 语言 | 扩展名 |
| --- | --- | --- |
| 包含 JSX 代码的 JavaScript 文件 | ` ```jsx ` | .js |
| 不包含 JSX 的 JavaScript 文件 | ` ```js ` | .js |
| 包含 JSX 的 TypeScript 文件 | ` ```tsx ` | .tsx |
| 不包含 JSX 的 TypeScript 文件 | ` ```ts ` | .ts |

> **提示**：
>
> - 确保对包含 **JSX** 代码的 JavaScript 文件使用 **`.js`** 扩展名。
> - 例如，` ```jsx filename="app/layout.js" `。

### TS 和 JS 切换器 {#ts-and-js-switcher}

添加语言切换器，以便在 TypeScript 与 JavaScript 之间切换。代码块应先提供 TypeScript 版本，同时提供 JavaScript 版本，以适应不同用户的需求。

目前，我们依次编写 TS 与 JS 示例，并使用 `switcher` 属性将它们关联起来：

````mdx filename="code-example.mdx"
```tsx filename="app/page.tsx" switcher

```

```jsx filename="app/page.js" switcher

```
````

> **提示**：未来计划自动将 TypeScript 代码片段编译为 JavaScript。在此之前，可以使用 [transform.tools](https://transform.tools/typescript-to-javascript)。

### 行高亮 {#line-highlighting}

代码行可以高亮显示，这在想要引起用户对某个特定代码部分的注意时很有用。可以通过向 `highlight` 属性传递数字来高亮指定行。

**单行：** `highlight={1}`

```tsx filename="app/page.tsx" {1}
import Link from 'next/link'

export default function Page() {
  return <Link href="/about">About</Link>
}
```

**多行：** `highlight={1,3}`

```tsx filename="app/page.tsx" highlight={1,3}
import Link from 'next/link'

export default function Page() {
  return <Link href="/about">About</Link>
}
```

**行范围：** `highlight={1-5}`

```tsx filename="app/page.tsx" highlight={1-5}
import Link from 'next/link'

export default function Page() {
  return <Link href="/about">About</Link>
}
```

## 图标 {#icons}

以下图标可在文档中使用：

```mdx filename="mdx-icon.mdx"
<Check size={18} />
<Cross size={18} />
```

**输出：**

<span aria-label="Check" style="color: #22863a; font-size: 18px">✓</span> <span aria-label="Cross" style="color: #cb2431; font-size: 18px">×</span>

我们不会在文档中使用 Emoji。

## 提示 {#notes}

对于重要但非关键的信息，可以使用提示。提示是一种在不让用户偏离主要内容的情况下补充信息的好方式。

```mdx filename="notes.mdx"
> **Good to know**: This is a single line note.

> **Good to know**:
>
> - We also use this format for multi-line notes.
> - There are sometimes multiple items worth knowing or keeping in mind.
```

**输出：**

> **提示**：这是单行提示。

> **提示**：
>
> - 我们也将这一格式用于多行提示。
> - 有时，会有多个值得了解或牢记的事项。

## 相关链接 {#related-links}

相关链接通过添加指向合乎逻辑的下一步的链接，引导用户的学习过程。

- 链接将以卡片形式显示在页面主要内容下方。
- 对于包含子页面的页面，链接将自动生成。

使用页面元数据中的 `related` 字段创建相关链接。

```yaml filename="example.mdx"
---
related:
  description: Learn how to quickly get started with your first application.
  links:
    - app/building-your-application/routing/defining-routes
    - app/building-your-application/data-fetching
    - app/api-reference/file-conventions/page
---
```

### 嵌套字段 {#nested-fields}

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| `title` | 可选 | 卡片列表的标题，默认为 **Next Steps**。 |
| `description` | 可选 | 卡片列表的描述。 |
| `links` | 必填 | 指向其他文档页面的链接列表。每个列表项都应为相对 URL 路径（不带前置斜杠），例如 `app/api-reference/file-conventions/page`。 |

## 图示 {#diagrams}

图示非常适合解释复杂概念。我们使用 [Figma](https://www.figma.com/) 创建图示，并遵循 Vercel 的设计指南。

目前，图示位于我们的私有 Next.js 站点的 `/public` 文件夹中。如果希望更新或添加图示，请在 [GitHub issue](https://github.com/vercel/next.js/issues/new?assignees=&labels=template%3A+documentation&projects=&template=4.docs_request.yml&title=Docs%3A+) 中提出你的想法。

## 自定义组件和 HTML {#custom-components-and-html}

以下是文档可用的 React 组件：`<Image />`（next/image）、`<PagesOnly />`、`<AppOnly />`、`<Cross />` 和 `<Check />`。除了 `<details>` 标签以外，我们不允许在文档中直接使用原始 HTML。

如果有新组件的想法，请创建一个 [GitHub issue](https://github.com/vercel/next.js/issues/new/choose)。

## 风格指南 {#style-guide}

本节面向刚开始技术写作的人，提供编写文档的指导原则。

### 页面模板 {#page-templates}

尽管没有严格的页面模板，但文档中会不断出现以下页面章节：

- **概述：** 页面的第一段应告诉用户特性是什么、用于什么目的，随后提供最小可运行示例或对应的 API 参考。
- **约定：** 如果特性具有约定，应在此解释。
- **示例：** 展示如何在不同应用场景中使用该特性。
- **API 表格：** API 页面应在顶部提供概览表格，并在可能时提供跳转到对应章节的链接。
- **下一步（相关链接）：** 添加指向相关页面的链接，引导用户的学习过程。

可按需添加这些章节。

### 页面类型 {#page-types}

文档页面还分为两类：概念和参考。

- **概念**页面用于解释某个概念或特性。它们通常更长，包含的信息比参考页面更多。在 Next.js 文档中，概念页面位于 **Building Your Application**（构建应用）部分。
- **参考**页面用于解释特定 API。它们通常较短且更加聚焦。在 Next.js 文档中，参考页面位于 **API Reference**（API 参考）部分。

> **提示**：根据所贡献的页面，可能需要遵循不同的语气和风格。例如，概念页面更具指导性，并使用 *you*（你）来称呼用户。参考页面更具技术性，更多使用 “create, update, accept”（创建、更新、接受）等祈使词语，且倾向于省略 *you*。

### 语气 {#voice}

以下是保持文档风格与语气一致的一些指导原则：

- 使用清晰、简洁的句子，避免离题。
  - 如果发现用了很多逗号，考虑将句子拆分成多句话或改用列表。
  - 用更简单的词语替换复杂词汇。例如使用 *use* 而非 *utilize*。
- 注意 *this* 一词。它可能产生歧义和困惑，如果指代不清楚，不必害怕重复主语。
  - 例如，使用 *Next.js uses React*（Next.js 使用 React），而不是 *Next.js uses this*（Next.js 使用这个）。
- 使用主动语态而不是被动语态。主动句更容易阅读。
  - 例如，使用 *Next.js uses React* 而不是 *React is used by Next.js*。
  - 如果发现使用了 *was* 与 *by* 等词，可能正在使用被动语态。
- 避免使用 *easy*、*quick*、*simple*、*just* 等词。这些词具有主观性，可能让用户感到挫败。
- 避免使用 *don't*、*can't*、*won't* 等否定词。这可能使读者感到挫败。
  - 例如，使用 *“You can use the `Link` component to create links between pages”*（可以使用 `Link` 组件创建页面之间的链接），而不是 *“Don't use the `<a>` tag to create links between pages”*（不要使用 `<a>` 标签创建页面之间的链接）。
- 使用第二人称（you/your）。这样更亲切、更有吸引力。
- 使用性别中立的语言。在指代受众时，使用 *developers*、*users* 或 *readers*（开发者、用户或读者）。
- 如果添加代码示例，请确保它们格式正确并能够运行。

虽然这些指导原则并不详尽，但应该能帮助你入门。如果希望深入了解技术写作，可以查看 [Google 技术写作课程](https://developers.google.com/tech-writing/overview)。

---

感谢你为文档作出贡献，并成为 Next.js 社区的一员！
