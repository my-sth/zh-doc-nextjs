---
title: "Edge Runtime"
slug: "docs/pages/api-reference/edge"
original: "https://nextjs.org/docs/pages/api-reference/edge"
sourceHash: "53d798836c4d65980454efcf76e505ed868c778b9100ebdc8626869309532294"
---

Next.js 提供两种可在应用中使用的服务端运行时：

- **Node.js Runtime**（默认），可访问所有 Node.js API，用于渲染应用。
- **Edge Runtime**，包含更有限的 [API 集合](#reference)，用于 [Proxy](/zh-doc-nextjs/docs/app/api-reference/file-conventions/proxy/)。

## 注意事项 {#caveats}

- Edge Runtime 不支持所有 Node.js API。某些包可能无法按预期工作。
- Edge Runtime 不支持增量静态再生成（ISR）。
- 两种运行时均可支持[流式渲染](/zh-doc-nextjs/docs/app/api-reference/file-conventions/loading/)，具体取决于部署适配器。

## 参考 {#reference}

Edge Runtime 支持以下 API：

### 网络 API {#network-apis}

| API | 说明 |
| --- | --- |
| [`Blob`](https://developer.mozilla.org/docs/Web/API/Blob) | 表示一个 Blob 对象 |
| [`fetch`](https://developer.mozilla.org/docs/Web/API/Fetch_API) | 获取资源 |
| [`FetchEvent`](https://developer.mozilla.org/docs/Web/API/FetchEvent) | 表示 fetch 事件 |
| [`File`](https://developer.mozilla.org/docs/Web/API/File) | 表示一个文件 |
| [`FormData`](https://developer.mozilla.org/docs/Web/API/FormData) | 表示表单数据 |
| [`Headers`](https://developer.mozilla.org/docs/Web/API/Headers) | 表示 HTTP 请求头或响应头 |
| [`Request`](https://developer.mozilla.org/docs/Web/API/Request) | 表示 HTTP 请求 |
| [`Response`](https://developer.mozilla.org/docs/Web/API/Response) | 表示 HTTP 响应 |
| [`URLSearchParams`](https://developer.mozilla.org/docs/Web/API/URLSearchParams) | 表示 URL 查询参数 |
| [`WebSocket`](https://developer.mozilla.org/docs/Web/API/WebSocket) | 表示 WebSocket 连接 |

### 编码 API {#encoding-apis}

| API | 说明 |
| --- | --- |
| [`atob`](https://developer.mozilla.org/en-US/docs/Web/API/atob) | 解码 Base64 编码的字符串 |
| [`btoa`](https://developer.mozilla.org/en-US/docs/Web/API/btoa) | 将字符串编码为 Base64 |
| [`TextDecoder`](https://developer.mozilla.org/docs/Web/API/TextDecoder) | 将 Uint8Array 解码为字符串 |
| [`TextDecoderStream`](https://developer.mozilla.org/docs/Web/API/TextDecoderStream) | 可链式使用的流解码器 |
| [`TextEncoder`](https://developer.mozilla.org/docs/Web/API/TextEncoder) | 将字符串编码为 Uint8Array |
| [`TextEncoderStream`](https://developer.mozilla.org/docs/Web/API/TextEncoderStream) | 可链式使用的流编码器 |

### 流 API {#stream-apis}

| API | 说明 |
| --- | --- |
| [`ReadableStream`](https://developer.mozilla.org/docs/Web/API/ReadableStream) | 表示可读流 |
| [`ReadableStreamBYOBReader`](https://developer.mozilla.org/docs/Web/API/ReadableStreamBYOBReader) | 表示 ReadableStream 的读取器 |
| [`ReadableStreamDefaultReader`](https://developer.mozilla.org/docs/Web/API/ReadableStreamDefaultReader) | 表示 ReadableStream 的读取器 |
| [`TransformStream`](https://developer.mozilla.org/docs/Web/API/TransformStream) | 表示转换流 |
| [`WritableStream`](https://developer.mozilla.org/docs/Web/API/WritableStream) | 表示可写流 |
| [`WritableStreamDefaultWriter`](https://developer.mozilla.org/docs/Web/API/WritableStreamDefaultWriter) | 表示 WritableStream 的写入器 |

### 加密 API {#crypto-apis}

| API | 说明 |
| --- | --- |
| [`crypto`](https://developer.mozilla.org/docs/Web/API/Window/crypto) | 提供对平台加密功能的访问 |
| [`CryptoKey`](https://developer.mozilla.org/docs/Web/API/CryptoKey) | 表示加密密钥 |
| [`SubtleCrypto`](https://developer.mozilla.org/docs/Web/API/SubtleCrypto) | 提供对哈希、签名、加密或解密等常见密码学原语的访问 |

### Web 标准 API {#web-standard-apis}

| API | 说明 |
| --- | --- |
| [`AbortController`](https://developer.mozilla.org/docs/Web/API/AbortController) | 允许在需要时中止一个或多个 DOM 请求 |
| [`Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array) | 表示一个值数组 |
| [`ArrayBuffer`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/ArrayBuffer) | 表示通用的、固定长度的原始二进制数据缓冲区 |
| [`Atomics`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Atomics) | 以静态方法提供原子操作 |
| [`BigInt`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/BigInt) | 表示任意精度的整数 |
| [`BigInt64Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/BigInt64Array) | 表示由 64 位有符号整数构成的类型化数组 |
| [`BigUint64Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/BigUint64Array) | 表示由 64 位无符号整数构成的类型化数组 |
| [`Boolean`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Boolean) | 表示逻辑实体，具有两个可能值：`true` 和 `false` |
| [`clearInterval`](https://developer.mozilla.org/docs/Web/API/WindowOrWorkerGlobalScope/clearInterval) | 取消先前通过调用 `setInterval()` 设置的定时重复操作 |
| [`clearTimeout`](https://developer.mozilla.org/docs/Web/API/WindowOrWorkerGlobalScope/clearTimeout) | 取消先前通过调用 `setTimeout()` 设置的定时重复操作 |
| [`console`](https://developer.mozilla.org/docs/Web/API/Console) | 提供对浏览器调试控制台的访问 |
| [`DataView`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/DataView) | 表示 `ArrayBuffer` 的通用视图 |
| [`Date`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Date) | 以独立于平台的格式表示某个时间点 |
| [`decodeURI`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/decodeURI) | 解码之前通过 `encodeURI` 或类似例程创建的统一资源标识符（URI） |
| [`decodeURIComponent`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent) | 解码之前通过 `encodeURIComponent` 或类似例程创建的 URI 组成部分 |
| [`DOMException`](https://developer.mozilla.org/docs/Web/API/DOMException) | 表示 DOM 中发生的错误 |
| [`encodeURI`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/encodeURI) | 编码统一资源标识符（URI），将特定字符的每次出现替换为一个、两个、三个或四个表示该字符 UTF-8 编码的转义序列 |
| [`encodeURIComponent`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent) | 编码 URI 组成部分，将特定字符的每次出现替换为一个、两个、三个或四个表示该字符 UTF-8 编码的转义序列 |
| [`Error`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Error) | 表示尝试执行语句或访问属性时发生的错误 |
| [`EvalError`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/EvalError) | 表示与全局函数 `eval()` 有关的错误 |
| [`Float32Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Float32Array) | 表示由 32 位浮点数组成的类型化数组 |
| [`Float64Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Float64Array) | 表示由 64 位浮点数组成的类型化数组 |
| [`Function`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Function) | 表示函数 |
| [`Infinity`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Infinity) | 表示数学上的无穷大值 |
| [`Int8Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Int8Array) | 表示由 8 位有符号整数组成的类型化数组 |
| [`Int16Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Int16Array) | 表示由 16 位有符号整数组成的类型化数组 |
| [`Int32Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Int32Array) | 表示由 32 位有符号整数组成的类型化数组 |
| [`Intl`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl) | 提供对国际化和本地化功能的访问 |
| [`isFinite`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/isFinite) | 判断值是否为有限数值 |
| [`isNaN`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/isNaN) | 判断值是否为 `NaN` |
| [`JSON`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/JSON) | 提供在 JavaScript 值和 JSON 格式之间转换的功能 |
| [`Map`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Map) | 表示值的集合，其中每个值最多出现一次 |
| [`Math`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Math) | 提供对数学函数和常量的访问 |
| [`Number`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Number) | 表示数值 |
| [`Object`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Object) | 表示所有 JavaScript 对象的基础对象 |
| [`parseFloat`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/parseFloat) | 解析字符串参数并返回浮点数 |
| [`parseInt`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/parseInt) | 解析字符串参数并返回指定进制的整数 |
| [`Promise`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Promise) | 表示异步操作的最终完成（或失败）及其结果值 |
| [`Proxy`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Proxy) | 表示用于定义基本操作（例如属性查找、赋值、枚举、函数调用等）自定义行为的对象 |
| [`queueMicrotask`](https://developer.mozilla.org/docs/Web/API/queueMicrotask) | 将微任务加入待执行队列 |
| [`RangeError`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/RangeError) | 表示值不在允许的集合或范围内时发生的错误 |
| [`ReferenceError`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/ReferenceError) | 表示引用不存在的变量时发生的错误 |
| [`Reflect`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Reflect) | 提供用于可拦截 JavaScript 操作的方法 |
| [`RegExp`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/RegExp) | 表示正则表达式，允许匹配字符组合 |
| [`Set`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Set) | 表示值的集合，其中每个值最多出现一次 |
| [`setInterval`](https://developer.mozilla.org/docs/Web/API/setInterval) | 以固定时间间隔重复调用函数 |
| [`setTimeout`](https://developer.mozilla.org/docs/Web/API/setTimeout) | 在指定毫秒数后调用函数或求值表达式 |
| [`SharedArrayBuffer`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer) | 表示通用的、固定长度的原始二进制数据缓冲区 |
| [`String`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/String) | 表示字符序列 |
| [`structuredClone`](https://developer.mozilla.org/docs/Web/API/Web_Workers_API/Structured_clone_algorithm) | 创建值的深拷贝 |
| [`Symbol`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Symbol) | 表示用作对象属性键的唯一且不可变的数据类型 |
| [`SyntaxError`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/SyntaxError) | 表示尝试解释语法无效的代码时发生的错误 |
| [`TypeError`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/TypeError) | 表示值不属于预期类型时发生的错误 |
| [`Uint8Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array) | 表示由 8 位无符号整数组成的类型化数组 |
| [`Uint8ClampedArray`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8ClampedArray) | 表示由限定在 0–255 范围内的 8 位无符号整数组成的类型化数组 |
| [`Uint32Array`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint32Array) | 表示由 32 位无符号整数组成的类型化数组 |
| [`URIError`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/URIError) | 表示全局 URI 处理函数使用方式不正确时发生的错误 |
| [`URL`](https://developer.mozilla.org/docs/Web/API/URL) | 表示提供创建对象 URL 所用静态方法的对象 |
| [`URLPattern`](https://developer.mozilla.org/docs/Web/API/URLPattern) | 表示 URL 模式 |
| [`URLSearchParams`](https://developer.mozilla.org/docs/Web/API/URLSearchParams) | 表示键值对集合 |
| [`WeakMap`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/WeakMap) | 表示键被弱引用的键值对集合 |
| [`WeakSet`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/WeakSet) | 表示对象集合，其中每个对象最多出现一次 |
| [`WebAssembly`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly) | 提供对 WebAssembly 的访问 |

### Next.js 特有的 Polyfill {#nextjs-specific-polyfills}

- [`AsyncLocalStorage`](https://nodejs.org/api/async_context.html#class-asynclocalstorage)

### 环境变量 {#environment-variables}

在 `next dev` 和 `next build` 中均可使用 `process.env` 访问[环境变量](/zh-doc-nextjs/docs/app/guides/environment-variables/)。

### 不支持的 API {#unsupported-apis}

Edge Runtime 有一些限制，包括：

- **不支持**原生 Node.js API。例如，无法读取或写入文件系统。
- **可以**使用 `node_modules`，只要它们实现 ES Modules 且不使用原生 Node.js API。
- **不允许**直接调用 `require`。请改用 ES Modules。

以下 JavaScript 语言特性被禁用，**无法使用：**

| API | 说明 |
| --- | --- |
| [`eval`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/eval) | 对以字符串表示的 JavaScript 代码进行求值 |
| [`new Function(evalString)`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Function) | 使用作为参数提供的代码创建新函数 |
| [`WebAssembly.compile`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/compile) | 从缓冲区源编译 WebAssembly 模块 |
| [`WebAssembly.instantiate`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/WebAssembly/instantiate) | 从缓冲区源编译并实例化 WebAssembly 模块 |

极少数情况下，代码可能包含（或导入）一些**运行时不可达**的动态代码求值语句，且无法通过 tree shaking 移除。

你可以通过 Proxy 配置放宽检查，允许特定文件：

```ts filename="proxy.ts"
export const config = {
  unstable_allowDynamic: [
    // allows a single file
    '/lib/utilities.js',
    // use a glob to allow anything in the function-bind 3rd party module
    '**/node_modules/function-bind/**',
  ],
}
```

`unstable_allowDynamic` 是一个 [glob](https://github.com/micromatch/micromatch#matching-features) 或 glob 数组，用于忽略特定文件的动态代码求值检查。glob 相对于应用的根目录解析。

请注意，如果这些语句在 Edge 上执行，**它们会抛出异常并导致运行时错误**。
