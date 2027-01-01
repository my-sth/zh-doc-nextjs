---
title: "reactMaxHeadersLength"
slug: "docs/app/api-reference/config/next-config-js/reactMaxHeadersLength"
original: "https://nextjs.org/docs/app/api-reference/config/next-config-js/reactMaxHeadersLength"
sourceHash: "c95af197ac2a57edef8706e92a55dcd7f4f91a3d01b24136a969531112de620e"
---

预渲染期间，React 可以生成要添加到响应中的响应头。它们能让浏览器预加载字体、脚本和样式表等资源，从而提升性能。默认值为 `6000`，但可以在 `next.config.js` 中设置 `reactMaxHeadersLength` 选项来覆盖该值：

```js filename="next.config.js"
module.exports = {
  reactMaxHeadersLength: 1000,
}
```

> **提示：** 此选项仅在 App Router 中可用。

根据浏览器与服务器之间代理的类型，响应头可能被截断。例如，如果使用不支持长响应头的反向代理，应设置较小的值，以确保响应头不会被截断。
