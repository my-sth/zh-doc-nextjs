---
title: "如何使用 Server Actions 创建表单"
slug: "docs/app/guides/forms"
original: "https://nextjs.org/docs/app/guides/forms"
sourceHash: "7d08dc58a1c8bf539185b87ab20bffd20162fd69e9b2514da531294e4c8fb477"
---

React Server Actions 是在服务端执行的[服务端函数](https://react.dev/reference/rsc/server-functions)。可以在服务端组件和客户端组件中调用它们来处理表单提交。本指南将带你了解如何使用 Server Actions 在 Next.js 中创建表单。有关表单之外的 Server Action 行为（单次往返响应、顺序派发、安全性和部署），参见 [Server Actions 与数据变更](/zh-doc-nextjs/docs/app/guides/server-actions/)。

:::warning[注意]
即使表单仅在已通过身份认证的页面中渲染，也务必在每个 Server Action 内验证[身份认证与授权](/zh-doc-nextjs/docs/app/guides/authentication/)。更多细节见[数据安全指南](/zh-doc-nextjs/docs/app/guides/data-security/)。
:::

## 工作原理 {#how-it-works}

React 扩展了 HTML [`<form>`](https://developer.mozilla.org/docs/Web/HTML/Element/form) 元素，使你可以通过 [`action`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form#action) 属性调用 Server Action。

在表单中使用时，该函数会自动接收 [`FormData`](https://developer.mozilla.org/docs/Web/API/FormData/FormData) 对象。随后可以使用原生的 [`FormData` 方法](https://developer.mozilla.org/en-US/docs/Web/API/FormData#instance_methods)提取数据：

```tsx filename="app/invoices/page.tsx" switcher
import { auth } from '@/lib/auth'

export default function Page() {
  async function createInvoice(formData: FormData) {
    'use server'

    const session = await auth()
    if (!session?.user) {
      throw new Error('Unauthorized')
    }

    const rawFormData = {
      customerId: formData.get('customerId'),
      amount: formData.get('amount'),
      status: formData.get('status'),
    }

    // mutate data
    // revalidate the cache
  }

  return <form action={createInvoice}>...</form>
}
```

```jsx filename="app/invoices/page.js" switcher
import { auth } from '@/lib/auth'

export default function Page() {
  async function createInvoice(formData) {
    'use server'

    const session = await auth()
    if (!session?.user) {
      throw new Error('Unauthorized')
    }

    const rawFormData = {
      customerId: formData.get('customerId'),
      amount: formData.get('amount'),
      status: formData.get('status'),
    }

    // mutate data
    // revalidate the cache
  }

  return <form action={createInvoice}>...</form>
}
```

> **补充说明：** 处理具有多个字段的表单时，请使用 JavaScript 的 [`Object.fromEntries()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries)。例如：`const rawFormData = Object.fromEntries(formData)`。注意，这个对象会包含以 `$ACTION_` 为前缀的额外属性。

## 传递额外参数 {#passing-additional-arguments}

除了表单字段以外，还可以通过 JavaScript 的 [`bind`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind) 方法向服务端函数传入额外参数。例如，向 `updateUser` 服务端函数传入 `userId` 参数：

```tsx filename="app/client-component.tsx" highlight={6} switcher
'use client'

import { updateUser } from './actions'

export function UserProfile({ userId }: { userId: string }) {
  const updateUserWithId = updateUser.bind(null, userId)

  return (
    <form action={updateUserWithId}>
      <input type="text" name="name" />
      <button type="submit">Update User Name</button>
    </form>
  )
}
```

```jsx filename="app/client-component.js" highlight={6} switcher
'use client'

import { updateUser } from './actions'

export function UserProfile({ userId }) {
  const updateUserWithId = updateUser.bind(null, userId)

  return (
    <form action={updateUserWithId}>
      <input type="text" name="name" />
      <button type="submit">Update User Name</button>
    </form>
  )
}
```

服务端函数会接收 `userId` 作为额外参数：

```ts filename="app/actions.ts" switcher
'use server'

export async function updateUser(userId: string, formData: FormData) {}
```

```js filename="app/actions.js" switcher
'use server'

export async function updateUser(userId, formData) {}
```

> **补充说明：**
>
> - 另一种方法是通过表单中的隐藏输入字段传递参数（例如 `<input type="hidden" name="userId" value={userId} />`）。不过，该值会成为渲染后的 HTML 的一部分，并且不会经过编码。
> - `bind` 在服务端组件和客户端组件中均可使用，并支持渐进增强。

## 表单校验 {#form-validation}

表单可以在客户端或服务端进行校验。

- 对于**客户端校验**，可以使用 `required` 和 `type="email"` 等 HTML 属性进行基本校验。
- 对于**服务端校验**，可以使用 [Zod](https://zod.dev/) 或 [Valibot](https://valibot.dev/) 等 Schema 校验库校验表单字段。例如：

```tsx filename="app/actions.ts" switcher
'use server'

import { z } from 'zod'

const schema = z.object({
  email: z.string({
    invalid_type_error: 'Invalid Email',
  }),
})

export default async function createUser(formData: FormData) {
  const validatedFields = schema.safeParse({
    email: formData.get('email'),
  })

  // Return early if the form data is invalid
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  // Mutate data
}
```

```jsx filename="app/actions.js" switcher
'use server'

import { z } from 'zod'

const schema = z.object({
  email: z.string({
    invalid_type_error: 'Invalid Email',
  }),
})

export default async function createUser(formData) {
  const validatedFields = schema.safeParse({
    email: formData.get('email'),
  })

  // Return early if the form data is invalid
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  // Mutate data
}
```

## 校验错误 {#validation-errors}

要显示校验错误或消息，请将定义 `<form>` 的组件转为客户端组件，并使用 React 的 [`useActionState`](https://react.dev/reference/react/useActionState)。

使用 `useActionState` 时，服务端函数签名会发生变化，将新增的 `prevState` 或 `initialState` 参数作为第一个参数。

```tsx filename="app/actions.ts" highlight={5} switcher
'use server'

import { z } from 'zod'

export async function createUser(initialState: any, formData: FormData) {
  const validatedFields = schema.safeParse({
    email: formData.get('email'),
  })
  // ...
}
```

```jsx filename="app/actions.js" highlight={7} switcher
'use server'

import { z } from 'zod'

// ...

export async function createUser(initialState, formData) {
  const validatedFields = schema.safeParse({
    email: formData.get('email'),
  })
  // ...
}
```

随后可以根据 `state` 对象有条件地渲染错误消息。

```tsx filename="app/ui/signup.tsx" highlight={11,18-20} switcher
'use client'

import { useActionState } from 'react'
import { createUser } from '@/app/actions'

const initialState = {
  message: '',
}

export function Signup() {
  const [state, formAction, pending] = useActionState(createUser, initialState)

  return (
    <form action={formAction}>
      <label htmlFor="email">Email</label>
      <input type="text" id="email" name="email" required />
      {/* ... */}
      <p aria-live="polite">{state?.message}</p>
      <button disabled={pending}>Sign up</button>
    </form>
  )
}
```

```jsx filename="app/ui/signup.js" highlight={11,18-20} switcher
'use client'

import { useActionState } from 'react'
import { createUser } from '@/app/actions'

const initialState = {
  message: '',
}

export function Signup() {
  const [state, formAction, pending] = useActionState(createUser, initialState)

  return (
    <form action={formAction}>
      <label htmlFor="email">Email</label>
      <input type="text" id="email" name="email" required />
      {/* ... */}
      <p aria-live="polite">{state?.message}</p>
      <button disabled={pending}>Sign up</button>
    </form>
  )
}
```

Action 完成后，React 会重置非受控字段。要保留已提交的值，请将它们包含在 `state` 的返回值中，并将其传给各字段的 `defaultValue`，如 React 文档中的 [`useActionState`](https://react.dev/reference/react/useActionState#displaying-validation-errors-and-preserving-form-values) 和 [`<form>`](https://react.dev/reference/react-dom/components/form#preserve-form-values-after-an-action) 所示。更完整的示例见《构建交互式应用》指南中的[管理表单生命周期](/zh-doc-nextjs/docs/app/guides/interactive-apps/#step-6-manage-form-lifecycle)。

## 等待状态 {#pending-states}

[`useActionState`](https://react.dev/reference/react/useActionState) Hook 暴露一个 `pending` 布尔值，可用于在 Action 执行期间显示加载指示器或禁用提交按钮。

```tsx filename="app/ui/signup.tsx" highlight={7,12} switcher
'use client'

import { useActionState } from 'react'
import { createUser } from '@/app/actions'

export function Signup() {
  const [state, formAction, pending] = useActionState(createUser, initialState)

  return (
    <form action={formAction}>
      {/* Other form elements */}
      <button disabled={pending}>Sign up</button>
    </form>
  )
}
```

```jsx filename="app/ui/signup.js" highlight={7,12} switcher
'use client'

import { useActionState } from 'react'
import { createUser } from '@/app/actions'

export function Signup() {
  const [state, formAction, pending] = useActionState(createUser, initialState)

  return (
    <form action={formAction}>
      {/* Other form elements */}
      <button disabled={pending}>Sign up</button>
    </form>
  )
}
```

另一种方式是使用 [`useFormStatus`](https://react.dev/reference/react-dom/hooks/useFormStatus) Hook，在 Action 执行期间显示加载指示器。使用此 Hook 时，需要创建一个独立组件来渲染加载指示器。例如，在 Action 尚未完成时禁用按钮：

```tsx filename="app/ui/button.tsx" highlight={6} switcher
'use client'

import { useFormStatus } from 'react-dom'

export function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button disabled={pending} type="submit">
      Sign Up
    </button>
  )
}
```

```jsx filename="app/ui/button.js" highlight={6} switcher
'use client'

import { useFormStatus } from 'react-dom'

export function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button disabled={pending} type="submit">
      Sign Up
    </button>
  )
}
```

之后，可以将 `SubmitButton` 组件嵌套在表单中：

```tsx filename="app/ui/signup.tsx" switcher
import { SubmitButton } from './button'
import { createUser } from '@/app/actions'

export function Signup() {
  return (
    <form action={createUser}>
      {/* Other form elements */}
      <SubmitButton />
    </form>
  )
}
```

```jsx filename="app/ui/signup.js" switcher
import { SubmitButton } from './button'
import { createUser } from '@/app/actions'

export function Signup() {
  return (
    <form action={createUser}>
      {/* Other form elements */}
      <SubmitButton />
    </form>
  )
}
```

> **补充说明：** 在 React 19 中，`useFormStatus` 返回的对象还包含额外的字段，例如 data、method 和 action。如果没有使用 React 19，则只有 `pending` 字段可用。

> **补充说明：** 启用**实验性** [`useOffline`](/zh-doc-nextjs/docs/app/guides/offline-support/) 配置后，因网络连接中断而停止的 Server Action 会保持等待状态，并在网络恢复后完成，用户不会丢失其提交内容。

## 乐观更新 {#optimistic-updates}

可以使用 React 的 [`useOptimistic`](https://react.dev/reference/react/useOptimistic) Hook，在服务端函数执行完毕之前乐观地更新 UI，而不是等到收到响应：

```tsx filename="app/page.tsx" switcher
'use client'

import { useOptimistic } from 'react'
import { send } from './actions'

type Message = {
  message: string
}

export function Thread({ messages }: { messages: Message[] }) {
  const [optimisticMessages, addOptimisticMessage] = useOptimistic<
    Message[],
    string
  >(messages, (state, newMessage) => [...state, { message: newMessage }])

  const formAction = async (formData: FormData) => {
    const message = formData.get('message') as string
    addOptimisticMessage(message)
    await send(message)
  }

  return (
    <div>
      {optimisticMessages.map((m, i) => (
        <div key={i}>{m.message}</div>
      ))}
      <form action={formAction}>
        <input type="text" name="message" />
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
```

```jsx filename="app/page.js" switcher
'use client'

import { useOptimistic } from 'react'
import { send } from './actions'

export function Thread({ messages }) {
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state, newMessage) => [...state, { message: newMessage }]
  )

  const formAction = async (formData) => {
    const message = formData.get('message')
    addOptimisticMessage(message)
    await send(message)
  }

  return (
    <div>
      {optimisticMessages.map((m) => (
        <div>{m.message}</div>
      ))}
      <form action={formAction}>
        <input type="text" name="message" />
        <button type="submit">Send</button>
      </form>
    </div>
  )
}
```

## 嵌套表单元素 {#nested-form-elements}

可以在 `<form>` 内部嵌套的元素中调用 Server Actions，例如 `<button>`、`<input type="submit">` 和 `<input type="image">`。这些元素接受 `formAction` prop 或事件处理函数。

需要在同一个表单中调用多个 Server Actions 时，这很有用。例如，除了发布文章，还可以创建一个专门用于保存文章草稿的 `<button>`。更多信息参见 [React 的 `<form>` 文档](https://react.dev/reference/react-dom/components/form#handling-multiple-submission-types)。

## 以编程方式提交表单 {#programmatic-form-submission}

可以使用 [`requestSubmit()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/requestSubmit) 方法以编程方式触发表单提交。例如，当用户使用 `⌘` + `Enter` 快捷键提交表单时，可以监听 `onKeyDown` 事件：

```tsx filename="app/entry.tsx" switcher
'use client'

export function Entry() {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      (e.key === 'Enter' || e.key === 'NumpadEnter')
    ) {
      e.preventDefault()
      e.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <div>
      <textarea name="entry" rows={20} required onKeyDown={handleKeyDown} />
    </div>
  )
}
```

```jsx filename="app/entry.js" switcher
'use client'

export function Entry() {
  const handleKeyDown = (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      (e.key === 'Enter' || e.key === 'NumpadEnter')
    ) {
      e.preventDefault()
      e.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <div>
      <textarea name="entry" rows={20} required onKeyDown={handleKeyDown} />
    </div>
  )
}
```

这会触发最近的祖先 `<form>` 元素提交，从而调用服务端函数。
