---
title: "userAgent"
slug: "docs/pages/api-reference/functions/userAgent"
original: "https://nextjs.org/docs/pages/api-reference/functions/userAgent"
sourceHash: "5b4ab168ed52083b57800119c1181b8fdd36e73bca749d9aa7106bc16799ed84"
---

`userAgent` 辅助函数扩展了 [Web Request API](https://developer.mozilla.org/docs/Web/API/Request)，提供额外的属性和方法来操作请求中的 user agent 对象。

```ts filename="proxy.ts" switcher
import { NextRequest, NextResponse, userAgent } from 'next/server'

export function proxy(request: NextRequest) {
  const url = request.nextUrl
  const { device } = userAgent(request)

  // device.type can be: 'mobile', 'tablet', 'console', 'smarttv',
  // 'wearable', 'embedded', or undefined (for desktop browsers)
  const viewport = device.type || 'desktop'

  url.searchParams.set('viewport', viewport)
  return NextResponse.rewrite(url)
}
```

```js filename="proxy.js" switcher
import { NextResponse, userAgent } from 'next/server'

export function proxy(request) {
  const url = request.nextUrl
  const { device } = userAgent(request)

  // device.type can be: 'mobile', 'tablet', 'console', 'smarttv',
  // 'wearable', 'embedded', or undefined (for desktop browsers)
  const viewport = device.type || 'desktop'

  url.searchParams.set('viewport', viewport)
  return NextResponse.rewrite(url)
}
```

## `isBot` {#isbot}

布尔值，指示请求是否来自已知的机器人。

## `browser` {#browser}

一个对象，包含请求所使用的浏览器的信息。

- `name`：表示浏览器名称的字符串；无法识别时为 `undefined`。
- `version`：表示浏览器版本的字符串，或 `undefined`。

## `device` {#device}

一个对象，包含请求所使用的设备的信息。

- `model`：表示设备型号的字符串，或 `undefined`。
- `type`：表示设备类型的字符串，例如 `console`、`mobile`、`tablet`、`smarttv`、`wearable`、`embedded`，或 `undefined`。
- `vendor`：表示设备供应商的字符串，或 `undefined`。

## `engine` {#engine}

一个对象，包含浏览器引擎的信息。

- `name`：表示引擎名称的字符串。可能的值包括：`Amaya`、`Blink`、`EdgeHTML`、`Flow`、`Gecko`、`Goanna`、`iCab`、`KHTML`、`Links`、`Lynx`、`NetFront`、`NetSurf`、`Presto`、`Tasman`、`Trident`、`w3m`、`WebKit` 或 `undefined`。
- `version`：表示引擎版本的字符串，或 `undefined`。

## `os` {#os}

一个对象，包含操作系统的信息。

- `name`：表示操作系统名称的字符串，或 `undefined`。
- `version`：表示操作系统版本的字符串，或 `undefined`。

## `cpu` {#cpu}

一个对象，包含 CPU 架构的信息。

- `architecture`：表示 CPU 架构的字符串。可能的值包括：`68k`、`amd64`、`arm`、`arm64`、`armhf`、`avr`、`ia32`、`ia64`、`irix`、`irix64`、`mips`、`mips64`、`pa-risc`、`ppc`、`sparc`、`sparc64` 或 `undefined`。
