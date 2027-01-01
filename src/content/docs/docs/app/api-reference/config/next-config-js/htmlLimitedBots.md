---
title: "htmlLimitedBots"
slug: "docs/app/api-reference/config/next-config-js/htmlLimitedBots"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots"
sourceHash: "67db8b5f7868193bd44600e151f688143114b64c25f11a1b0fe98e46b8ff1cbf"
---

`htmlLimitedBots` 配置允许你覆盖默认规则，指定哪些用户代理必须接收阻塞式元数据，而不是[流式元数据](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#streaming-metadata)。

如果 [`generateMetadata`](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/) 的元数据无法与初始 HTML 一同准备就绪，Next.js 会在初始 UI 之后将其流式传输给客户端。有些简单的机器人要求元数据在初始 HTML 的 `<head>` 中，并且不会读取之后流式发送的标签。对于这些 **HTML 能力受限的机器人**发出的请求，Next.js 会等待元数据解析完成后再发送响应，确保标签存在于初始 `<head>` 中。

Next.js 使用正则表达式匹配请求的 `User-Agent` 请求头来识别这些机器人。[默认列表](#default-list)覆盖了常见的 HTML 能力受限机器人，因此大多数应用不应设置此选项。

## 何时覆盖默认规则 {#when-to-override}

仅当需要支持的机器人不在[默认列表](#default-list)中，并且已知其要求元数据存在于初始 HTML 的 `<head>` 中时，才设置 `htmlLimitedBots`。

如果该机器人提供预览工具，可用它触发一次新的抓取。元数据缺失可能表明机器人 HTML 能力受限，但添加之前应先确认它确实要求元数据存在于初始 HTML 的 `<head>` 中。

不要试图列出所有已知机器人，也不要仅因为它是爬虫就将它添加到列表。例如，`Googlebot` 不应出现在此列表中：Next.js 已[验证](/zh-doc-nextjs/docs/app/api-reference/functions/generate-metadata/#streaming-metadata) Googlebot 能读取流式元数据，因此匹配它只会强制采用更慢的阻塞式响应，却没有任何收益。

> **提示：** 匹配用户代理有代价。匹配的请求必须等待 `generateMetadata` 解析完成，响应才会开始流式传输，因此模式越宽泛，被匹配的请求就越多、响应越慢。此外，包含大量分组的大型正则表达式也可能使每个请求变慢，即使是未匹配的请求。

## 使用方法 {#usage}

配置 `htmlLimitedBots` 会替换[默认列表](#default-list)，二者不会合并。
下面的配置表示只有 `MyMetadataBot` 或 `MySimpleCrawler` 会接收阻塞式元数据：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const config: NextConfig = {
  // Replaces the default list entirely: only MyMetadataBot or MySimpleCrawler are matched
  htmlLimitedBots: /MyMetadataBot|MySimpleCrawler/,
}

export default config
```

```js filename="next.config.js" switcher
module.exports = {
  // Replaces the default list entirely: only MyMetadataBot or MySimpleCrawler are matched
  htmlLimitedBots: /MyMetadataBot|MySimpleCrawler/,
}
```

## 默认列表 {#default-list}

Next.js 内置了[用于匹配 HTML 能力受限机器人的默认正则表达式](https://github.com/vercel/next.js/blob/canary/packages/next/src/shared/lib/router/utils/html-bots.ts)，包含 Bingbot、Twitterbot、Slackbot 等用户代理。

## 禁用 {#disabling}

要完全禁用流式元数据：

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const config: NextConfig = {
  // Replaces the default list entirely so that every user agent matches
  htmlLimitedBots: /.*/,
}

export default config
```

```js filename="next.config.js" switcher
module.exports = {
  // Replaces the default list entirely so that every user agent matches
  htmlLimitedBots: /.*/,
}
```

## 版本历史 {#version-history}

| 版本 | 变化 |
| --- | --- |
| 15.2.0 | 引入 `htmlLimitedBots` 选项。 |
