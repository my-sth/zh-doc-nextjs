---
title: "cacheHandlers"
slug: "docs/app/api-reference/config/next-config-js/cacheHandlers"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheHandlers"
sourceHash: "ab409cf5df13986c0a5d8ac253465050aa4cd977a25ade6146d229f0c8a45c00"
---

`cacheHandlers` 配置允许为 [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 和 [`'use cache: remote'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/) 定义自定义缓存存储实现。这使得可以将缓存的组件和函数存储在外部服务中，或自定义缓存行为。[`'use cache: private'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/) 无法配置。

## 何时使用自定义缓存处理器 {#when-to-use-custom-cache-handlers}

**大多数应用不需要自定义缓存处理器。** 默认的内存缓存在典型场景中运行良好。

自定义缓存处理器适用于需要在多个实例间共享缓存或改变缓存存储位置的高级场景。例如，可以为外部存储（如键值存储）配置自定义 `remote` 处理器，随后在代码中使用 `'use cache'` 进行内存缓存，使用 `'use cache: remote'` 进行外部存储，从而在同一个应用中采用不同的缓存策略。

**跨实例共享缓存**

默认内存缓存隔离在各个 Next.js 进程中。如果运行多个服务器或容器，每个实例都有自己的缓存，不会与其他实例共享，并且重启时会丢失。

通过自定义处理器，可以集成 Redis、Memcached 或 DynamoDB 等全部 Next.js 实例都能访问的共享存储系统。

**更改存储类型**

你可能希望采用与默认内存缓存不同的存储方式。可以实现自定义处理器，将缓存存储在磁盘、数据库或外部缓存服务中。原因包括重启后保持持久化、减少内存使用或与现有基础设施集成。

## 用法 {#usage}

配置自定义缓存处理器：

1. 在独立的文件中定义缓存处理器，实现细节参见[示例](#examples)。
2. 在 Next 配置文件中引用文件路径。

```ts filename="next.config.ts" switcher
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheHandlers: {
    default: require.resolve('./cache-handlers/default-handler.js'),
    remote: require.resolve('./cache-handlers/remote-handler.js'),
  },
}

export default nextConfig
```

```js filename="next.config.js" switcher
module.exports = {
  cacheHandlers: {
    default: require.resolve('./cache-handlers/default-handler.js'),
    remote: require.resolve('./cache-handlers/remote-handler.js'),
  },
}
```

### 处理器类型 {#handler-types}

- **`default`**：由 `'use cache'` 指令使用。
- **`remote`**：由 `'use cache: remote'` 指令使用。

如果未配置 `cacheHandlers`，Next.js 会为 `default` 和 `remote` 均使用内存 LRU（Least Recently Used，最近最少使用）缓存。可以查看[默认实现](https://github.com/vercel/next.js/blob/canary/packages/next/src/server/lib/cache-handlers/default.ts)作为参考。

还可以定义其他具名处理器（例如 `sessions`、`analytics`），并通过 `'use cache: <name>'` 引用它们。

注意，`'use cache: private'` 不使用缓存处理器，无法自定义。

## CacheEntry 类型 {#cacheentry-type}

缓存处理器存储并返回 `CacheEntry` 对象。该类型和 `CacheHandler` 均从 `next/cache` 导出：

```ts
import type { CacheHandler, CacheEntry } from 'next/cache'
```

缓存条目具有以下结构：

```ts
interface CacheEntry {
  value: ReadableStream<Uint8Array>
  tags: string[]
  stale: number
  timestamp: number
  expire: number
  revalidate: number
}
```

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `value` | `ReadableStream<Uint8Array>` | 以只能读取一次的流表示的缓存数据。 |
| `tags` | `string[]` | 缓存标签（不包含软标签）。 |
| `stale` | `number` | 客户端数据变为陈旧的时长（秒）。 |
| `timestamp` | `number` | 创建条目的时间（毫秒时间戳）。 |
| `expire` | `number` | 允许使用条目的时长（秒）。 |
| `revalidate` | `number` | 距条目应重新验证的时长（秒）。 |

## 条目值流 {#the-entry-value-stream}

每个处理器通过 [`set()`](#set) 写入缓存条目，通过 [`get()`](#get) 提供缓存条目。这两个方法均处理条目的序列化值，该值以 [`ReadableStream<Uint8Array>`](https://developer.mozilla.org/docs/Web/API/ReadableStream) 的形式传入。这个流的两项特性限制了每种实现：

- **只能读取一次。** 在 [`set()`](#set) 中消费它，在每次 [`get()`](#get) 中，对存储的数据创建一个新的流。已经读取过的流无法为第二个读取者提供数据：它会不返回任何数据，或者在第一个读取者仍持有锁时抛出异常。
- **它属于产生缓存条目的请求。** `set()` 解析完成后，不要保留该流。流持有对该请求的引用，因此保留它会使请求的内存一直保留到缓存条目被逐出为止。`pendingEntry` Promise 同样如此。Next.js 会保留自己的值副本用于渲染，因此处理器可以自由消费收到的流。

如何持久化数据由你决定。缓冲整个流和随着数据块到达将其通过管道传输到存储中都可以，只要恰好消费一次即可。对于大型缓存条目，值得使用管道传输：一个页面可能序列化成大量字节，类似 S3 的后端能够直接接收它们，无需处理器持有第二份副本。

另需考虑两种场景：

- **扇出（Fan-out）。** 如果同一个条目必须到达两个目标，例如本地存储和远程存储，请使用 [`.tee()`](https://developer.mozilla.org/docs/Web/API/ReadableStream/tee)，并在 `set()` 解析完成前消费两个分支。Teeing 并不是保留该值的方式。存储的分支虽然确实能为下一次读取提供数据，但它会持有源流、缓冲的数据块及产生这些数据的请求，且这些都不会计入存储所记录的大小。
- **中断的值。** 流可能在渲染途中发生错误，导致你持有不完整的值。应决定保留还是丢弃它。丢弃更安全，因为不完整的值会产生不完整的页面。这与部分写入的存储条目不同，后者在[错误处理](#error-handling)中说明。

## API 参考 {#api-reference}

缓存处理器必须实现 `CacheHandler` 接口，其中包含以下五个方法。

### `set()` {#set}

将缓存条目存储在给定缓存键下。

```ts
set(cacheKey: string, pendingEntry: Promise<CacheEntry>): Promise<void>
```

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `cacheKey` | `string` | 用于存储条目的唯一键。 |
| `pendingEntry` | `Promise<CacheEntry>` | 解析为缓存条目的 Promise。 |

返回 `Promise<void>`。

调用 `set()` 时条目可能仍在生成，因此先 await `pendingEntry`。随后消费值流并持久化流传递的数据，如[条目值流](#the-entry-value-stream)中所述。

下方示例采用缓冲方式，它更简单，也适合内存存储。远程处理器可以改为将 `entry.value` 通过管道传输并上传。

```js
const cacheHandler = {
  async set(cacheKey, pendingEntry) {
    // Wait for the entry to be ready
    const entry = await pendingEntry

    // Consume the stream, then keep the data rather than the stream
    const value = new Uint8Array(await new Response(entry.value).arrayBuffer())

    // Store in your cache system
    cache.set(cacheKey, { ...entry, value })
  },
}
```

### `get()` {#get}

根据给定缓存键获取缓存条目。

```ts
get(cacheKey: string, softTags: string[]): Promise<CacheEntry | undefined>
```

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `cacheKey` | `string` | 缓存条目的唯一键。 |
| `softTags` | `string[]` | 基于路由路径派生的隐式标签。有关使用方法，参见[软标签](#soft-tags)。 |

如果存在存储的条目，返回 `CacheEntry` 对象；否则返回 `undefined`。

你的 `get` 方法应从存储中获取缓存条目，没有存储内容时返回 `undefined`。

无需检查条目的存在时长。Next.js 每次读取时会使用 `timestamp` 和条目自身的 `expire` 进行比较，并将过于陈旧的条目视为未命中。当结果即将写入另一个服务端缓存时，Next.js 会同样检查 `revalidate`，而且在开发服务器上会将条目保留稍久，使重新加载保持快速。自行检查时间只会重复执行第一项检查。

两个时间参数对你的意义，在于 Next.js 会如何处理你返回的条目：

- 超过 **`expire`**：丢弃条目并重新生成值。
- 超过 **`revalidate`** 但未到 `expire`：提供现有条目，并在后台生成新条目。

更早丢弃条目是一种策略选择，而非要求。[内置处理器](https://github.com/vercel/next.js/blob/canary/packages/next/src/server/lib/cache-handlers/default.ts)在 `revalidate` 时丢弃条目，因为内存条目可能在被读取前就已遭逐出，此时提前生成替代条目是浪费工作。共享存储没有这个问题，可以继续提供条目直至 `expire`。

不过，逐出是你的职责。Next.js 从不会从你的存储中删除条目，因此请使用能够回收不再被读取的条目的机制：如从 `expire` 派生的 TTL，或内置处理器中那样具有容量限制的 LRU。在提供条目时检查其存在时长并不属于逐出，因为这只会处理仍然被读取的键。

失效与这两个时间参数相互独立。当标签表明条目已过时，有两个选择：

- 返回 `undefined`。条目被视为未命中，Next.js 立即重新生成它。
- 返回带有 `revalidate: -1` 的条目。Next.js 提供该条目，并在后台重新生成，因为负数的 `revalidate` 始终位于过去。

有关这些失效的来源，参见[软标签](#soft-tags)和[分布式标签协调](#distributed-tag-coordination)。

每次缓存命中都要将存储的数据包装到新流中，绝不要使用在 `set()` 中收到的流。

```js
const cacheHandler = {
  async get(cacheKey, softTags) {
    const entry = cache.get(cacheKey)
    if (!entry) return undefined

    // No age check: Next.js compares `timestamp` against `expire` itself.
    // `entry.value` holds the stored bytes, so wrap them in a fresh stream
    return {
      ...entry,
      value: new ReadableStream({
        start(controller) {
          controller.enqueue(entry.value)
          controller.close()
        },
      }),
    }
  },
}
```

### `refreshTags()` {#refreshtags}

每个请求中，在首次读取此类处理器的缓存前调用一次，使处理器能够从外部服务同步标签状态。

```ts
refreshTags(): Promise<void>
```

返回 `Promise<void>`。

对于内存缓存，此方法可以是不执行任何操作的空函数。对于分布式缓存，请使用它从外部服务或数据库读取标签状态，以便实例在从自身存储提供任何内容之前获知其他实例执行的失效操作。如果请求没有从此处理器读取任何内容，就不会调用此方法。

```js
const cacheHandler = {
  async refreshTags() {
    // For in-memory cache, no action needed
    // For distributed cache, sync tag state from external service
  },
}
```

### `getExpiration()` {#getexpiration}

获取一组标签中最大的重新验证时间戳。

```ts
getExpiration(tags: string[]): Promise<number>
```

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `tags` | `string[]` | 要检查过期状态的标签数组。 |

返回：

- 如果所有标签均从未重新验证过，则返回 `0`。
- 表示最近一次重新验证的时间戳（毫秒）。
- `Infinity` 表示应改为在 `get` 方法中检查软标签。

如果未追踪标签重新验证时间戳，则返回 `0`。否则，找到所有传入标签中最近一次重新验证的时间戳。如果更希望在 `get` 方法中检查软标签，则返回 `Infinity`。

```js
const cacheHandler = {
  async getExpiration(tags) {
    // Return 0 if not tracking tag revalidation
    return 0

    // Or return the most recent revalidation timestamp
    // return Math.max(...tags.map(tag => tagTimestamps.get(tag) || 0));
  },
}
```

### `updateTags()` {#updatetags}

标签重新验证或过期时调用。

```ts
updateTags(tags: string[], durations?: { expire?: number }): Promise<void>
```

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `tags` | `string[]` | 要更新的标签数组。 |
| `durations` | `{ expire?: number }` | 基于缓存配置档的重新验证时存在，携带该配置档的 `expire` 秒数。 |

处理器应更新内部状态，以标记这些标签已失效。

是否存在 `durations` 决定此次失效的类型：

- **不存在**：立即使其失效。带有这些标签的条目不应再次提供。`updateTag()` 和单参数 `revalidateTag()` 使用此路径，调用者预期自己的下一次读取未命中。
- **存在**：标签现在变为陈旧，但带有这些标签的条目仍可以在后台刷新时继续提供，直至经过 `durations.expire` 秒。`revalidateTag(tag, 'max')` 使用此路径。

返回 `Promise<void>`。

处理器应记录每个标签失效的时间。[`get()`](#get) 将这些时间与条目的 `timestamp` 比较，[`getExpiration()`](#getexpiration) 对[软标签](#soft-tags)执行同样的处理。软标签不会存储在条目的 `tags` 中，因此删除带有某个标签的条目并不能覆盖 [`revalidatePath()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)。

```js
const cacheHandler = {
  async updateTags(tags, durations) {
    const now = Date.now()
    for (const tag of tags) {
      const timestamps = tagTimestamps.get(tag) ?? {}
      if (durations) {
        // Serve while refreshing, and expire after `durations.expire` seconds
        timestamps.stale = now
        if (durations.expire !== undefined) {
          timestamps.expired = now + durations.expire * 1000
        }
      } else {
        // Expire immediately
        timestamps.expired = now
      }
      tagTimestamps.set(tag, timestamps)
    }
  },
}
```

## 软标签 {#soft-tags}

软标签（Soft Tags）是 Next.js 根据路由路径自动生成的隐式标签。路径中的每个路由段都会获得一个布局标签，末级路由自身也会获得标签。例如，路由 `/blog/hello` 会为 `/layout`、`/blog/layout`、`/blog/hello/layout` 和 `/blog/hello` 生成软标签。这些标签在内部带有 `_N_T_` 前缀。

软标签使 [`revalidatePath()`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 能够通过同一套基于标签的缓存系统工作。调用 `revalidatePath('/blog/hello')` 时，会使与该路径软标签关联的所有缓存条目失效。

在缓存处理器 API 中，软标签以 `softTags` 参数传递给 [`get()`](#get) 方法。处理器应该检查在缓存条目的 `timestamp` 之后，是否有任何软标签失效（通过 `getExpiration()` 或直接比较时间戳）。

如果失效时间比条目更新，请使用 [`get()`](#get) 中描述的任一选项将条目标记为过时。内置处理器同时使用两种方式：标签已过期时返回 `undefined`，标签已陈旧时返回 `revalidate: -1`。

## 分布式标签协调 {#distributed-tag-coordination}

运行多个 Next.js 实例时，必须跨实例协调标签失效。默认内存处理器只在本地追踪标签，因此在一个实例上调用 `revalidateTag()` 不会影响其他实例。

为了跨实例协调标签：

1. 调用 `revalidateTag()` 时会调用 **`updateTags()`**。处理器应将失效时间戳写入共享存储。
2. **`refreshTags()`** 在每个请求中、首次读取此处理器之前运行一次。处理器应从共享存储读取最近的失效事件，并更新本地标签状态。
3. **`getExpiration()`** 返回所有给定标签中最近一次重新验证的时间戳。默认实现返回 `Math.max(...timestamps, 0)`。

以下使用 Redis 进行分布式标签协调：

```js filename="cache-handlers/distributed-tags.js"
const { createClient } = require('redis')

const client = createClient({ url: process.env.REDIS_URL })
client.connect()

// Local cache of tag timestamps, synced via refreshTags
const localTagTimestamps = new Map()

module.exports = {
  // ... get() and set() methods ...

  async refreshTags() {
    // Sync tag invalidation timestamps from Redis
    // Using a dedicated set to track tag keys avoids scanning the keyspace
    const tagKeys = await client.sMembers('revalidated-tags')
    if (tagKeys.length > 0) {
      const values = await client.mGet(tagKeys.map((k) => `tag:${k}`))
      for (let i = 0; i < tagKeys.length; i++) {
        localTagTimestamps.set(tagKeys[i], Number(values[i]))
      }
    }
  },

  async getExpiration(tags) {
    const timestamps = tags.map((tag) => localTagTimestamps.get(tag) || 0)
    return Math.max(...timestamps, 0)
  },

  async updateTags(tags, durations) {
    const now = Date.now()
    const pipeline = client.multi()
    for (const tag of tags) {
      pipeline.set(`tag:${tag}`, String(now))
      pipeline.sAdd('revalidated-tags', tag)
      localTagTimestamps.set(tag, now)
    }
    await pipeline.exec()
  },
}
```

有关标签架构的完整解释（包括软标签和多实例考虑事项），参见[重新验证的工作原理](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)。

## 错误处理 {#error-handling}

缓存操作应采用防御式实现：

- **`set()` 失败**：仍会向用户提供响应，因为 `set()` 是在响应流已经开始传输后异步调用的。缓存条目会丢失，下次请求触发重新渲染。即便如此，也应捕获自身的错误：被拒绝的 `set()` 会并入请求等待处理的重新验证工作，并表现为失败的后台任务，而非渲染错误。
- **`get()` 失败**：处理器应捕获内部错误并返回 `undefined`（“缓存未命中”信号）。框架不会将 `get()` 包裹在 try/catch 中，因此 `get()` 中未处理的异常会传播为渲染错误。
- **部分写入**：如果缓存条目仅部分写入就被读取，则行为未定义。请使用原子写入或先写入再重命名的模式，避免提供不完整条目。

## 示例 {#examples}

下方示例展示处理器如何满足 API 契约。它们省略了生产级处理器必须增加的逐出、错误处理和多实例协调逻辑。[`cache-handler-redis` 示例](https://github.com/vercel/next.js/tree/canary/examples/cache-handler-redis)对两套缓存 API 提供了更完整的 Redis 实现，其 README 还列出了覆盖更多情形的社区处理器。

### 用于学习和调试的内存处理器 {#in-memory-handler-for-learning-and-debugging}

此处理器将条目保存在 `Map` 中，可用于记录或检查 Next.js 存储的内容以及标签如何令其失效。它按进程运行，且不包含逐出机制。[内置处理器](https://github.com/vercel/next.js/blob/canary/packages/next/src/server/lib/cache-handlers/default.ts)同样采用内存存储，并增加了具有容量限制的 LRU 和错误处理。

```js filename="cache-handlers/memory-handler.js"
// Entries hold the serialized bytes, never the stream they arrived on
const cache = new Map()
const pendingSets = new Map()
// Tag invalidation times in milliseconds: { stale, expired }
const tagTimestamps = new Map()

function streamFromBytes(bytes) {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(bytes)
      controller.close()
    },
  })
}

module.exports = {
  async get(cacheKey, softTags) {
    // Wait for any pending set operation to complete
    const pendingPromise = pendingSets.get(cacheKey)
    if (pendingPromise) {
      await pendingPromise
    }

    const entry = cache.get(cacheKey)
    if (!entry) {
      return undefined
    }

    // No age check: Next.js compares `timestamp` against `expire` itself.
    // Soft tags are checked by Next.js through `getExpiration()`.
    // This `Map` also has no eviction, which a real handler needs.
    let revalidate = entry.revalidate
    for (const tag of entry.tags) {
      const { stale = 0, expired = 0 } = tagTimestamps.get(tag) ?? {}
      if (expired > entry.timestamp && expired <= Date.now()) {
        return undefined
      }
      if (stale > entry.timestamp) {
        revalidate = -1
      }
    }

    // Every hit gets its own stream over the stored bytes
    return { ...entry, revalidate, value: streamFromBytes(entry.value) }
  },

  async set(cacheKey, pendingEntry) {
    // Create a promise to track this set operation
    let resolvePending
    const pendingPromise = new Promise((resolve) => {
      resolvePending = resolve
    })
    pendingSets.set(cacheKey, pendingPromise)

    try {
      // Wait for the entry to be ready
      const entry = await pendingEntry

      // An in-memory store buffers the stream. Storing the stream itself, or
      // a branch of it, keeps the request that produced the entry alive.
      const value = new Uint8Array(
        await new Response(entry.value).arrayBuffer()
      )

      cache.set(cacheKey, { ...entry, value })
    } finally {
      resolvePending()
      pendingSets.delete(cacheKey)
    }
  },

  async refreshTags() {
    // Tag state lives in this process, so there is nothing to sync
  },

  async getExpiration(tags) {
    return Math.max(
      ...tags.map((tag) => tagTimestamps.get(tag)?.expired ?? 0),
      0
    )
  },

  async updateTags(tags, durations) {
    const now = Date.now()
    for (const tag of tags) {
      const timestamps = tagTimestamps.get(tag) ?? {}
      if (durations) {
        // Serve while refreshing, and expire after `durations.expire` seconds
        timestamps.stale = now
        if (durations.expire !== undefined) {
          timestamps.expired = now + durations.expire * 1000
        }
      } else {
        // Expire immediately
        timestamps.expired = now
      }
      tagTimestamps.set(tag, timestamps)
    }
  },
}
```

### 外部存储模式 {#external-storage-pattern}

由 Redis 或数据库支持的处理器必须对每个条目进行序列化。在 `set()` 中完全消费流，并在 `get()` 中从已存储的字节重建一个流：

```js filename="cache-handlers/redis-handler.js"
const { createClient } = require('redis')

const client = createClient({ url: process.env.REDIS_URL })
client.connect()

module.exports = {
  async get(cacheKey, softTags) {
    // Retrieve from Redis
    const stored = await client.get(cacheKey)
    if (!stored) return undefined

    // Deserialize the entry
    const data = JSON.parse(stored)

    // Reconstruct the ReadableStream from stored data
    return {
      value: new ReadableStream({
        start(controller) {
          controller.enqueue(Buffer.from(data.value, 'base64'))
          controller.close()
        },
      }),
      tags: data.tags,
      stale: data.stale,
      timestamp: data.timestamp,
      expire: data.expire,
      revalidate: data.revalidate,
    }
  },

  async set(cacheKey, pendingEntry) {
    const entry = await pendingEntry

    // Read the stream to get the data
    const reader = entry.value.getReader()
    const chunks = []

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
      }
    } finally {
      reader.releaseLock()
    }

    // Combine chunks and serialize for Redis storage
    const data = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)))

    await client.set(
      cacheKey,
      JSON.stringify({
        value: data.toString('base64'),
        tags: entry.tags,
        stale: entry.stale,
        timestamp: entry.timestamp,
        expire: entry.expire,
        revalidate: entry.revalidate,
      }),
      // `EX` needs a positive integer.
      // By definition `expire: Infinity` ("never expire")
      // maps to no TTL at all, so omit `EX` and let Redis persist the key.
      Number.isFinite(entry.expire)
        ? { EX: Math.max(1, Math.ceil(entry.expire)) }
        : {}
    )
  },

  // refreshTags(), getExpiration(), and updateTags() also need shared state.
  // See Distributed Tag Coordination for that half of the handler.
}
```

## 平台支持 {#platform-support}

| 部署选项 | 是否支持 |
| --- | --- |
| [Node.js 服务器](/zh-doc-nextjs/docs/app/getting-started/deploying/#nodejs-server) | 是 |
| [Docker 容器](/zh-doc-nextjs/docs/app/getting-started/deploying/#docker) | 是 |
| [静态导出](/zh-doc-nextjs/docs/app/getting-started/deploying/#static-export) | 否 |
| [适配器](/zh-doc-nextjs/docs/app/getting-started/deploying/#adapters) | 取决于平台 |

## 版本历史 {#version-history}

| 版本 | 变更 |
| --- | --- |
| `v16.0.0` | `cacheHandlers` 进入稳定阶段，从 `experimental.cacheHandlers` 移到顶层 `cacheHandlers` 选项。 |

## 相关内容 {#related}

查看相关 API 参考。

- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)：了解如何使用 `use cache` 指令缓存 Next.js 应用中的数据。
- [use cache: remote](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-remote/)：了解如何使用 `use cache: remote` 指令，通过远程缓存处理器实现持久化共享缓存。
- [use cache: private](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache-private/)：了解如何使用 `use cache: private` 指令缓存访问运行时请求 API 的函数。
- [cacheLife](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheLife/)：了解如何在 Next.js 中设置 cacheLife 配置。
