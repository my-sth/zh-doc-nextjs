---
title: "测试适配器"
slug: "docs/pages/api-reference/adapters/testing-adapters"
original: "https://nextjs.org/docs/pages/api-reference/adapters/testing-adapters"
sourceHash: "711c5c30d2bbb1ae1cfee6502468cc0272a4c8093e5a8842fc5dedeffdc30f61"
---

Next.js 提供了一个用于验证适配器的测试框架，可运行部署端到端测试。

GitHub Actions 工作流示例：

```yaml filename=".github/workflows/test-e2e-deploy.yml"
name: test-e2e-deploy

on:
  workflow_dispatch:
    inputs:
      nextjsRef:
        description: 'Next.js repo ref (branch/tag/SHA)'
        default: 'canary'
        type: string
  # schedule:
  #   - cron: '0 2 * * *'

jobs:
  build:
    name: Build Next.js + adapter
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
        with:
          path: adapter

      - uses: actions/checkout@v4
        with:
          repository: vercel/next.js
          ref: ${{ inputs.nextjsRef || 'canary' }}
          path: nextjs
          fetch-depth: 25

      - uses: actions/setup-node@v4
        with: { node-version: '20' }

      - name: Setup pnpm
        run: npm i -g corepack@0.31 && corepack enable

      - name: Install & build Next.js
        working-directory: nextjs
        run: pnpm install && pnpm build && pnpm install

      - name: Install Playwright
        working-directory: nextjs
        run: pnpm playwright install --with-deps chromium

      - name: Build adapter
        working-directory: adapter
        run: pnpm install && pnpm build

      - uses: actions/cache/save@v4
        with:
          path: |
            nextjs
            adapter
            ~/.cache/ms-playwright
          key: build-${{ github.sha }}-${{ github.run_id }}

  test:
    name: Tests (${{ matrix.group }})
    needs: build
    runs-on: ubuntu-latest
    timeout-minutes: 60
    strategy:
      fail-fast: false
      matrix:
        group:
          [
            1/16,
            2/16,
            3/16,
            4/16,
            5/16,
            6/16,
            7/16,
            8/16,
            9/16,
            10/16,
            11/16,
            12/16,
            13/16,
            14/16,
            15/16,
            16/16,
          ]
    steps:
      - uses: actions/cache/restore@v4
        with:
          path: |
            nextjs
            adapter
            ~/.cache/ms-playwright
          key: build-${{ github.sha }}-${{ github.run_id }}

      - uses: actions/setup-node@v4
        with: { node-version: '20' }

      - name: Setup pnpm
        run: npm i -g corepack@0.31 && corepack enable

      - name: Ensure Playwright browser
        working-directory: nextjs
        run: pnpm playwright install chromium

      - name: Make scripts executable
        run: chmod +x adapter/scripts/e2e-deploy.sh
          adapter/scripts/e2e-logs.sh
          adapter/scripts/e2e-cleanup.sh

      - name: Run deploy tests
        working-directory: nextjs
        env:
          NEXT_TEST_MODE: deploy
          NEXT_E2E_TEST_TIMEOUT: 240000
          NEXT_EXTERNAL_TESTS_FILTERS: test/deploy-tests-manifest.json
          ADAPTER_DIR: ${{ github.workspace }}/adapter
          IS_TURBOPACK_TEST: 1
          NEXT_TEST_JOB: 1
          NEXT_TELEMETRY_DISABLED: 1

          # Change these to your adapter's scripts
          # Keep as-is if the scripts are in the adapter repository `scripts` directory
          NEXT_TEST_DEPLOY_SCRIPT_PATH: ${{ github.workspace }}/adapter/scripts/e2e-deploy.sh
          NEXT_TEST_DEPLOY_LOGS_SCRIPT_PATH: ${{ github.workspace }}/adapter/scripts/e2e-logs.sh
          NEXT_TEST_CLEANUP_SCRIPT_PATH: ${{ github.workspace }}/adapter/scripts/e2e-cleanup.sh
        run: node run-tests.js --timings -g ${{ matrix.group }} -c 2 --type e2e

      - name: Save test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: adapter-test-results-${{ strategy.job-index }}
          path: '**/*.results.json'
          retention-days: 1

  upload-results:
    name: Report results to nextjs.org
    needs: test
    if: always()
    runs-on: ubuntu-latest
    permissions:
      contents: read
      # Minting a GitHub OIDC token to authenticate the results upload.
      id-token: write
    steps:
      - uses: actions/checkout@v4
        with:
          repository: vercel/next.js
          ref: ${{ inputs.nextjsRef || 'canary' }}
          path: nextjs

      - uses: actions/setup-node@v4
        with: { node-version: '20' }

      - uses: actions/download-artifact@v4
        with:
          pattern: adapter-test-results-*
          path: adapter-test-results
          merge-multiple: true

      - name: Upload adapter test results
        working-directory: nextjs
        run: node scripts/upload-adapter-test-results.mjs --results-root ../adapter-test-results
```

## 向 nextjs.org 报告结果 {#reporting-results-to-nextjsorg}

上文的 `upload-results` 作业将你的结果发送到适配器测试结果端点，该端点为[各供应商适配器支持情况](https://nextjs.org/docs/app/api-reference/adapters/supported-providers)矩阵提供数据。

上传使用 GitHub Actions OIDC 令牌进行身份验证，因此需要上文所示的 `id-token: write` 权限。不会签发或存储密钥：供应商名称和提交 SHA 均来自令牌中的声明，因此测试结果只能归属到实际生成它们的仓库和工作流。

**如何加入列表：** 矩阵向[生态工作组](https://nextjs.org/ecosystem-working-group)中的适配器开放。有关经验证的适配器和工作组如何运作，请参阅[部署到平台](/zh-doc-nextjs/docs/app/guides/deploying-to-platforms/)。你的仓库和工作流会在该流程中完成注册。下一次运行工作流后，你的结果就会出现在矩阵中。在此之前，上传请求会返回 `403 Forbidden`。

测试框架会查找这些环境变量：

- `NEXT_TEST_DEPLOY_SCRIPT_PATH`：构建并部署隔离测试应用的可执行文件路径
- `NEXT_TEST_DEPLOY_LOGS_SCRIPT_PATH`：返回该部署构建日志和运行时日志的可执行文件路径
- `NEXT_TEST_CLEANUP_SCRIPT_PATH`：可选的可执行文件路径，用于在测试运行后拆除该部署

## 自定义部署脚本契约 {#custom-deploy-script-contract}

部署脚本 `NEXT_TEST_DEPLOY_SCRIPT_PATH` 执行时，`cwd` 被设置为 Next.js 测试框架创建的隔离临时应用目录。

部署脚本必须遵循以下契约：

- 失败时返回非零退出码。
- 将部署 URL 输出到 `stdout`。测试框架将用它验证部署。避免将任何其他内容写入 `stdout`。
- 将诊断输出写入 `stderr` 或工作目录中的文件。

由于部署脚本和日志脚本是两个独立的进程，因此之后想要使用的任何数据（例如构建 ID 或服务器日志）均应持久化到工作目录中的文件。

部署脚本示例：

```bash filename="scripts/e2e-deploy.sh"
#!/usr/bin/env bash
set -euo pipefail

# Install the adapter, build the app, and deploy or start it.
node -e "
const pkg=JSON.parse(require('fs').readFileSync('package.json','utf8'));
pkg.dependencies=pkg.dependencies||{};
pkg.dependencies['adapter']='file:${ADAPTER_DIR}';
require('fs').writeFileSync('package.json',JSON.stringify(pkg,null,2));
" >&2

# Set the adapter path so that the app uses it.
export NEXT_ADAPTER_PATH="${ADAPTER_DIR}/dist/index.js"

# Build the app
pnpm build

# Write any metadata needed later to files in the working directory.
BUILD_ID="$(cat .next/BUILD_ID)"
DEPLOYMENT_ID="my-adapter-local"
# If your adapter enables immutable static assets, set this to "1".
NEXT_SUPPORTS_IMMUTABLE_ASSETS="0"

{
  echo "BUILD_ID: $BUILD_ID"
  echo "DEPLOYMENT_ID: $DEPLOYMENT_ID"
  echo "NEXT_SUPPORTS_IMMUTABLE_ASSETS: $NEXT_SUPPORTS_IMMUTABLE_ASSETS"
} >> .adapter-build.log

# Start or deploy the app. Capture the URL at this point or make the script output the URL to stdout.
provider-cli-to-deploy

# Example URL output:
# echo "http://127.0.0.1:3000"
```

## 自定义日志脚本契约 {#custom-logs-script-contract}

日志脚本 `NEXT_TEST_DEPLOY_LOGS_SCRIPT_PATH` 执行时，`cwd` 被设置为 Next.js 测试框架创建的隔离临时应用目录。

此外，它还会通过环境变量接收 `NEXT_TEST_DIR` 和 `NEXT_TEST_DEPLOY_URL`。

它的输出必须包含以以下内容开头的行：

- `BUILD_ID:`
- `DEPLOYMENT_ID:`
- `NEXT_SUPPORTS_IMMUTABLE_ASSETS:`

这些标记之后，日志脚本可以打印任何有助于调试失败的额外构建日志或服务器日志。

```bash filename="scripts/e2e-logs.sh"
#!/usr/bin/env bash
set -euo pipefail

if [ -f ".adapter-build.log" ]; then
  cat ".adapter-build.log"
fi

if [ -f ".adapter-server.log" ]; then
  echo "=== .adapter-server.log ==="
  cat ".adapter-server.log"
fi
```

一种方式是让部署脚本写入 `.adapter-build.log` 和 `.adapter-server.log`，再由日志脚本输出这些文件的内容，使测试框架能够提取必需的标记。这只是其中一种选择，各平台获取日志的方式有所不同。

## 自定义清理脚本契约 {#custom-cleanup-script-contract}

清理脚本 `NEXT_TEST_CLEANUP_SCRIPT_PATH` 执行时，`cwd` 被设置为 Next.js 测试框架创建的隔离临时应用目录。

此外，它还会通过环境变量接收 `NEXT_TEST_DIR` 和 `NEXT_TEST_DEPLOY_URL`。

清理脚本可以用于清理部署脚本创建的任何资源。它在测试完成之后运行。
