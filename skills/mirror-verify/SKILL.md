---
name: mirror-verify
description: Validate content, actual static builds and browser reading experience before publishing Chinese documentation.
---

# Verify the mirror

1. Compare the original and translation paragraph by paragraph. Check tables, callouts, code, lists, demo links and original fragment IDs. Reject injected scripts, unauthorized assets and copied upstream runtime code.
2. Build at the actual base path. Verify local links, fragments, the page index and original-source links. Use a real browser to check deep links, previous/next navigation, sidebar expansion and active states.
3. Test desktop (1440px) and mobile (375px) navigation, outline, themes, long code blocks and tables, search and copy controls. Check for page-wide horizontal overflow and browser errors.
4. Report actual completed page counts, static output size, browser JavaScript size and build duration; disclose unverified areas. Confirm authorization and deployment target. Publish the static dist directory to GitHub Pages without a Node.js server.
5. Run `pnpm check`. For theme interaction changes, use a real browser to verify keyboard navigation, focus, IME, mobile layout, and overlay state consistency; run an axe accessibility scan. Automated checks do not establish complete WCAG conformance. Default to MPA navigation without automatically enabling ClientRouter.
