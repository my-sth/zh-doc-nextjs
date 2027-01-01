---
title: "在适配器中实现 PPR"
slug: "docs/app/api-reference/adapters/implementing-ppr-in-an-adapter"
original: "https://nextjs.org/docs/app/api-reference/adapters/implementing-ppr-in-an-adapter"
sourceHash: "49e08e10b5910ccb0c1c81328bf8ad3b912ce7f0097630dc061931b604c970a2"
---

对于部分预渲染的 app 路由，`onBuildComplete` 提供用于初始化和恢复 PPR 所需的数据：

- `outputs.prerenders[].fallback.filePath`：生成的回退外壳（例如 HTML）的路径
- `outputs.prerenders[].fallback.postponedState`：用于恢复渲染的序列化延后状态

## 1. 在构建时初始化外壳及延后状态 {#seed-shell--postponed-state-at-build-time}

```ts filename="my-adapter.ts"
import { readFile } from 'node:fs/promises'

async function seedPprEntries(outputs: AdapterOutputs) {
  for (const prerender of outputs.prerenders) {
    const fallback = prerender.fallback
    if (!fallback?.filePath || !fallback.postponedState) continue

    const shell = await readFile(fallback.filePath, 'utf8')
    await platformCache.set(prerender.pathname, {
      shell,
      postponedState: fallback.postponedState,
      initialHeaders: fallback.initialHeaders,
      initialStatus: fallback.initialStatus,
      initialRevalidate: fallback.initialRevalidate,
      initialExpiration: fallback.initialExpiration,
    })
  }
}
```

## 2. 运行时流程：提供缓存的外壳，并在后台恢复渲染 {#runtime-flow-serve-cached-shell-and-resume-in-background}

在请求时，可以流式返回一个由以下两部分拼接而成的响应：

1. 缓存的 HTML 外壳流
2. 恢复渲染流（使用延后状态调用 `handler` 后生成）

```text
Client
  | GET /ppr-route
  v
Adapter Router
  |
  |-- read cached shell + postponedState ---> Platform Cache
  |<------------- cache hit -----------------|
  |
  |-- create responseStream = concat(shellStream, resumedStream)
  |
  |-- start piping shellStream ------------> Client (first bytes)
  |
  |-- invoke handler(req, res, { requestMeta: { postponed } })
  |   -------------------------------------> Entrypoint (handler)
  |   <------------------------------------- resumed chunks/cache entry
  |
  |-- append resumed chunks to resumedStream
  |
  '-- client receives one HTTP response:
      [shell bytes........][resumed bytes........]
```

## 3. 使用 `requestMeta.onCacheEntryV2` 更新缓存 {#update-cache-with-requestmetaoncacheentryv2}

当查找或生成响应缓存条目时，会调用 `requestMeta.onCacheEntryV2`。使用它可以持久化更新后的外壳和延后状态数据。

> **注意：**
>
> - `requestMeta.onCacheEntry` 仍然可用，但已被弃用。
> - 优先使用 `requestMeta.onCacheEntryV2`。
> - 如果适配器使用内部 `onCacheCallback` 抽象，请将它连接到 `requestMeta.onCacheEntryV2`。

```ts filename="my-adapter.ts"
await handler(req, res, {
  waitUntil,
  requestMeta: {
    postponed: cachedPprEntry?.postponedState,
    onCacheEntryV2: async (cacheEntry, meta) => {
      if (cacheEntry.value?.kind === 'APP_PAGE') {
        const html =
          cacheEntry.value.html &&
          typeof cacheEntry.value.html.toUnchunkedString === 'function'
            ? cacheEntry.value.html.toUnchunkedString()
            : null

        await platformCache.set(meta.url || req.url || '/', {
          shell: html,
          postponedState: cacheEntry.value.postponed,
          headers: cacheEntry.value.headers,
          status: cacheEntry.value.status,
          cacheControl: cacheEntry.cacheControl,
        })
      }

      // Return true only if your adapter already wrote the response itself.
      return false
    },
  },
})
```

```text
Entrypoint (handler)
  | onCacheEntryV2(cacheEntry, { url })
  v
requestMeta.onCacheEntryV2 callback
  |
  |-- if APP_PAGE ---> persist html + postponedState + headers ---> Platform Cache
  |
  '-- return false: continue normal Next.js response flow
      return true:  adapter already handled response (short-circuit)
```
