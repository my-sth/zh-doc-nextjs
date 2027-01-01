---
title: "Server Actions 与数据变更"
slug: "docs/app/guides/server-actions"
original: "https://nextjs.org/docs/app/guides/server-actions"
sourceHash: "9836170675ad38b7781bb2686637729b005508db6976ce31c076eaca8e8d45de"
---

**Server Action** 是通过 React 的 Action 机制调用的 [React Server Function](https://react.dev/reference/rsc/server-functions)，例如 `<form action>`、`<button formAction>` 或客户端 Transition。

添加 [`'use server'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-server/) 指令即可创建 Server Action，之后可以从表单中调用它，也可以从使用 `startTransition` 包裹的事件处理函数或 `useEffect` 中调用它。有关创建和调用 Server Functions 的基础知识，请参阅[数据变更](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)和[表单指南](/zh-doc-nextjs/docs/app/guides/forms/)。

本页介绍 Server Actions 中 Next.js 特有的部分：它们通常如何对应数据变更、响应如何同时携带返回数据和重新渲染的 UI、客户端如何分发 Action、框架强制实施的安全边界，以及可用的配置项。

## 客户端顺序分发 {#sequential-dispatch-on-the-client}

Next.js 对每个客户端逐个分发 Server Action。如果用户快速连续触发三个 Action，第二个 Action 会等待第一个完成，第三个再等待第二个完成。这使重新渲染的服务端组件树与产生它的 Action 结果保持一致。

由此得出一个结论：不要依赖 `Promise.all` 从客户端并行执行 Server Actions。如果需要并行处理工作，可以在单个 Server Action 内完成，在[服务端组件](/zh-doc-nextjs/docs/app/getting-started/fetching-data/#server-components)中并行获取数据，或对非数据变更请求使用[路由处理器](/zh-doc-nextjs/docs/app/guides/backend-for-frontend/#manipulating-data)。

> **须知：** 这是客户端分发器的特性，而不是 Server Functions 的普遍特性。服务器不会对 Server Actions 排队。每个 Action 到达后在各自的请求中运行，可以执行异步函数能够执行的任何操作。

## 单个响应同时携带数据与 UI {#a-single-response-carries-data-and-ui}

当 Server Action 触发立即重新验证时，Next.js 在一个 HTTP 请求中完成工作：先运行 Action，再在服务端重新渲染当前路由。返回的响应在同一个 Flight 流中包含以下两部分：

- Action 的返回值，由客户端的 `useActionState` 或通过等待 Promise 获取。
- 当前路由新渲染的 [RSC Payload](/zh-doc-nextjs/docs/app/glossary/#rsc-payload)，客户端将其作为已有路由数据的导航（seeded navigation）提交。

应用代码无需再次发起请求，就能看到当前页面更新后的 UI。

当 Action 执行下列任意操作时，重新渲染的结果会包含在同一个响应中：

- 调用 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 或 [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/) 立即使缓存数据失效。
- 使用解析为 `expire: 0` 的配置调用 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/#client-cache-behavior)，其中包括 `{ expire: 0 }`。
- 调用 [`refresh`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/) 重新获取当前路由的 RSC Payload。
- 通过 [`cookies()`](/zh-doc-nextjs/docs/app/api-reference/functions/cookies/#understanding-cookie-behavior-in-server-functions) 修改 Cookie。设置或删除 Cookie 会自动重新渲染当前页面，使 UI 反映新值。
- 调用 [`redirect`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)。响应会驱动路由器导航，并流式传输目标页面的 RSC Payload。

```ts filename="app/posts/actions.ts"
'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function createPost(formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  await db.post.create({
    data: {
      title: String(formData.get('title')),
      authorId: session.user.id,
    },
  })

  revalidatePath('/posts')
}
```

数据变更、缓存失效以及页面重新渲染都在一次往返请求中完成。由于 [`redirect`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/#behavior) 会抛出用于控制流程的异常，之后的代码不会运行。如果目标页面需要新鲜数据，请将重新验证调用放在 `redirect` 之前。

带有 stale-while-revalidate（返回过期值的同时重新验证）配置的 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 是一个例外：它将标签标记为需要后台刷新，而**不会**在 Action 响应中包含重新渲染的结果。页面会在之后读取数据时体现变化。未执行上述任何操作的 Action 只携带自身返回值，当前路由不会重新渲染。

## 安全 {#security}

Server Action 以针对调用它的页面发起 POST 请求的方式运行。在构建时，`'use server'` 指令告诉编译器，将客户端包中的函数实现替换为一个引用（Action ID 加上分发器），用于向服务器发起 POST 请求。实现保留在服务器上，但任何能够发送同样 POST 请求的人都可以访问该路由。应将每个 Action 都视为不可信入口点。

Next.js 强制实施了一些框架层面的防护措施：

- **CSRF 检查。** 将请求的 `Origin` 与 `Host`（或 `X-Forwarded-Host`）进行比较，不匹配的请求会被拒绝。对于代理或 CDN 域名，请配置 [`experimental.serverActions.allowedOrigins`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/#allowedorigins)。
- **请求体大小限制。** Action 请求默认最多 1 MB。需要接受更大的请求体时，可配置 [`experimental.serverActions.bodySizeLimit`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/#bodysizelimit)。
- **加密 Action ID 和死代码消除。** Action 引用在构建时加密，未使用的 Server Functions 会从客户端包中剔除，因此它们没有公开端点。请参阅[内置 Server Actions 安全功能](/zh-doc-nextjs/docs/app/guides/data-security/#built-in-server-actions-security-features)。
- **闭包变量加密。** 内联 Action 捕获的变量在发送到客户端之前会被加密。对于多实例和自行托管的部署，将 `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` 设置为所有实例共享的稳定密钥。请参阅[闭包与加密](/zh-doc-nextjs/docs/app/guides/data-security/#closures-and-encryption)。

框架防护措施不能代替应用层检查。每个 Action 都应做到：

- **身份验证与授权。** 渲染时的访问限制（只在通过身份验证的页面上渲染表单）不是安全边界，因为请求可以绕过 UI 直接发送。
- **校验输入。** 将 `FormData`、查询参数及请求头视为不可信数据。
- **限制返回值。** Action 的返回值会序列化发往客户端，应将它们组织成 UI 所需的形态，而不是原始数据库记录。

如需包括数据访问层、返回值污点标记（tainting）以及限流的端到端模式，请参阅[数据安全指南](/zh-doc-nextjs/docs/app/guides/data-security/#mutating-data)。

删除等破坏性操作可能需要更严格的处理，例如更高级别的会话检查或重新验证身份；如果这些检查未能通过，应当明确报错。

```ts filename="app/posts/actions.ts" highlight={6,7,8}
'use server'

import { auth } from '@/lib/auth'

export async function deletePost(postId: string) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')
  if (!(await canDelete(session.user, postId))) throw new Error('Forbidden')

  await db.post.delete({ where: { id: postId } })
}
```

如果已启用实验性 [`authInterrupts`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/authInterrupts/) 标志，则可以改为抛出来自 `next/navigation` 的 [`unauthorized()`](/zh-doc-nextjs/docs/app/api-reference/functions/unauthorized/) 和 [`forbidden()`](/zh-doc-nextjs/docs/app/api-reference/functions/forbidden/)，这样 Next.js 就会自动渲染对应的 `unauthorized.tsx` / `forbidden.tsx` UI 片段。

例如，客户端可以正当地告知服务器应该操作*哪个*条目，但不应由客户端提供该数据行的内容或所有权信息。发送一个引用（通常是 ID）和用户要做的变更，然后根据会话，从可信来源重新读取其余信息。Schema 校验（如 zod 或类似库）只检查输入的*结构*。格式正确的 `Item` 对象仍可能引用调用者并不拥有的数据行。

```ts filename="app/items/actions.ts"
'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

// Unsafe: no auth, no ownership check. The whole item, including its id, comes
// from the client, so anyone who can POST here can mark any item complete.
export async function completeItemUnsafe(item: Item) {
  await db.item.update({ where: { id: item.id }, data: { completed: true } })
}

// Safe: take only the change, derive identity from the session, look up by ownership.
export async function completeItem(itemId: string) {
  const session = await auth()
  if (!session?.user) return

  const item = await db.item.findFirst({
    where: { id: itemId, ownerId: session.user.id },
  })
  if (!item) return

  await db.item.update({ where: { id: item.id }, data: { completed: true } })
}
```

## 选择缓存更新方式 {#choosing-a-cache-update}

数据变更后，按需重新验证会更新服务端缓存、客户端路由器，或同时更新二者。根据需要改变的内容选择：

- [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)：立即让标签过期。下一次读取（包括随 Action 响应发送的路由重新渲染）会等待新鲜数据。如果 Action 需要**读己之写（read-your-own-writes）**，让用户立即看到自己的修改，请使用它。仅适用于 Server Actions。
- [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)：使用 `'max'` 等缓存生命周期配置，以 stale-while-revalidate 方式刷新标签。后续读取会得到过期值，同时在后台发起新的数据获取。调用本身**不会**触发立即重新渲染。针对立即过期的配置，请参阅[客户端缓存行为](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/#client-cache-behavior)。
- [`revalidatePath`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)：按 URL 路径使缓存失效。只有一个路由受到影响且使用标签显得过于复杂时，可采用此方式。
- [`refresh`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/)：重新获取当前路由的 RSC Payload，而不使缓存数据失效。当视图依赖 Action 刚刚修改的缓存外状态时，可使用它。

当 `updateTag`、`revalidatePath` 或 `refresh` 运行时，Next.js 会在服务端重新渲染当前路由，并将新渲染的 [RSC Payload](/zh-doc-nextjs/docs/app/glossary/#rsc-payload) 包含在 Action 响应中，因此页面在同一次往返请求中就会反映变化。带有 stale-while-revalidate 配置的 `revalidateTag` 有意跳过这一立即重新渲染过程。

与 [`redirect`](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/) 不同，这些函数都不会抛出异常，因此 Action 调用它们后仍可以向调用者返回值。有关底层模型，请参阅[重新验证的工作原理](/zh-doc-nextjs/docs/app/guides/how-revalidation-works/)。

## 配置 {#configuration}

`next.config.js` 中的 [`experimental.serverActions`](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/) 选项控制框架层面的行为：

```js filename="next.config.js"
/** @type {import('next').NextConfig} */
module.exports = {
  experimental: {
    serverActions: {
      allowedOrigins: ['my-proxy.com', '*.my-proxy.com'],
      bodySizeLimit: '2mb',
    },
  },
}
```

> **须知：** Server Actions 在 Next.js 14 及更高版本中是稳定功能，默认启用。`experimental.serverActions` 下的配置 API 仍为实验性。

对于闭包加密密钥，请在部署环境中设置 `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`。针对部署的具体指导，请参阅[自行托管：Server Functions 加密密钥](/zh-doc-nextjs/docs/app/guides/self-hosting/#server-functions-encryption-key)。

## 部署注意事项 {#deployment-considerations}

每个 Server Action 都由其构建产物中包含的 [Action ID](#security) 标识。新的部署通常会生成新 ID（即使源代码不变，Next.js 最迟也会每 14 天轮换一次），因此仍在运行旧构建的客户端可能会调用一个已不存在的 Action ID。错误会表现为 "[Failed to find Server Action](https://nextjs.org/docs/messages/failed-to-find-server-action)"。

为尽量减少中断：

- 当活跃用户可能正在执行数据变更时，优先使用滚动部署，而非突然切换版本。
- 让所有实例上的 `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` 保持稳定，使 Action 引用始终能够解密。
- 将错误呈现为 UI 中可重试的流程，而非不可恢复的失败，让用户可以通过刷新恢复操作。

## 后续步骤 {#next-steps}

进一步了解 Server Actions 的创建、安全保障和配置。

- [数据变更](/zh-doc-nextjs/docs/app/getting-started/mutating-data/)
- [表单](/zh-doc-nextjs/docs/app/guides/forms/)
- [数据安全](/zh-doc-nextjs/docs/app/guides/data-security/)
- [use server](/zh-doc-nextjs/docs/app/api-reference/directives/use-server/)
- [revalidatePath](/zh-doc-nextjs/docs/app/api-reference/functions/revalidatePath/)
- [revalidateTag](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/)
- [redirect](/zh-doc-nextjs/docs/app/api-reference/functions/redirect/)
- [refresh](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/)
- [serverActions](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/serverActions/)
