---
title: "如何在 Next.js 中配置 PostCSS"
slug: "docs/pages/guides/post-css"
original: "https://nextjs.org/docs/pages/guides/post-css"
sourceHash: "d74e3b76467f99ee9316f3989aa3b42409b17628a6c6a87233935d776752c985"
---

## 默认行为 {#default-behavior}

Next.js 使用 PostCSS 编译其[内置 CSS 支持](/zh-doc-nextjs/docs/app/getting-started/css/)中的 CSS。

无需配置，Next.js 开箱即用地对 CSS 进行以下转换：

- [Autoprefixer](https://github.com/postcss/autoprefixer) 自动为 CSS 规则添加浏览器厂商前缀（向后兼容至 IE11）。
- 修复[跨浏览器的 Flexbox 缺陷](https://github.com/philipwalton/flexbugs)，使其行为符合[规范](https://www.w3.org/TR/css-flexbox-1/)。
- 自动编译新的 CSS 特性，使其兼容 Internet Explorer 11：
  - [`all` 属性](https://developer.mozilla.org/docs/Web/CSS/all)
  - [分页与分栏属性（Break Properties）](https://developer.mozilla.org/docs/Web/CSS/break-after)
  - [`font-variant` 属性](https://developer.mozilla.org/docs/Web/CSS/font-variant)
  - [间距属性（Gap Properties）](https://developer.mozilla.org/docs/Web/CSS/gap)
  - [媒体查询范围语法](https://developer.mozilla.org/docs/Web/CSS/Media_Queries/Using_media_queries#Syntax_improvements_in_Level_4)

默认情况下，[CSS Grid](https://www.w3.org/TR/css-grid-1/) 和[自定义属性](https://developer.mozilla.org/docs/Web/CSS/var)（CSS 变量）**不会被编译为兼容 IE11 的形式**。

若要编译 [CSS Grid 布局](https://developer.mozilla.org/docs/Web/CSS/grid)以兼容 IE11，可以在 CSS 文件顶部放置以下注释：

```css
/* autoprefixer grid: autoplace */
```

你也可以通过下方折叠示例所示的 autoprefixer 配置，在整个项目中启用 [CSS Grid 布局](https://developer.mozilla.org/docs/Web/CSS/grid)对 IE11 的支持。有关更多信息，请参阅下文的[自定义插件](#customizing-plugins)。

:::details[点击查看启用 CSS Grid 布局的配置]

```json filename="postcss.config.json"
{
  "plugins": [
    "postcss-flexbugs-fixes",
    [
      "postcss-preset-env",
      {
        "autoprefixer": {
          "flexbox": "no-2009",
          "grid": "autoplace"
        },
        "stage": 3,
        "features": {
          "custom-properties": false
        }
      }
    ]
  ]
}
```

:::

CSS 变量不会被编译，因为[无法安全地这样做](https://github.com/MadLittleMods/postcss-css-variables#caveats)。如果必须使用变量，可以考虑使用 [Sass 变量](https://sass-lang.com/documentation/variables)之类的方案，这些变量会在 [Sass](https://sass-lang.com/) 编译时被消除。

## 自定义目标浏览器 {#customizing-target-browsers}

Next.js 允许你通过 [Browserslist](https://github.com/browserslist/browserslist) 配置目标浏览器（用于 [Autoprefixer](https://github.com/postcss/autoprefixer) 和编译后的 CSS 特性）。

若要自定义 browserslist，请在 `package.json` 中创建一个 `browserslist` 字段，如下所示：

```json filename="package.json"
{
  "browserslist": [">0.3%", "not dead", "not op_mini all"]
}
```

你可以使用 [browsersl.ist](https://browsersl.ist/?q=%3E0.3%25%2C+not+ie+11%2C+not+dead%2C+not+op_mini+all) 工具直观查看当前选定的目标浏览器。

## CSS Modules {#css-modules}

无需任何配置即可支持 CSS Modules。要为某个文件启用 CSS Modules，将其扩展名改为 `.module.css` 即可。

你可以在[这里了解 Next.js 对 CSS Modules 的支持](/zh-doc-nextjs/docs/app/getting-started/css/)。

## 自定义插件 {#customizing-plugins}

> **警告**：定义自定义 PostCSS 配置文件时，Next.js 会**完全禁用**[默认行为](#default-behavior)。
> 请务必手动配置所需的全部编译特性，包括 [Autoprefixer](https://github.com/postcss/autoprefixer)。
> 还需要手动安装自定义配置中包含的所有插件，例如 `npm install postcss-flexbugs-fixes postcss-preset-env`。

若要自定义 PostCSS 配置，请在项目根目录创建 `postcss.config.json` 文件。

以下是 Next.js 使用的默认配置：

```json filename="postcss.config.json"
{
  "plugins": [
    "postcss-flexbugs-fixes",
    [
      "postcss-preset-env",
      {
        "autoprefixer": {
          "flexbox": "no-2009"
        },
        "stage": 3,
        "features": {
          "custom-properties": false
        }
      }
    ]
  ]
}
```

> **值得了解**：Next.js 也允许将文件命名为 `.postcssrc.json`，或从 `package.json` 中的 `postcss` 字段读取配置。

还可以使用 `postcss.config.js` 文件配置 PostCSS，这在你希望根据环境有条件地引入插件时非常有用：

```js filename="postcss.config.js"
module.exports = {
  plugins:
    process.env.NODE_ENV === 'production'
      ? [
          'postcss-flexbugs-fixes',
          [
            'postcss-preset-env',
            {
              autoprefixer: {
                flexbox: 'no-2009',
              },
              stage: 3,
              features: {
                'custom-properties': false,
              },
            },
          ],
        ]
      : [
          // No transformations in development
        ],
}
```

> **值得了解**：Next.js 也允许将文件命名为 `.postcssrc.js`。

**不要使用 `require()`** 导入 PostCSS 插件。必须以字符串的形式提供插件。

> **值得了解**：如果你的 `postcss.config.js` 还需要支持同一项目中 Next.js 以外的其他工具，就必须改用可互操作的对象格式：
>
> ```js
> module.exports = {
>   plugins: {
>     'postcss-flexbugs-fixes': {},
>     'postcss-preset-env': {
>       autoprefixer: {
>         flexbox: 'no-2009',
>       },
>       stage: 3,
>       features: {
>         'custom-properties': false,
>       },
>     },
>   },
> }
> ```
