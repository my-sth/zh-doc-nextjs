/** Audit Next.js-specific rendering adaptations without introducing browser-side scripts. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const catalog = JSON.parse(await readFile('source/catalog.json', 'utf8'));
const pages = catalog.groups.flatMap(group => group.pages).filter(page => page.sourceAvailable);
let totalCallouts = 0;
for (const page of pages) {
  const slug = new URL(page.url).pathname.replace(/^\//u, '');
  const markdown = await readFile(join('src/content/docs', slug + '.md'), 'utf8');
  const html = await readFile(join('dist', slug, 'index.html'), 'utf8');
  const article = html.match(/<article\b[\s\S]*?<\/article>/u)?.[0];
  assert.ok(article, slug + ': missing article');
  const expectedCallouts = [...markdown.matchAll(/^\s*:{3,}(?:info|warning|tip|danger|details)(?:\[.*?\])?\s*$/gmu)].length;
  const renderedCallouts = (article.match(/<aside class="callout"/gu) || []).length;
  assert.equal(renderedCallouts, expectedCallouts, slug + ': missing a static callout');
  const prose = article.replace(/<pre\b[\s\S]*?<\/pre>/gu, '').replace(/<code\b[\s\S]*?<\/code>/gu, '');
  assert.ok(!/:::(?:\s*(?:info|warning|details|tip|danger))?/u.test(prose), slug + ': raw callout delimiter');
  totalCallouts += renderedCallouts;
}
const useRouter = await readFile('dist/docs/pages/api-reference/functions/use-router/index.html', 'utf8');
assert.ok(useRouter.includes('id="top"') && useRouter.includes('href="#top"'));
const root = await readFile('dist/index.html', 'utf8');
for (const page of catalog.groups.flatMap(group => group.pages).filter(page => !page.sourceAvailable)) {
  assert.ok(root.includes('href="' + page.url + '"'), page.path + ': missing dynamic original link');
}
console.log({ totalCallouts, dynamicLinks: catalog.dynamicPages.length });
