---
title: "测试"
slug: "docs/app/guides/testing"
original: "https://nextjs.org/docs/app/guides/testing"
sourceHash: "7b375212cf59dd62266de0674613a37c54f1c028d7abaa342d6b3fc92450e2c4"
---

在 React 和 Next.js 中，可以编写几种不同类型的测试，每种都有自己的目的和适用场景。本页概览了测试类型及可用于测试应用的常用工具。

## 测试类型 {#types-of-tests}

- **单元测试（Unit Testing）**：对独立的单元（或代码块）进行隔离测试。在 React 中，一个单元可以是单个函数、Hook 或组件。
- **组件测试（Component Testing）**：单元测试的一种更聚焦的形式，主要测试对象是 React 组件。可以测试组件如何渲染、如何与 props 交互，以及如何响应用户事件。
- **集成测试（Integration Testing）**：测试多个单元如何协同工作，可涉及组件、Hook 和函数的组合。
- **端到端测试（End-to-End / E2E Testing）**：在模拟真实用户场景的环境（如浏览器）中测试用户流程。这意味着在类似生产环境中测试特定任务（例如注册流程）。
- **快照测试（Snapshot Testing）**：捕获组件的渲染输出，并将其保存到快照文件中。测试运行时，将组件当前的渲染输出与已保存的快照比较。快照中的变化用于发现意料之外的行为变更。

## 异步 Server Components {#async-server-components}

由于 `async` Server Components 是 React 生态中的新特性，一些工具目前还未完全支持它们。在此期间，对于 `async` 组件，我们更推荐**端到端测试**，而不是**单元测试**。

## 指南 {#guides}

参阅以下指南，了解如何在 Next.js 中配置这些常用测试工具：

- [Cypress](/zh-doc-nextjs/docs/app/guides/testing/cypress/)：了解如何在 Next.js 中配置 Cypress 进行端到端（E2E）测试与组件测试。
- [Jest](/zh-doc-nextjs/docs/app/guides/testing/jest/)：了解如何在 Next.js 中配置 Jest 进行单元测试与快照测试。
- [Playwright](/zh-doc-nextjs/docs/app/guides/testing/playwright/)：了解如何在 Next.js 中配置 Playwright 进行端到端（E2E）测试。
- [Vitest](/zh-doc-nextjs/docs/app/guides/testing/vitest/)：了解如何在 Next.js 中配置 Vitest 进行单元测试。
