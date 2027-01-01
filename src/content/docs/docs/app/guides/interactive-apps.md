---
title: "构建交互式应用"
slug: "docs/app/guides/interactive-apps"
original: "https://nextjs.org/docs/app/guides/interactive-apps"
sourceHash: "90d48a4c0bfa720d8eab5a5b9288454396a4ef9631415a98430ed2e1d013141e"
---

当用户交互需要在服务端执行工作时，结果并不会立即可用。网络请求的完成时间未知，也可能成功或失败。等待期间，客户端应提供反馈，并对这些状态作出响应。否则，用户只能看到旧数据，并可能产生疑惑：应用到底有没有开始处理？

本指南为名为 *Taskboard* 的任务管理应用添加及时的响应反馈。每一步处理不同类型的待完成工作，从流式传输较慢的读取结果，到在服务器响应之前确认更新操作。

:::info[须知]
本指南中的模式也能改善 [Core Web Vitals](https://web.dev/articles/vitals)。使用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 进行流式传输，让应用外壳能在较慢的读取完成前先绘制，从而降低 [FCP](https://web.dev/articles/fcp) 和 [LCP](https://web.dev/articles/lcp)。乐观 UI 和 Transition 让点击发生的那一帧能够快速完成，从而降低 [INP](https://web.dev/articles/inp)。预取下一条路由，使目标页面的 FCP、LCP 和 INP 几乎能够瞬时完成。这些模式很有帮助，但不能代替常规的 INP 优化工作：减少交付给客户端的 JavaScript，并在交互期间避免阻塞性的网络往返。
:::

## 示例 {#example}

以下模式按顺序逐步构建：将较慢的数据读取放在加载边界后流式传输；增加即时响应的优先级切换；通过回调 prop 构建可复用的筛选器；在评论得到确认前先显示它；在放置卡片时将它移动到另一列；在创建对话框中管理表单生命周期；向父组件传递正在删除的信号。最后一步缓存可复用的数据读取，使导航保持即时响应。

配套的 [Taskboard 演示](https://async-react-demo.labs.vercel.dev)（[源代码](https://github.com/nextjs/async-react-demo)）能让你看到本指南每一种模式的实际效果。

应用按功能组织。任务领域的一切内容（查询、Server Function 和组件）都位于 `features/task/` 中。共享 UI 基础组件位于 `components/ui/`，`app/` 中的页面负责组合功能组件。本指南使用的文件路径遵循这一结构。

起点是一个从数据库读取任务与评论的 Server Component 应用，没有 [`<Suspense>`](/zh-doc-nextjs/docs/app/guides/streaming/) 边界，也没有缓存。Client Component 调用 [Server Function](/zh-doc-nextjs/docs/app/getting-started/mutating-data/) 来修改这些数据。每次修改之后，Server Function 调用 [`refresh()`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/)，让服务端使用最新数据进行重新渲染：

```ts filename="features/task/task-actions.ts"
'use server'

import { refresh } from 'next/cache'
import { PRIORITY_CYCLE } from '@/lib/data'
import { getTaskById, updateTaskPriority } from '@/lib/db'

export async function cyclePriority(taskId: string) {
  const task = await getTaskById(taskId)
  if (!task) return null
  const newPriority = PRIORITY_CYCLE[task.priority]
  await updateTaskPriority(taskId, newPriority)
  refresh()
  return newPriority
}
```

### 第 1 步：使用 Suspense 流式传输较慢的数据 {#step-1-stream-slow-data-with-suspense}

任务详情页会读取任务及其评论。当两项读取都在页面组件的顶部等待时，整个页面会一直阻塞，直到最慢的那项读取完成。

```tsx filename="app/task/[id]/page.tsx"
import { getTask } from '@/features/task/task-queries'
import { TaskDetail } from '@/features/task/components/task-detail'
import { CommentSection } from '@/features/task/components/comment-section'

export default async function TaskPage({ params }) {
  const { id } = await params
  const task = await getTask(id)

  return (
    <div>
      <TaskDetail task={task} />
      <CommentSection taskId={id} />
    </div>
  )
}
```

这个版本在 `getTask` 完成之前不会渲染任何内容，而且只有在它完成之后才会开始读取评论。

将数据读取拆分到不同的组件，为每个组件传入一个 Promise，并用 [`<Suspense>`](https://react.dev/reference/react/Suspense) 包裹它们。这样页面组件就变成同步组件，立即返回外壳，而服务端会在各部分数据完成时流式传输相应内容：

```tsx filename="app/task/[id]/page.tsx"
import { Suspense } from 'react'
import {
  TaskDetail,
  TaskDetailSkeleton,
} from '@/features/task/components/task-detail'
import {
  CommentSection,
  CommentSectionSkeleton,
} from '@/features/task/components/comment-section'

export default function TaskPage({ params }) {
  return (
    <div>
      <Suspense fallback={<TaskDetailSkeleton />}>
        {params.then(({ id }) => (
          <>
            <TaskDetail id={id} />
            <Suspense fallback={<CommentSectionSkeleton />}>
              <CommentSection taskId={id} />
            </Suspense>
          </>
        ))}
      </Suspense>
    </div>
  )
}
```

每个区块组件各自等待所需的数据：

```tsx filename="features/task/components/task-detail.tsx"
export async function TaskDetail({ id }) {
  const task = await getTask(id)
  return <TaskHeader task={task} />
}
```

在 JSX 中直接调用 `params.then()` 可使页面保持同步。外层 `<Suspense>` 覆盖参数的解析以及任务详情的读取。`TaskDetail` 完成后，React 会揭示任务页头及嵌套的 `<Suspense>` 边界，该边界会在加载评论期间展示 `CommentSectionSkeleton`。

现在，页面外壳会立即绘制，任务页头在 `getTask` 完成时流式到达，评论区则在 `getComments` 完成时接着到达。

有关流式传输模式的更多信息，参见[流式传输指南](/zh-doc-nextjs/docs/app/guides/streaming/)。

### 第 2 步：即时响应切换操作 {#step-2-respond-instantly-to-a-toggle}

每张任务卡片都有一个优先级指示器，点击时会在低、中、高三个级别之间循环切换。

按钮渲染来自服务端的 `priority` prop。调用 Server Function 会启动修改操作，但不会改变当前渲染中的这个 prop。

这里直接调用 Server Function：

```tsx filename="features/task/components/task-card.tsx"
'use client'

import { cyclePriority } from '@/features/task/task-actions'

export function TaskCard({ id, priority }) {
  return (
    <button onClick={() => cyclePriority(id)} className={priorityDot[priority]}>
      {priority}
    </button>
  )
}
```

如果点击圆点，Server Function 会运行，但按钮会继续渲染旧的 `priority` prop，直到下一次服务端渲染结果到达。

改用 [`useOptimistic`](https://react.dev/reference/react/useOptimistic) 和 [`useTransition`](https://react.dev/reference/react/useTransition) 代替直接调用。`useOptimistic` 提供一个替代旧 prop 进行渲染的值，而 `useTransition` 让 Server Function 成为一个 Transition 的一部分。只要 Transition 仍未完成，乐观值就会持续生效：

```tsx filename="features/task/components/task-card.tsx"
'use client'

import { useOptimistic, useTransition } from 'react'
import { cyclePriority } from '@/features/task/task-actions'
import { PRIORITY_CYCLE } from '@/lib/data'

export function TaskCard({ id, priority }) {
  const [optimisticPriority, setOptimisticPriority] = useOptimistic(priority)
  const [, startTransition] = useTransition()

  function handlePriority() {
    startTransition(async () => {
      setOptimisticPriority(PRIORITY_CYCLE[optimisticPriority])
      await cyclePriority(id)
    })
  }

  return (
    <button
      onClick={handlePriority}
      className={priorityDot[optimisticPriority]}
    >
      {optimisticPriority}
    </button>
  )
}
```

`setOptimisticPriority` 调用会在当前帧将 UI 更新为循环中的下一个值。从 `optimisticPriority` 而非 prop 读取当前值，意味着快速双击时仍能正确循环，而不是读取过时的闭包值。

Transition 结束并收到最新数据后，乐观值会恢复为服务端重新渲染所得的新 prop。如果 `useTransition` 内的 Server Function 抛出异常，错误会被转发至最近的[错误边界](/zh-doc-nextjs/docs/app/api-reference/file-conventions/error/)，不必手动编写 `try`/`catch`。

现在鼠标一松开，颜色就会改变。再次点击会切换到下一个值，无须等待第一次修改完成。

### 第 3 步：为筛选操作提供等待反馈 {#step-3-filter-with-pending-feedback}

看板有一组标签筛选按钮（Design、Frontend、Backend）。点击标签会更新查询参数以筛选任务列表。

选中的筛选条件来自 URL。调用 `router.push()` 会启动客户端导航，服务端使用新的搜索参数重新渲染看板。在这次导航完成前，页面仍然渲染旧的 URL 状态。

这里直接调用 `router.push()`：

```tsx filename="features/task/components/label-filter.tsx"
'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export function LabelFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()

  function handleFilter(value: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set('label', value)
    else params.delete('label')
    router.push(`/?${params.toString()}`)
  }

  // ...render chips with onClick={handleFilter}
}
```

在这个版本中，`router.push()` 会启动导航，但没有本地的等待状态。标签继续渲染旧的 URL 值，而看板没有任何提示表明新的服务端渲染正在加载。

将筛选器拆分为两个组件。`LabelFilter` 负责更新查询字符串，并将导航回调传递给可复用的 `ChipGroup`，后者处理全部等待反馈：

```tsx filename="features/task/components/label-filter.tsx"
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ChipGroup } from '@/components/ui/chip-group'

const labels = [
  { label: 'Design', value: 'design' },
  { label: 'Frontend', value: 'frontend' },
  { label: 'Backend', value: 'backend' },
]

export function LabelFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const current = searchParams.get('label') ?? null

  function filterAction(value: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('label', value)
    } else {
      params.delete('label')
    }
    router.push(`/?${params.toString()}`)
  }

  return (
    <ChipGroup items={labels} value={current} changeAction={filterAction} />
  )
}
```

`LabelFilter` 决定应用导航的位置，本身不维护任何等待状态。

#### 在组件内部处理等待反馈 {#handle-pending-feedback-internally}

`ChipGroup` 接受 `changeAction` prop，并在自身的 `startTransition` 中调用它。它使用两个 `useOptimistic` Hook：一个用于选中的标签，另一个用于供祖先组件设置样式的 `data-pending` 属性：

```tsx filename="components/ui/chip-group.tsx"
'use client'

import { startTransition, useOptimistic } from 'react'

export function ChipGroup({ items, value, changeAction }) {
  const [optimisticValue, setOptimisticValue] = useOptimistic(value)
  const [isPending, setIsPending] = useOptimistic(false)

  function handleClick(newValue) {
    startTransition(async () => {
      setOptimisticValue(newValue)
      setIsPending(true)
      await changeAction(newValue)
    })
  }

  return (
    <div className="flex gap-1.5" data-pending={isPending ? '' : undefined}>
      {items.map((item) => (
        <button
          key={item.value}
          onClick={() =>
            handleClick(item.value === optimisticValue ? null : item.value)
          }
          className={item.value === optimisticValue ? 'active' : ''}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
```

消费方传入回调（`changeAction`），而设计组件在 Transition 中运行回调。按照约定，命名为 `action` 或以 `Action` 结尾的 prop 表示这种行为。有关这一模式，请参见 React 文档中的[从组件暴露 `action` prop](https://react.dev/reference/react/useTransition#exposing-action-props-from-components)。

`ChipGroup` 根元素上的 `data-pending` 属性让祖先组件可以直接通过 CSS 作出响应，无须协调状态。首页的看板使用 `group-has-data-pending:opacity-50`，在 Transition 运行期间降低亮度，而不是将看板替换成骨架屏。由于 `ChipGroup` 渲染在 `group` 元素内部，因此其任意祖先都可以利用这个属性设置样式。

:::info[须知]
`group-has-data-pending:` 和 `has-data-pending:` 编译为 CSS [`:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) 选择器。每当 `data-pending` 切换时，浏览器都会在锚定的子树中重新计算该选择器。在这里成本较低，因为每次筛选看板只会切换它两次，而且拖拽操作（第 5 步）刻意跳过了它。如果范围较广的 `:has()` 锚点在拖拽或滚动等高频交互中频繁切换，应优先考虑客户端状态，因为大型子树的反复重新计算会逐渐累积开销。
:::

现在“Frontend”标签会在当前帧高亮。筛选后的数据加载期间，看板会变暗，随后更新为筛选后的任务。

### 第 4 步：添加带即时反馈的评论 {#step-4-add-comments-with-instant-feedback}

任务详情页包含评论区。提交评论会在服务端写入新数据，但由 Server Component 渲染已持久化的列表，所以在下一次服务端渲染结果到达之前，列表无法包含新评论。

这里的评论表单使用受控状态管理输入框，并直接调用 Server Function：

```tsx filename="features/task/components/comment-form.tsx"
'use client'

import { useState } from 'react'
import { addComment } from '@/features/task/task-actions'

export function CommentForm({ taskId }) {
  const [content, setContent] = useState('')

  async function handleSubmit() {
    if (!content.trim()) return
    await addComment(taskId, content)
    setContent('')
  }

  return (
    <div>
      <input
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write a comment..."
      />
      <button onClick={handleSubmit}>Send</button>
    </div>
  )
}
```

在这个版本中，提交时 Server Function 会运行，但是输入框仍保留已输入内容，而且在服务端响应之前，列表不会改变。

将评论列表拆为两部分：Server Component 渲染已持久化的评论；Client Component 使用初始值为空数组的 `useOptimistic([])`，仅跟踪**等待确认的评论**。当 Transition 完成、新的渲染携带最新数据到达时，等待列表重置为空，而真正的评论出现在服务端渲染的列表中：

```tsx filename="features/task/components/optimistic-comments.tsx"
'use client'

import { useOptimistic, useRef } from 'react'
import { addComment } from '@/features/task/task-actions'
import { CommentCard } from './comment-card'

export function OptimisticComments({ taskId }) {
  const [pendingComments, setPendingComments] = useOptimistic([])
  const formRef = useRef(null)

  return (
    <>
      <form
        ref={formRef}
        action={async (formData) => {
          const content = formData.get('content')?.trim()
          if (!content) return
          formRef.current?.reset()

          const id = crypto.randomUUID()
          setPendingComments((current) => [
            {
              id,
              content,
              userName: 'You',
              createdAt: new Date().toISOString(),
            },
            ...current,
          ])

          await addComment(taskId, content)
        }}
      >
        <input name="content" placeholder="Write a comment..." required />
        <button type="submit">Send</button>
      </form>
      {pendingComments.map((comment) => (
        <CommentCard key={comment.id} comment={comment} pending />
      ))}
    </>
  )
}
```

提交时会发生三件事：

1. `formRef.current?.reset()` 通过直接操作 DOM 清除输入框。在 Transition 内，[`useState`](https://react.dev/reference/react/useState) 的 setter 会延迟至 Transition 完成，但 `useOptimistic` 的 setter 和 `formRef.reset()` 之类的直接 DOM 调用会在当前帧生效。
2. `setPendingComments` 使用客户端生成的 UUID 将新评论添加到等待列表中。
3. 表单的 `action` 在 Transition 中运行处理函数。

Server Component 在它旁边渲染真正的列表：

```tsx filename="features/task/components/comment-section.tsx"
import { getComments } from '@/features/task/task-queries'
import { CommentCard } from './comment-card'
import { OptimisticComments } from './optimistic-comments'

async function CommentSection({ taskId }) {
  const comments = await getComments(taskId)

  return (
    <div>
      <OptimisticComments taskId={taskId} />
      {comments.map((comment) => (
        <CommentCard key={comment.id} comment={comment} />
      ))}
    </div>
  )
}
```

现在输入框会在提交时清空，列表顶部会出现一张淡化的评论卡片。服务端确认后，淡化卡片消失，服务端渲染列表中的真实评论取代它的位置。

### 第 5 步：在不同列之间移动卡片 {#step-5-move-cards-between-columns}

看板包含三列：Todo、In Progress 和 Done。每一列都从服务端提供的 `tasks` prop 渲染任务。

放置卡片会启动写入新状态的 Server Function。下一次服务端渲染到达之前，`tasks` prop 不会改变，因此客户端需要一个临时任务列表来表示等待确认的移动操作。

这里在放置时调用 Server Function：

```tsx filename="features/task/components/board.tsx"
'use client'

import { use } from 'react'
import { updateStatus } from '@/features/task/task-actions'

export function Board({ tasksPromise }) {
  const tasks = use(tasksPromise)

  function handleDrop(targetStatus, taskId) {
    updateStatus(taskId, targetStatus)
  }

  // ...render columns from tasks
}
```

组件从父级 Server Component 接收到 Promise（见第 1 步的 `<Suspense>` 边界），使用 [`use`](https://react.dev/reference/react/use) 读取其结果。在这一版本中，从“Todo”拖到“In Progress”的卡片在服务器处理更新期间仍停留于旧列，等响应到达后才跳到新列。

添加带 reducer 的 `useOptimistic`，在当前帧重映射卡片的状态。reducer 接收完整的任务列表以及描述哪张卡片移动到何处的 action：

```tsx filename="features/task/components/board.tsx"
'use client'

import { startTransition, use, useOptimistic } from 'react'
import { toast } from 'sonner'
import { updateStatus } from '@/features/task/task-actions'

export function Board({ tasksPromise }) {
  const tasks = use(tasksPromise)
  const [optimisticTasks, moveTask] = useOptimistic(
    tasks,
    (currentTasks, action: { taskId: string; status: Status }) =>
      currentTasks.map((t) =>
        t.id === action.taskId ? { ...t, status: action.status } : t
      )
  )

  function handleDrop(targetStatus, taskId) {
    startTransition(async () => {
      moveTask({ taskId, status: targetStatus })
      const result = await updateStatus(taskId, targetStatus)
      if (!result.success) toast.error(result.error)
    })
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {columns.map((col) => (
        <Column
          key={col.status}
          tasks={optimisticTasks.filter((t) => t.status === col.status)}
          onDrop={(taskId) => handleDrop(col.status, taskId)}
        />
      ))}
    </div>
  )
}
```

reducer 遍历任务列表，更新被拖拽卡片的状态，其余任务保持不变。如果拖拽期间收到后台刷新（例如轮询或其他用户执行的修改），React 会使用更新后的基础数据重新运行 reducer，使乐观移动建立在最新数据上。如果任务不再存在，Server Function 会返回一个错误结果，客户端通过 toast 通知展示这个错误。

这一阶段使用独立的 `startTransition` 而不是 `useTransition`，因为 Hook 的 `isPending` 会触发第 3 步的看板淡化效果。乐观移动本身已提供视觉反馈，不需要等待指示器。如果 Server Function 返回预期的错误，卡片会还原。意外错误会被转发至最近的[错误边界](/zh-doc-nextjs/docs/app/getting-started/error-handling/)。

现在从“Todo”拖到“In Progress”的卡片会在松手的一刻落到目标列中。

### 第 6 步：管理表单生命周期 {#step-6-manage-form-lifecycle}

看板有一个“New Task”按钮，用来打开创建任务的对话框。表单 action 在服务端创建任务，然后刷新看板。示例使用一个接收 `open` 与 `onOpenChange`、并在关闭时卸载内容的 `Dialog` 组件，行为与 [Taskboard 的对话框](https://github.com/nextjs/async-react-demo/blob/main/src/components/ui/dialog.tsx) 相同。

action 尚未完成时，对话框协调三部分客户端状态：提交按钮、字段值以及对话框是否打开。[`useActionState`](https://react.dev/reference/react/useActionState) 可以处理这三部分。

下面的表单手动管理提交状态，并在 `onSubmit` 处理函数中调用 Server Function：

```tsx filename="features/task/components/create-task-modal.tsx"
'use client'

import { useState } from 'react'
import { createTask } from '@/features/task/task-actions'

export function CreateTaskModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const title = formData.get('title')
    if (!title.trim()) return

    setIsSubmitting(true)
    await createTask(formData)
    setIsSubmitting(false)
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Task title..." required />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Task'}
        </button>
      </form>
    </Dialog>
  )
}
```

在此版本中，提交处理函数会运行，但需要两个独立的 `useState` 调用来管理等待状态。由于 `setIsOpen(false)` 在 Transition 外执行，对话框会在看板显示新任务之前关闭。

`useActionState` 可以解决这三个问题：用 `isPending` 控制按钮，用返回的状态管理字段，并将对话框关闭操作包裹起来。

首先，将验证移入 Server Function。验证失败时，`createTask` 会同时返回字段错误以及已提交的文本：

```ts filename="features/task/task-actions.ts"
'use server'

import { z } from 'zod'
import { refresh } from 'next/cache'
import { insertTask } from '@/lib/db'

const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().optional().default(''),
})

export async function createTask(formData: FormData) {
  const title = String(formData.get('title') ?? '')
  const description = String(formData.get('description') ?? '')
  const parsed = createTaskSchema.safeParse({ title, description })
  if (!parsed.success) {
    return {
      success: false as const,
      values: { title, description },
      errors: z.flattenError(parsed.error).fieldErrors,
    }
  }

  await insertTask(parsed.data)
  refresh()
  return { success: true as const }
}
```

然后，将表单渲染为对话框内部的独立组件，并通过 `successAction` prop 传入成功时应执行的操作：

```tsx filename="features/task/components/create-task-modal.tsx"
'use client'

import { useActionState, startTransition, useState } from 'react'
import { toast } from 'sonner'
import { createTask } from '@/features/task/task-actions'

export function CreateTaskModal() {
  const [isOpen, setIsOpen] = useState(false)

  function taskCreatedAction() {
    setIsOpen(false)
    toast.success('Task created')
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <CreateTaskForm successAction={taskCreatedAction} />
    </Dialog>
  )
}

function CreateTaskForm({ successAction }) {
  const [state, formAction, isPending] = useActionState(
    async (_prev, formData) => {
      const result = await createTask(formData)
      if (!result.success) return result

      startTransition(successAction)
      return null
    },
    null
  )
  const titleError = state?.errors.title?.[0]

  return (
    <form action={formAction}>
      <input
        name="title"
        placeholder="Task title..."
        defaultValue={state?.values.title}
        aria-required="true"
        aria-invalid={titleError ? true : undefined}
      />
      {titleError && <p role="alert">{titleError}</p>}
      <input
        name="description"
        placeholder="Describe the task..."
        defaultValue={state?.values.description}
      />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Creating...' : 'Create Task'}
      </button>
    </form>
  )
}
```

action 完成后，React 会重置表单的非受控字段，即使 action 返回错误也是如此。为了保留用户输入的内容，每个输入项通过 `defaultValue` 读取返回值。参见 React 文档中的[在 Action 后保留表单值](https://react.dev/reference/react-dom/components/form#preserve-form-values-after-an-action)。标题输入框使用 `aria-required` 而非 `required`，这样空标题或只包含空白字符的标题也能提交到服务端，显示验证错误，而不是被浏览器拦截。

对话框卸载 `CreateTaskForm` 时，React 会丢弃表单的 action 状态。保存或取消后重新打开对话框，表单会从全新的状态开始。

`useActionState` 会以 Transition 的方式运行 action，因此在 `createTask` 运行期间，对话框保持打开，且 `isPending` 保持为 `true`。`await` 之后的状态更新不会自动成为该 Transition 的一部分，所以 `CreateTaskForm` 在 `startTransition` 内调用 `successAction`。与[第 3 步](#handle-pending-feedback-internally) 的 `changeAction` 一样，`Action` 后缀表示该 prop 会在 Transition 中运行。

使用这一包裹之后，React 会将关闭对话框与 `createTask` 内的 `refresh()` 所触发的看板更新合并处理，所以新任务会在对话框关闭的同时出现。不包裹时，对话框会先关闭，看板在下一帧才更新。

:::info[须知]
React 在[React 不会将 `await` 之后的状态更新视为 Transition](https://react.dev/reference/react/useTransition#react-doesnt-treat-my-state-update-after-await-as-a-transition)一节中记录了这一限制。在它得到解决之前，推荐的变通方案就是把 `await` 之后的状态更新包裹到 `startTransition` 中。
:::

成功 action 也是 toast 通知等副作用应该放置的位置。`taskCreatedAction` 只有在 `createTask` 成功之后才会运行，所以验证失败时绝不会触发 toast。

现在提交时按钮文案会变为“Creating...”，并被淡化。保存成功后，对话框关闭、新任务出现在看板上，而且会弹出 toast 来确认操作。

:::info[须知]
配套应用在模态框中添加了状态、优先级、指派人及标签选择器。隐藏的表单输入项负责提交每个选择器的 React 状态。验证错误不会丢失选择器的选项，而 `CreateTaskForm` 卸载时则会重置它们。
:::

### 第 7 步：向父组件传递等待删除信号 {#step-7-signal-pending-deletion-to-a-parent}

每张评论卡片都有一个删除按钮，在服务端删除评论，下一次渲染后该评论会从列表中消失。

在点击与下一次渲染之间，卡片仍会显示旧数据。列表自身不知道有一项删除正在等待完成，因此必须由按钮发出信号。

这一步复用第 3 步的 `data-pending` CSS 钩子，但改为通过 `useOptimistic(false)` 驱动它，而不是通过 `useTransition` 提供的 `isPending`。

这里直接调用 Server Function：

```tsx filename="features/task/components/delete-button.tsx"
'use client'

import { Trash2 } from 'lucide-react'
import { deleteComment } from '@/features/task/task-actions'

export function DeleteButton({ commentId }) {
  return (
    <button
      onClick={() => deleteComment(commentId)}
      aria-label="Delete comment"
    >
      <Trash2 className="size-3" />
    </button>
  )
}
```

此版本的评论会保持完全可见，直到下一次服务端渲染。

将 action 包裹在 `<form>` 内，通过 `useOptimistic(false)` 跟踪等待状态，并通过 `data-pending` 属性暴露它。使用 `deleteAction` prop 接收 action，以便父级评论卡片能够通过 CSS 作出响应：

```tsx filename="features/task/components/delete-button.tsx"
'use client'

import { useOptimistic } from 'react'
import { Trash2 } from 'lucide-react'

export function DeleteButton({
  deleteAction,
}: {
  deleteAction: () => void | Promise<void>
}) {
  const [isPending, setIsPending] = useOptimistic(false)

  return (
    <form
      action={async () => {
        setIsPending(true)
        await deleteAction()
      }}
    >
      <button
        type="submit"
        disabled={isPending}
        data-pending={isPending ? '' : undefined}
        aria-label="Delete comment"
      >
        <Trash2 className="size-3" />
      </button>
    </form>
  )
}
```

父级评论卡片使用 Tailwind 的 `has-data-pending:` 变体，在任何后代元素设置 `data-pending` 属性时淡化自身。只有按钮知道删除操作是否正在等待，因此通过 CSS 属性暴露该状态，任何祖先都可以淡化自身，无须提升状态，也无须逐层传递回调：

```tsx filename="features/task/components/comment-card.tsx"
<div className="rounded-lg px-3 transition-all has-data-pending:opacity-30">
  {/* comment content */}
  {deleteAction && <DeleteButton deleteAction={deleteAction} />}
</div>
```

父级 Server Component 会将 Server Function 与评论 ID 绑定，从而保持 `DeleteButton` 的可复用性：

```tsx filename="features/task/components/comment-section.tsx"
<CommentCard
  comment={comment}
  deleteAction={
    comment.userName === 'You'
      ? deleteComment.bind(null, comment.id)
      : undefined
  }
/>
```

现在，卡片会在点击生效的瞬间淡化为 30% 不透明度。当服务端确认并且下一次渲染到达时，卡片从列表中卸载。

### 第 8 步：使重复导航即时完成 {#step-8-make-repeat-navigation-instant}

到目前为止的每个模式都让单次交互更加流畅。跨多次导航时，相同的读取仍会重复执行，同样的备用界面也会再次绘制。通过[缓存](/zh-doc-nextjs/docs/app/getting-started/caching/)可复用的读取、并结合真实请求[预取](/zh-doc-nextjs/docs/app/guides/prefetching/)结果，可以弥补这方面的不足，而不必把数据模型移入浏览器。

这一步使用 Next.js 16 引入的 [Cache Components](/zh-doc-nextjs/docs/app/api-reference/config/next-config-js/cacheComponents/)。第 1 至第 7 步不需要这一特性。如果没有使用 Cache Components，请参见[不使用 Cache Components 的缓存](/zh-doc-nextjs/docs/app/guides/caching-without-cache-components/)。

在 `next.config.ts` 中启用它：

```ts filename="next.config.ts"
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

启用 Cache Components 后，预渲染验证会应用于每一条路由，而不只是这一步涉及的路由。在 [`<Suspense>`](https://react.dev/reference/react/Suspense) 外读取 `cookies()`、`headers()` 或 `searchParams` 等请求数据的路由，现在会阻止预渲染，需要采用第 1 步的处理方式。若要在现有应用中启用它，请参见[迁移到 Cache Components](/zh-doc-nextjs/docs/app/guides/migrating-to-cache-components/)。

#### 缓存可复用的读取 {#cache-reusable-reads}

针对每项服务端读取，考虑它是否应该在各次请求之间复用，以及每次写入能否精确地让它失效。任务数据足够稳定，适合缓存，并且具有清晰的单个 ID 标签：

```ts filename="features/task/task-queries.ts"
import { cacheLife, cacheTag } from 'next/cache'
import { getTaskById } from '@/lib/db'

export async function getTask(id: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('tasks', `task-${id}`)

  return getTaskById(id)
}
```

按 ID 划分的标签 `task-${id}` 为单项任务提供了自己的控制标识。范围更广的 `tasks` 标签覆盖整个列表。有关缓存作用域（`'use cache: private'`、`'use cache: remote'`）、缓存生命周期及标签模式，请参见[缓存指南](/zh-doc-nextjs/docs/app/getting-started/caching/)。

#### 由修改操作触发失效 {#invalidate-from-mutations}

[`refresh()`](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/) 会重新执行动态工作，但仍保留已有缓存项。将它替换为 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)，更新每次写入涉及的标签：

```ts filename="features/task/task-actions.ts"
'use server'

import { updateTag } from 'next/cache'
import { updateTaskStatus } from '@/lib/db'

export async function updateStatus(taskId: string, newStatus: Status) {
  const updated = await updateTaskStatus(taskId, newStatus)
  if (!updated) {
    return { success: false as const, error: 'Task no longer exists' }
  }

  updateTag('tasks')
  updateTag(`task-${taskId}`)
  return { success: true as const, status: newStatus }
}
```

每个 Server Function 都遵循相同模式：先执行写入，再调用 `updateTag` 处理所有发生变化的缓存读取。动态读取没有可失效的标签，因此这些修改应使用 `refresh()`。

本演示中，评论线程保持动态，因为阅读者希望打开的任务页面上的讨论能够立即更新。添加或删除评论会调用 `refresh()`，它会针对当前路由重新执行动态评论读取，同时保留任务缓存。有关标签模式、基于时间的重新验证以及从路由处理函数触发按需失效，请参见[重新验证指南](/zh-doc-nextjs/docs/app/getting-started/revalidating/)。

#### 使用真实请求预取目标页面 {#prefetch-the-destination-with-the-real-request}

在[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)（Next.js 16.3 及之后版本）下，`<Link>` 会预取目标页面的 [App Shell](/zh-doc-nextjs/docs/app/glossary/#app-shell)，也就是针对当前用户、在不同链接之间共享的路由输出。外壳不包含 [URL 数据](/zh-doc-nextjs/docs/app/glossary/#url-data)，因为 `params` 与 `searchParams` 都由具体链接决定。可以通过 `prefetch={true}` 让链接启用[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/)，以便在点击之前就解析相应 URL 数据：

```tsx filename="features/task/components/task-card.tsx"
<Link href={`/task/${id}`} prefetch={true}>
  {/* … */}
</Link>
```

当目标页面包含用户下一步很可能需要的 URL 专属工作时，逐链接预取最有价值。缓存读取使预取输出能在 [Client Cache](/zh-doc-nextjs/docs/app/glossary/#client-cache) 中复用，并能按标签失效；动态读取也可以在点击之前完成，但每次预取都可能执行实际的服务端工作。在配套应用中，任务卡片滚动进入视口时预取详情页，因此用户点击时页面可以立即绘制。

## 后续步骤 {#next-steps}

本指南中的模式将少量基础能力加以组合：

| 场景 | 使用 |
| --- | --- |
| 较慢的数据应流式到达且不阻塞页面 | [`<Suspense>`](https://react.dev/reference/react/Suspense) |
| 异步工作运行期间某个值应当更新 | [`useOptimistic`](https://react.dev/reference/react/useOptimistic) |
| 异步工作需要等待状态、错误处理或协调 UI 更新 | [`useTransition`](https://react.dev/reference/react/useTransition) |
| 表单需要等待状态、重置及结果状态 | [`useActionState`](https://react.dev/reference/react/useActionState) |
| 祖先组件应该展示其他位置工作的等待状态 | 使用 CSS 为 [`data-pending`](https://react.dev/reference/react-dom/components/form#props) 属性设置样式 |
| 可复用的读取应跨请求保留，并在写入后保持最新 | [`'use cache'`](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/) 配合 [`cacheTag`](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)，由 [`updateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/) 或 [`revalidateTag`](/zh-doc-nextjs/docs/app/api-reference/functions/revalidateTag/) 重新验证 |
| 交互式应用各页面间的导航应具备即时响应的体验 | 通过[部分预取](/zh-doc-nextjs/docs/app/guides/adopting-partial-prefetching/)进行 [`<Link>`](/zh-doc-nextjs/docs/app/api-reference/components/link/) 预取，对于依赖 URL 数据的内容使用 `prefetch={true}` 进行[逐链接预取](/zh-doc-nextjs/docs/app/guides/optimizing-prefetching/) |

多数模式会结合两种或更多基础能力。请选择适合当前约束条件的那种能力。

相关指南：

- [客户端数据获取](/zh-doc-nextjs/docs/app/guides/client-side-data-fetching/)，介绍在浏览器中直接获取数据、通过 Server Component 提供初始数据以及协调客户端缓存。
- [流式传输](/zh-doc-nextjs/docs/app/guides/streaming/)，介绍加载边界与 `<Suspense>` 模式。
- [即时导航](/zh-doc-nextjs/docs/app/guides/instant-navigation/)，用来验证导航保持即时响应。
- [视图过渡](/zh-doc-nextjs/docs/app/guides/view-transitions/)，为状态变更添加动画。
- [单页应用](/zh-doc-nextjs/docs/app/guides/single-page-applications/#mutating-data-with-server-actions)，其中共享 reducer 的 `useOptimistic` 示例可以协调客户端与服务端的列表更新。

## 相关内容 {#related}

进一步了解本指南所用的 API：

- [refresh](/zh-doc-nextjs/docs/app/api-reference/functions/refresh/)
- [use cache](/zh-doc-nextjs/docs/app/api-reference/directives/use-cache/)
- [cacheTag](/zh-doc-nextjs/docs/app/api-reference/functions/cacheTag/)
- [updateTag](/zh-doc-nextjs/docs/app/api-reference/functions/updateTag/)
