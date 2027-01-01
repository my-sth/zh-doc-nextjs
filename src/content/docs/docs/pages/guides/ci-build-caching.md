---
title: "如何配置持续集成（CI）构建缓存"
slug: "docs/pages/guides/ci-build-caching"
original: "https://nextjs.org/docs/pages/guides/ci-build-caching"
sourceHash: "0d29c21ca172f0b286534e5b75dd0ff5ad6d44954a0913c1dad4a4267dd8d31b"
---

为了提升构建性能，Next.js 将缓存保存到 `.next/cache`，在多次构建之间共享。

要在持续集成（CI）环境中利用该缓存，需要配置 CI 工作流，以便在多次构建之间正确持久化缓存。

> 如果 CI 未配置为在多次构建之间持久化 `.next/cache`，可能会出现[未检测到缓存](https://nextjs.org/docs/messages/no-cache)错误。

以下是一些常见 CI 供应商的缓存配置示例：

## Vercel {#vercel}

Next.js 缓存会自动为你配置，无需进行任何操作。如果在 Vercel 上使用 Turborepo，[可在此了解更多](https://vercel.com/docs/monorepos/turborepo)。

## CircleCI {#circleci}

编辑 `.circleci/config.yml` 中的 `save_cache` 步骤，使其包含 `.next/cache`：

```yaml
steps:
  - save_cache:
      key: dependency-cache-{{ checksum "yarn.lock" }}
      paths:
        - ./node_modules
        - ./.next/cache
```

如果没有 `save_cache` 键，请参照 CircleCI 的[构建缓存设置文档](https://circleci.com/docs/2.0/caching/)。

## Travis CI {#travis-ci}

在 `.travis.yml` 中添加或合并以下内容：

```yaml
cache:
  directories:
    - $HOME/.cache/yarn
    - node_modules
    - .next/cache
```

## GitLab CI {#gitlab-ci}

在 `.gitlab-ci.yml` 中添加或合并以下内容：

```yaml
cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - node_modules/
    - .next/cache/
```

## Netlify CI {#netlify-ci}

通过 [Netlify Plugins](https://www.netlify.com/products/build/plugins/) 使用 [`@netlify/plugin-nextjs`](https://www.npmjs.com/package/@netlify/plugin-nextjs)。

## AWS CodeBuild {#aws-codebuild}

在 `buildspec.yml` 中添加（或合并）以下内容：

```yaml
cache:
  paths:
    - 'node_modules/**/*' # Cache `node_modules` for faster `yarn` or `npm i`
    - '.next/cache/**/*' # Cache Next.js for faster application rebuilds
```

## GitHub Actions {#github-actions}

使用 GitHub 的 [actions/cache](https://github.com/actions/cache)，在工作流文件中添加以下步骤：

```yaml
uses: actions/cache@v4
with:
  # See here for caching with `yarn`, `bun` or other package managers https://github.com/actions/cache/blob/main/examples.md or you can leverage caching with actions/setup-node https://github.com/actions/setup-node
  path: |
    ~/.npm
    ${{ github.workspace }}/.next/cache
  # Generate a new cache whenever packages or source files change.
  key: ${{ runner.os }}-nextjs-${{ hashFiles('**/package-lock.json') }}-${{ hashFiles('**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx') }}
  # If source files changed but packages didn't, rebuild from a prior cache.
  restore-keys: |
    ${{ runner.os }}-nextjs-${{ hashFiles('**/package-lock.json') }}-
```

## Bitbucket Pipelines {#bitbucket-pipelines}

在 `bitbucket-pipelines.yml` 的顶层（与 `pipelines` 同级）添加或合并以下内容：

```yaml
definitions:
  caches:
    nextcache: .next/cache
```

然后在流水线 `step` 的 `caches` 部分引用它：

```yaml
- step:
    name: your_step_name
    caches:
      - node
      - nextcache
```

## Heroku {#heroku}

使用 Heroku 的[自定义缓存](https://devcenter.heroku.com/articles/nodejs-support#custom-caching)，在顶层 package.json 中添加 `cacheDirectories` 数组：

```json filename="package.json"
{
  "cacheDirectories": [".next/cache"]
}
```

## Azure Pipelines {#azure-pipelines}

使用 Azure Pipelines 的 [Cache 任务](https://docs.microsoft.com/en-us/azure/devops/pipelines/tasks/utility/cache)，在流水线 YAML 文件中、执行 `next build` 的任务之前添加以下任务：

```yaml
- task: Cache@2
  displayName: 'Cache .next/cache'
  inputs:
    key: next | $(Agent.OS) | yarn.lock
    path: '$(System.DefaultWorkingDirectory)/.next/cache'
```

## Jenkins（Pipeline） {#jenkins-pipeline}

使用 Jenkins 的 [Job Cacher](https://www.jenkins.io/doc/pipeline/steps/jobcacher/) 插件，在 `Jenkinsfile` 中通常运行 `next build` 或 `npm install` 的位置添加以下构建步骤：

```yaml
stage("Restore npm packages") {
    steps {
        // Writes lock-file to cache based on the GIT_COMMIT hash
        writeFile file: "next-lock.cache", text: "$GIT_COMMIT"

        cache(caches: [
            arbitraryFileCache(
                path: "node_modules",
                includes: "**/*",
                cacheValidityDecidingFile: "package-lock.json"
            )
        ]) {
            sh "npm install"
        }
    }
}
stage("Build") {
    steps {
        // Writes lock-file to cache based on the GIT_COMMIT hash
        writeFile file: "next-lock.cache", text: "$GIT_COMMIT"

        cache(caches: [
            arbitraryFileCache(
                path: ".next/cache",
                includes: "**/*",
                cacheValidityDecidingFile: "next-lock.cache"
            )
        ]) {
            // aka `next build`
            sh "npm run build"
        }
    }
}
```
