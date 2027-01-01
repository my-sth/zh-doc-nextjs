---
title: "设计视图过渡动画"
slug: "docs/app/guides/view-transitions"
original: "https://nextjs.org/docs/app/guides/view-transitions"
sourceHash: "fd8121a8370d3df7ffac2d6b0bebe7ad8a39d4fd962fb95f3ffbb5da6855e420"
---

在 Web 应用中，路由变化会一次性替换整个页面。一组元素消失，另一组出现，两者之间没有视觉上的联系。比如用户选择一张照片缩略图，前往另一个页面查看详情。两张图片是同一张照片，但屏幕上却没有任何东西传达出这一点。

需要这种过渡动画的应用通常依赖复杂的动画库，管理挂载和卸载的生命周期、跟踪路由切换前后元素的位置，并手动协调时间，以实现元素进入、退出和在不同状态之间移动的动画。

React 的 `<ViewTransition>` 组件集成了浏览器的 [View Transitions API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)，以声明式方式处理这些事情。你只需要为应当持续存在的元素命名，浏览器就会自动在它们的新旧位置之间生成动画。

本指南将介绍涵盖最常见场景的四种模式：共享元素变形、加载状态动画、带方向的导航动画，以及同一路由内部内容的交叉淡入淡出（crossfade）。

## 借助 Agent 添加视图过渡动画 {#add-view-transitions-with-an-agent}

[`vercel-react-view-transitions`](https://skills.sh/vercel-labs/agent-skills/vercel-react-view-transitions) Skill 可以向编程 Agent 传授本指南中的模式，以及将这些模式应用到现有应用时需要的 CSS 配方和故障排查方法。

安装该 Skill：

```bash filename="Terminal"
npx skills add vercel-labs/agent-skills --skill vercel-react-view-transitions
```

然后向 Agent 提供类似下面的提示词：

```prompt
Add view transitions to this app using the vercel-react-view-transitions skill.
```

或者针对具体的过渡动画提出请求，例如：

- 将缩略图变形为主图。
- 在路由之间向前和向后滑动切换。
- 在同一路由中让内容交叉淡入淡出。

如果想自己应用这些模式，请学习下面的详细步骤。

## 示例 {#example}

作为示例，我们将构建一个名为 _Frames_ 的摄影图库。

首先将缩略图变形为主图（共享元素），随后将加载骨架屏过渡为真实内容（Suspense 内容呈现），接着为前进和返回导航添加有方向的滑动（路由过渡），最后用交叉淡入淡出实现不同摄影师选项卡之间的切换（同一路由的过渡）。

示例中用到的资源如下：

- [演示](https://react-view-transitions-demo.labs.vercel.dev)
- [代码](https://github.com/nextjs/react-view-transitions-demo)

在 App Router 中无需配置即可使用视图过渡动画。React 19.3 包含本指南使用的 `<ViewTransition>` 组件和 `addTransitionType` API。

:::info[注意]
React 的集成使用了较新的 View Transitions API 功能（过渡类型与 `view-transition-class`），可在 Chromium 125+ 以及近期版本的 Safari 和 Firefox 中使用。在 Safari 中部分动画的行为可能有所不同。如果浏览器不支持，你的应用仍能正常工作，只是过渡不会产生动画。
:::

从 React 导入 `ViewTransition` 组件：

```tsx
import { ViewTransition } from 'react'
```

[Transition](https://react.dev/reference/react/useTransition)、[`<Suspense>`](https://react.dev/reference/react/Suspense) 和 [`useDeferredValue`](https://react.dev/reference/react/useDeferredValue) 会激活 `<ViewTransition>` 动画。普通的 `setState` 调用不会触发动画。在 Next.js 中，使用 `<Link>`、`router.push()` 和 `router.replace()` 导航属于 Transition，因此会自动激活 `<ViewTransition>` 动画。[浏览器历史记录导航](#browser-history-navigation)不会触发这些动画。

### 第一步：将缩略图变形为主图 {#step-1-morph-a-thumbnail-into-a-hero-image}

图库以网格方式显示照片。点击照片会打开详情页，显示同一张图片的更大版本。没有过渡动画时，缩略图消失，主图出现，两者之间没有视觉联系。用户必须扫视详情页，以确认自己点击的是正确的照片。

在动效设计中，当一个物体在画面切换前后持续存在时，就能传达出连续性。观看者会理解自己看到的是同一个物体，而不是一个替代物。这是最重要的过渡模式：**共享元素变形**。

用具有相同 `name` 的 `<ViewTransition>` 分别包裹网格中的缩略图和详情页中的主图：

```tsx filename="components/photo-grid.tsx"
import { ViewTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'

function PhotoGrid({ photos }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {photos.map((photo) => (
        <Link key={photo.id} href={`/photo/${photo.id}`}>
          <ViewTransition name={`photo-${photo.id}`}>
            <Image src={photo.src} alt={photo.title} />
          </ViewTransition>
        </Link>
      ))}
    </div>
  )
}
```

```tsx filename="app/photo/[id]/photo-content.tsx"
import { ViewTransition } from 'react'
import Image from 'next/image'

async function PhotoContent({ id }) {
  const photo = await getPhoto(id)

  return (
    <ViewTransition name={`photo-${photo.id}`}>
      <div style={{ position: 'relative', aspectRatio: '3 / 2' }}>
        <Image src={photo.src} alt={photo.title} fill />
      </div>
    </ViewTransition>
  )
}
```

`name` prop 用于建立元素的身份。React 会查找新旧页面中名称相同的元素，然后自动在它们的尺寸与位置之间生成动画。无需其他 props 即可实现变形。

现在点击缩略图时，图片会从其网格单元缩放并移动到主图的位置。通过 `<Link href="/">` 返回图库时，就会反向播放变形动画。用户看到的是一个物体在移动，而不是两个物体相互替换。

当目标内容与导航发生在同一次提交中时，就会播放变形动画，预取（缓存）的页面就是这种情况。如果目标页面先挂起并显示后备内容，就不会形成配对，实际内容到达后会改为播放进入动画。

#### 自定义变形动画 {#customizing-the-morph-animation}

无需任何 CSS 即可实现变形。要自定义变形动画，可以同时添加 `share="morph"` 和 `default="none"`。`share` prop 为视图过渡分配 `morph` 类，可以通过 CSS 伪元素选中它。例如，使用 [`blur`](https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/blur) 关键帧让变形过程中的画面更加柔和：

```tsx
<ViewTransition name={`photo-${photo.id}`} share="morph" default="none">
  <Image src={photo.src} alt={photo.title} />
</ViewTransition>
```

为第一步的两个代码片段（`photo-grid.tsx` 和 `photo-content.tsx`）添加相同的 props。`default="none"` 防止每张具名图片在所有无关的过渡中播放各自的交叉淡入淡出动画。如果没有这个设置，每次页面运行任何过渡动画时，所有具名的 `<ViewTransition>` 都会产生动画。当为具名配对添加了 `default="none"` 时，需要保留显式的 `share`。如果设置了 `default="none"` 而没有设置 `share` prop，配对会悄无声息地停止变形。

```css filename="app/globals.css"
::view-transition-group(.morph) {
  animation-duration: 400ms;
}
::view-transition-image-pair(.morph) {
  animation-name: via-blur;
}
@keyframes via-blur {
  30% {
    filter: blur(3px);
  }
}
```

模糊效果隐藏了过渡期间像素级插值的瑕疵。在 400ms 的持续时间内，动画速度既足够慢，可以让人感知到变形，又足够快，让交互显得直接。

### 第二步：使用 Suspense 内容呈现为加载状态添加动画 {#step-2-animate-loading-states-with-suspense-reveals}

照片详情页异步加载内容。数据尚在传输时，Suspense 边界展示骨架屏；数据解析完成后，骨架屏被真实内容取代。

没有过渡动画时，替换瞬间发生，骨架屏消失，内容突然出现。

在动效设计中，垂直方向承载着层级含义。内容向上滑动意味着到达，向下滑动意味着离开。两者结合完成一次交接：占位内容让位于真实内容。

用带退出动画的 `ViewTransition` 包裹 Suspense 的后备内容，再用带进入动画的 `ViewTransition` 包裹实际内容：

```tsx filename="app/photo/[id]/page.tsx"
import { Suspense, ViewTransition } from 'react'

export default async function PhotoPage({ params }) {
  const { id } = await params

  return (
    <Suspense
      fallback={
        <ViewTransition exit="slide-down" default="none">
          <PhotoContentSkeleton />
        </ViewTransition>
      }
    >
      <ViewTransition enter="slide-up" default="none">
        <PhotoContent id={id} />
      </ViewTransition>
    </Suspense>
  )
}
```

与第一步相同，`default="none"` 防止此 `ViewTransition` 在共享元素变形等无关的过渡中播放动画。

CSS 动画采用不对称的时间安排。退出速度较快（150ms）；进入时的淡入更慢（210ms），并延迟到退出完成后开始，而其滑动时间更长（400ms）：

```css filename="app/globals.css"
:root {
  --duration-exit: 150ms;
  --duration-enter: 210ms;
  --duration-move: 400ms;
}

::view-transition-old(.slide-down) {
  animation:
    var(--duration-exit) ease-out both fade reverse,
    var(--duration-exit) ease-out both slide-y reverse;
}
::view-transition-new(.slide-up) {
  animation:
    var(--duration-enter) ease-in var(--duration-exit) both fade,
    var(--duration-move) ease-in both slide-y;
}

@keyframes fade {
  from {
    filter: blur(3px);
    opacity: 0;
  }
  to {
    filter: blur(0);
    opacity: 1;
  }
}
@keyframes slide-y {
  from {
    transform: translateY(10px);
  }
  to {
    transform: translateY(0);
  }
}
```

这种不对称是刻意设计的。旧内容应迅速离开，以免争夺注意力。新内容应更柔和地到达，让用户有时间感知它。进入淡入动画上的 `var(--duration-exit)` 延迟意味着，新内容会等待旧内容完全离开后才变为可见。

现在刷新页面时，骨架屏向下滑动并淡出，片刻之后，真实内容向上滑动并淡入。

### 第三步：为导航添加方向性动效 {#step-3-add-directional-motion-for-navigation}

现在图库中的图片能够变形，加载状态也有了动画，但在页面之间导航时仍没有方向信号。向前导航和返回的效果完全一样。用户无法从动画判断自己是深入了应用，还是返回了之前的页面。

在电影和动画中，水平方向承载着空间位置的含义。向左移动表示向前推进（类似于从左到右阅读的语言中翻动书页），向右移动表示返回。这一惯例已经根深蒂固，违背它会让人感到失去方向感。

在 `<Link>` 上使用 `transitionTypes` prop，为向前导航添加类型标记：

```tsx filename="components/photo-grid.tsx"
<Link href={`/photo/${photo.id}`} transitionTypes={['nav-forward']}>
  {/* photo thumbnail */}
</Link>
```

应用中的其他链接也适用相同模式。例如照片详情页上的上一张/下一张箭头，可以分别使用 `nav-back` 和 `nav-forward`，让动画沿对应方向播放。

对于让用户返回上一页面的链接，使用 `nav-back`：

```tsx filename="app/photo/[id]/page.tsx"
<Link href="/" transitionTypes={['nav-back']}>
  ← Gallery
</Link>
```

过渡类型不是自动确定的。你需要根据应用的导航层级，决定哪些链接算作“向前”，哪些算作“返回”。

然后用 `ViewTransition` 包裹页面内容，将过渡类型映射到具有方向的动画：

```tsx filename="app/photo/[id]/page.tsx"
<ViewTransition
  enter={{
    'nav-forward': 'nav-forward',
    'nav-back': 'nav-back',
    default: 'none',
  }}
  exit={{
    'nav-forward': 'nav-forward',
    'nav-back': 'nav-back',
    default: 'none',
  }}
  default="none"
>
  {/* page content */}
</ViewTransition>
```

`enter` 和 `exit` props 接受一个以过渡类型为键的对象。导航携带 `nav-forward` 类型时，退出动画将旧内容向左滑出，进入动画将新内容从右侧滑入。`default: "none"` 确保没有类型的过渡（如 `router.refresh()` 或 Suspense 内容呈现）不会产生方向性动画。

用相同方式包裹每个参与的页面。为了使图库在向前导航时滑出、在 `nav-back` 时滑回，其页面也需要相同的包裹组件。应该将该包裹组件放在各个 `page.tsx` 中，而不是放在 layout 中。布局会在导航前后持续存在，所以永远不会触发进入与退出：

```tsx filename="app/page.tsx"
<ViewTransition
  enter={{
    'nav-forward': 'nav-forward',
    'nav-back': 'nav-back',
    default: 'none',
  }}
  exit={{
    'nav-forward': 'nav-forward',
    'nav-back': 'nav-back',
    default: 'none',
  }}
  default="none"
>
  <PhotoGrid photos={photos} />
</ViewTransition>
```

方向性滑动所需的 CSS：

```css filename="app/globals.css"
::view-transition-old(.nav-forward) {
  --slide-offset: -60px;
  animation:
    150ms ease-in both fade reverse,
    400ms ease-in-out both slide reverse;
}
::view-transition-new(.nav-forward) {
  --slide-offset: 60px;
  animation:
    210ms ease-out 150ms both fade,
    400ms ease-in-out both slide;
}

::view-transition-old(.nav-back) {
  --slide-offset: 60px;
  animation:
    150ms ease-in both fade reverse,
    400ms ease-in-out both slide reverse;
}
::view-transition-new(.nav-back) {
  --slide-offset: -60px;
  animation:
    210ms ease-out 150ms both fade,
    400ms ease-in-out both slide;
}

@keyframes slide {
  from {
    translate: var(--slide-offset);
  }
  to {
    translate: 0;
  }
}
```

60px 的偏移量足以表达方向，又不会迫使用户追踪快速横穿屏幕的元素。

#### 固定页头 {#anchoring-the-header}

方向性滑动过程中，页头不应移动。滑动的页头会破坏用户的空间参照点。用户需要一个固定的参考位置，才能判断移动的是 _内容_，而不是整个视口。

为页头分配 `viewTransitionName`，并通过 CSS 抑制其动画：

```tsx filename="components/header.tsx"
<header style={{ viewTransitionName: 'site-header' }}>
  {/* navigation links */}
</header>
```

```css filename="app/globals.css"
::view-transition-group(site-header) {
  animation: none;
  z-index: 100;
}
::view-transition-old(site-header) {
  display: none;
}
::view-transition-new(site-header) {
  animation: none;
}
```

对旧快照设置 `display: none`，可以防止新旧页头短暂同时可见时产生的闪烁。`z-index: 100` 确保页头渲染在滑动内容上方。

现在向前导航进入照片时，内容向左滑动。点击标有 `nav-back` 的“← Gallery”链接时，内容向右滑动。两次过渡过程中，页头都保持固定。

#### 浏览器历史记录导航 {#browser-history-navigation}

浏览器的后退与前进按钮、历史记录滑动手势，以及 `router.back()` 和 `router.forward()` 不会触发视图过渡动画，包括共享元素变形。Next.js 通过 `popstate` 处理这些导航，为了保留滚动与表单恢复，[React 会跳过视图过渡动画](https://react.dev/reference/react/ViewTransition#building-view-transition-enabled-routers)。即使 `name` props 匹配，也不会改变这一行为。

要为返回图库添加动画，可以使用上面的 `<Link href="/">`。它会启动一次新的导航，而不是遍历浏览器的历史记录。匹配的 `name` props 启用共享元素变形，`transitionTypes={['nav-back']}` 选择方向性滑动动画。

#### 保持页面可交互 {#keeping-the-page-interactive}

过渡运行时，`::view-transition` 覆盖层会捕获指针事件，因此动画期间的点击会丢失。可以让这些事件穿透覆盖层，到达真实页面：

```css filename="app/globals.css"
::view-transition {
  pointer-events: none;
}
```

这会恢复未命名内容的交互能力。过渡期间，命中测试仍会跳过具名参与元素（例如固定的页头），因此请保持过渡简短，并避免为用户可能快速连续点击的元素命名。

#### 尊重减少动态效果的偏好 {#respecting-reduced-motion}

方向性滑动模拟在视口内的真实移动，这是触发动效敏感的最常见因素。变形、内容呈现和交叉淡入淡出风险较低，因为它们影响的范围较小，或者依靠透明度而非位置变化。

最简单的方式是禁用所有动画持续时间：

```css filename="app/globals.css"
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(*),
  ::view-transition-new(*),
  ::view-transition-group(*) {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
  }
}
```

没有动画时，内容立刻替换，这就是浏览器的默认行为。更加精细的处理方式是移除位置移动，但保留交叉淡入淡出和透明度过渡。更多介绍参阅[《减少动态效果并不总是意味着完全不动》](https://css-tricks.com/nuking-motion-with-prefers-reduced-motion/)（No Motion Isn't Always prefers-reduced-motion）。

### 第四步：为同一路由内部的内容添加交叉淡入淡出 {#step-4-crossfade-content-within-the-same-route}

图库中包含一个摄影师板块，带有多个选项卡。每个选项卡显示不同摄影师的照片，但具有相同的路由结构：`/collection/[slug]`。点击不同选项卡并不像导航到新页面，而更像在同一容器内切换内容。

这里使用方向性滑动并不恰当。滑动传达“前往一个新位置”，交叉淡入淡出则传达“位置相同，内容不同”。容器持续存在（连续性），只替换内部的网格（内容切换）。

使用 `ViewTransition`，将 `key` 设置为当前 slug。当 key 改变时，React 在新旧内容之间触发过渡动画：

```tsx filename="app/collection/[slug]/page.tsx"
import { Suspense, ViewTransition } from 'react'

export default async function CollectionPage({ params }) {
  const { slug } = await params

  return (
    <Suspense fallback={<CollectionGridSkeleton />}>
      <ViewTransition
        key={slug}
        name="collection-content"
        share="auto"
        enter="auto"
        default="none"
      >
        <CollectionGrid slug={slug} />
      </ViewTransition>
    </Suspense>
  )
}
```

`share="auto"` 和 `enter="auto"` props 告诉 React 使用默认的交叉淡入淡出动画。`name` prop 赋予容器身份，让 React 知道需要对什么产生动画。导航触发过渡；`key={slug}` 的变化导致 React 将新旧内容视为一组退出/进入配对（激活 `share`），而不是在原地更新。

点击不同摄影师的选项卡时，网格产生交叉淡入淡出动画。选项卡栏和周围布局不会移动，只有照片网格在不同状态之间过渡。

## 后续步骤 {#next-steps}

现在你已经了解了如何在导航过程中使用视图过渡来传达含义。共享元素传达跨路由的连续性，Suspense 内容呈现为加载过程中的交接添加动画，方向性滑动承载导航历史含义，交叉淡入淡出则表示同一位置内部内容的变化。

每种模式都为用户回答了一个不同的问题：

| 模式 | 传达的含义 |
| --- | --- |
| 共享元素（变形） | “同一个对象，深入查看” |
| Suspense 内容呈现 | “数据已经加载完成” |
| 方向性滑动 | “向前推进 / 返回” |
| 同一路由交叉淡入淡出 | “相同位置，不同内容” |

有关 API 详情及更多模式：

- [Link 的 `transitionTypes` prop](/zh-doc-nextjs/docs/app/api-reference/components/link/#transitiontypes)
- [`useRouter`](/zh-doc-nextjs/docs/app/api-reference/functions/use-router/)，其 `push()` 与 `replace()` 同样支持 `transitionTypes`。
- [React `ViewTransition` 组件](https://react.dev/reference/react/ViewTransition)
- [本指南的完整 CSS](https://github.com/nextjs/react-view-transitions-demo/blob/main/src/app/globals.css)：一个文件中包含所有关键帧和视图过渡规则。
