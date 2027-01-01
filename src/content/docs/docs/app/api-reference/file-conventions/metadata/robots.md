---
title: "robots.txt"
slug: "docs/app/api-reference/file-conventions/metadata/robots"
original: "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots"
sourceHash: "e8003da970452a059001ea1817f82b7744059a00396fb99c2be68684454a17cd"
---

在 `app` 目录的**根目录**中添加或生成符合[机器人排除标准](https://en.wikipedia.org/wiki/Robots.txt#Standard)的 `robots.txt` 文件，以告知搜索引擎爬虫可以访问站点中的哪些 URL。

## 静态 `robots.txt` {#static-robotstxt}

```txt filename="app/robots.txt"
User-Agent: *
Allow: /
Disallow: /private/

Sitemap: https://acme.com/sitemap.xml
```

## 生成 Robots 文件 {#generate-a-robots-file}

添加返回 [`Robots` 对象](#robots-object)的 `robots.js` 或 `robots.ts` 文件。

> **提示**：`robots.js` 是特殊的路由处理程序，默认会缓存，除非使用了[请求时 API](/zh-doc-nextjs/docs/app/glossary/#request-time-apis)或[动态配置](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/#dynamic)选项。

```ts filename="app/robots.ts" switcher
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/private/',
    },
    sitemap: 'https://acme.com/sitemap.xml',
  }
}
```

```js filename="app/robots.js" switcher
export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/private/',
    },
    sitemap: 'https://acme.com/sitemap.xml',
  }
}
```

输出：

```txt
User-Agent: *
Allow: /
Disallow: /private/

Sitemap: https://acme.com/sitemap.xml
```

### 自定义特定 user agent {#customizing-specific-user-agents}

通过向 `rules` 属性传入包含多个 user agent 的规则数组，可以自定义各个搜索引擎爬虫抓取站点的方式。例如：

```ts filename="app/robots.ts" switcher
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: 'Googlebot',
        allow: ['/'],
        disallow: '/private/',
      },
      {
        userAgent: ['Applebot', 'Bingbot'],
        disallow: ['/'],
      },
    ],
    sitemap: 'https://acme.com/sitemap.xml',
  }
}
```

```js filename="app/robots.js" switcher
export default function robots() {
  return {
    rules: [
      {
        userAgent: 'Googlebot',
        allow: ['/'],
        disallow: ['/private/'],
      },
      {
        userAgent: ['Applebot', 'Bingbot'],
        disallow: ['/'],
      },
    ],
    sitemap: 'https://acme.com/sitemap.xml',
  }
}
```

输出：

```txt
User-Agent: Googlebot
Allow: /
Disallow: /private/

User-Agent: Applebot
Disallow: /

User-Agent: Bingbot
Disallow: /

Sitemap: https://acme.com/sitemap.xml
```

### 非标准指令 {#non-standard-directives}

有些搜索引擎支持不属于[机器人排除标准](https://en.wikipedia.org/wiki/Robots.txt#Standard)的指令，例如 `Request-Rate`（Seznam）或 `Clean-param`（Yandex）。通过规则中的 `other` 字段传入这些指令。键名保留其大小写，数组值中的每一项都会输出为一行，作用范围限定于规则的 `User-Agent` 块。

```ts filename="app/robots.ts" switcher
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      {
        userAgent: 'SeznamBot',
        allow: '/',
        other: {
          'Request-Rate': '10/1m',
        },
      },
    ],
  }
}
```

```js filename="app/robots.js" switcher
export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      {
        userAgent: 'SeznamBot',
        allow: '/',
        other: {
          'Request-Rate': '10/1m',
        },
      },
    ],
  }
}
```

输出：

```txt
User-Agent: *
Allow: /

User-Agent: SeznamBot
Allow: /
Request-Rate: 10/1m
```

> **提示**：`other` 中的值会原样传递。Next.js 不校验指令名称或值，因此确切语法请参阅目标搜索引擎的文档。

### Robots 对象 {#robots-object}

```tsx
type Robots = {
  rules:
    | {
        userAgent?: string | string[]
        allow?: string | string[]
        disallow?: string | string[]
        crawlDelay?: number
        other?: Record<string, string | number | Array<string | number>>
      }
    | Array<{
        userAgent: string | string[]
        allow?: string | string[]
        disallow?: string | string[]
        crawlDelay?: number
        other?: Record<string, string | number | Array<string | number>>
      }>
  sitemap?: string | string[]
  host?: string
}
```

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.3.0` | 新增 `other` 字段，用于每个 user agent 的非标准指令。 |
| `v13.3.0` | 引入 `robots`。 |
