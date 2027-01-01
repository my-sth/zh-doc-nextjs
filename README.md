# Next.js Chinese Documentation

[简体中文](README.zh-CN.md)

An independent, unofficial Simplified Chinese translation of the pinned Next.js 16.5.3 documentation.

- Read the [Chinese documentation](https://my-sth.github.io/zh-doc-nextjs/) or the [official English documentation](https://nextjs.org/docs).
- Includes 487 translated pages, preserving the official routes, App Router and Pages Router navigation, source code examples and heading anchors. Two dynamically generated supported-provider pages link to the English original.
- Built as a static reader with Astro, Shiki and Pagefind. Interactive upstream examples link to their originals.

## Local development

Requires Node.js 24.24+ and pnpm 11.24.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
```

The source catalog records official URLs and SHA-256 hashes. The pinned English text and original MDX are retained in `source/snapshot.json`. Run `pnpm verify:source` to validate the translated corpus against the source catalog.

GitHub Actions builds and publishes the static output to GitHub Pages.

## Attribution and license

The English documentation is from [vercel/next.js](https://github.com/vercel/next.js/tree/975316f40fa35190800c810527eeeeba42f09310/docs), copyright Vercel, Inc. and contributors, under the [MIT License](public/LICENSE.txt). See [NOTICE](public/NOTICE.txt) for attribution and translation information, and [icon licenses](public/licenses/) for third-party icons.
