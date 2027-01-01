---
name: mirror-translate
description: Translate complete technical documentation from the English original, preserving provenance and readability.
---

# Translate and maintain documents

- Read the pinned English source and the rendered official page. Independently translate the complete content into Chinese; do not summarize, embellish or reuse another Chinese translation. Preserve API names, code, strings, parameters, tables, list order and technical meaning.
- Avoid duplicate H1 headings: Reader.astro renders the frontmatter title. Preserve the original H2–H6 anchors using explicit IDs such as `## 状态 {#state}`. Preserve fragment casing.
- Preserve code fence contents verbatim, even when special highlighting directives are unsupported. Link to the original to explain unsupported presentation effects.
- Do not load interactive demo dependencies or execute remote scripts. Insert a concise callout at the original location linking to the corresponding official demo anchor. Include only licensed static images and preserve attribution.
- Rewrite links only when the target translation exists, preserving fragments. Link untranslated targets to the English originals and never label incomplete pages as Chinese translations.
- Preserve the exact original URL in frontmatter `original`, the pinned source hash in `sourceHash`, and source revision, authors and licensing information. Use consistent terminology. Maintain source and translation status in a site-local manifest or Markdown metadata rather than building a universal synchronization engine.
