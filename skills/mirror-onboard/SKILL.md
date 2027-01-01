---
name: mirror-onboard
description: Create a lightweight, independent Chinese mirror of English technical documentation with explicit permission.
---

# Onboard a documentation site

1. Identify the official English entry point, scope and permission. Pin the official version, commit or dated snapshot and record asset licenses. Documentation and code may have different licenses. Ask before copying material whose permission is unclear.
2. Inspect the actual official navigation rather than inferring order from the source tree. Enumerate canonical URLs, page titles and original fragment IDs. Determine the GitHub Pages base path and preserve the official route structure. Existing .html routes can use deployment aliases; do not introduce a router.
3. Run `node create-site.mjs <new-directory>` in the mirror toolkit, configure the name, base path, sidebar and source in `site.config.mjs`, and install and build each site independently. Preserve licensed source material. Create only completed translations; label untranslated navigation entries as English originals and link to them.
4. Do not copy the upstream website implementation, React components or MDX runtime. Use ordinary Markdown, standard static images and the shared native Astro reading theme.
5. Follow mirror-translate in small chapter batches and mirror-verify before delivery.
