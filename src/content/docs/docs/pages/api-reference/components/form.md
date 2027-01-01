---
title: "Form"
slug: "docs/pages/api-reference/components/form"
original: "https://nextjs.org/docs/pages/api-reference/components/form"
sourceHash: "c74a1e1dd61fa872f9c4b4816fc4ba88c789b0dc17851a7fc2dedd0afec1d937"
---

`<Form>` 组件扩展了 HTML 的 `<form>` 元素，提供提交时的**客户端导航**和**渐进增强**。

对于需要更新 URL 查询参数的表单，它非常实用，因为它减少了实现上述功能所需的样板代码。

基本用法：

```tsx filename="/ui/search.tsx" switcher
import Form from 'next/form'

export default function Page() {
  return (
    <Form action="/search">
      {/* On submission, the input value will be appended to
          the URL, e.g. /search?query=abc */}
      <input name="query" />
      <button type="submit">Submit</button>
    </Form>
  )
}
```

```jsx filename="/ui/search.js" switcher
import Form from 'next/form'

export default function Search() {
  return (
    <Form action="/search">
      {/* On submission, the input value will be appended to
          the URL, e.g. /search?query=abc */}
      <input name="query" />
      <button type="submit">Submit</button>
    </Form>
  )
}
```

## API 参考 {#reference}

`<Form>` 组件的行为取决于 `action` prop 传入的是 `string` 还是 `function`。

- 当 `action` 为**字符串**时，`<Form>` 的行为与使用 **`GET`** 方法的原生 HTML 表单一致。表单数据编码为 URL 查询参数，提交表单时导航到指定 URL。此外，Next.js 还会：
  - 提交表单时执行[客户端导航](/zh-doc-nextjs/docs/app/getting-started/linking-and-navigating/#client-side-transitions)，而非重新加载整个页面，因此共享 UI 和客户端状态得以保留。

### `action`（字符串）Props {#action-string-props}

当 `action` 为字符串时，`<Form>` 组件支持以下 props：

| Prop | 示例 | 类型 | 必填 |
| --- | --- | --- | --- |
| `action` | `action="/search"` | `string`（URL 或相对路径） | 是 |
| `replace` | `replace={false}` | `boolean` | - |
| `scroll` | `scroll={true}` | `boolean` | - |

- **`action`**：提交表单时要导航到的 URL 或路径。
  - 空字符串 `""` 表示在更新查询参数后导航到同一路由。
- **`replace`**：替换当前历史记录状态，而不是向[浏览器历史记录](https://developer.mozilla.org/en-US/docs/Web/API/History_API)栈推入新状态。默认值为 `false`。
- **`scroll`**：控制导航时的滚动行为。默认为 `true`，即滚动到新路由顶部，并在前进、后退导航时保持滚动位置。

### 注意事项 {#caveats}

- **`onSubmit`**：可用于处理表单提交逻辑。但是，调用 `event.preventDefault()` 会覆盖 `<Form>` 的行为，例如导航到指定 URL。
- **[`method`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#method)、[`encType`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#enctype)、[`target`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form#target)**：不受支持，因为它们会覆盖 `<Form>` 的行为。
  - 类似地，可以使用 `formMethod`、`formEncType` 和 `formTarget` 分别覆盖 `method`、`encType` 和 `target` prop，但使用这些属性会回退到浏览器原生行为。
  - 如果需要使用这些 props，请改用 HTML 的 `<form>` 元素。
- **`<input type="file">`**：当 `action` 为字符串时，使用这类输入框会与浏览器行为一致，即提交文件名，而非文件对象。
