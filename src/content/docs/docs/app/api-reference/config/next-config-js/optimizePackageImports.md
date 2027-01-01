---
title: "optimizePackageImports"
slug: "docs/app/api-reference/config/next-config-js/optimizePackageImports"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports"
sourceHash: "17de538eacb61290d849827a4df0bb675aa98968b4a67a50535eab37309935a8"
---

> **实验性功能：** 该功能目前处于实验阶段，可能发生变化，不建议在生产环境中使用。可以尝试使用并在 [GitHub](https://github.com/vercel/next.js/issues) 上分享反馈。

某些包可能导出数百甚至数千个模块，从而在开发和生产环境中造成性能问题。

将包添加到 `experimental.optimizePackageImports` 后，只会加载你实际使用的模块，同时仍然可以方便地编写包含多个具名导出的 import 语句。

```js filename="next.config.js"
module.exports = {
  experimental: {
    optimizePackageImports: ['package-name'],
  },
}
```

以下库默认已进行优化：

- `lucide-react`
- `date-fns`
- `lodash-es`
- `ramda`
- `antd`
- `react-bootstrap`
- `ahooks`
- `@ant-design/icons`
- `@headlessui/react`
- `@headlessui-float/react`
- `@heroicons/react/20/solid`
- `@heroicons/react/24/solid`
- `@heroicons/react/24/outline`
- `@visx/visx`
- `@tremor/react`
- `rxjs`
- `@mui/material`
- `@mui/icons-material`
- `recharts`
- `react-use`
- `@material-ui/core`
- `@material-ui/icons`
- `@tabler/icons-react`
- `mui-core`
- `react-icons/*`
- `effect`
- `@effect/*`
