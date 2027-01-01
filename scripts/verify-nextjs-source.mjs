/** Validate the published corpus against its pinned source catalog and optional baseline translation. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import config from '../site.config.mjs';

const source = process.argv[2] ? resolve(process.argv[2]) : null;
const catalog = JSON.parse(await readFile('source/catalog.json', 'utf8'));
const snapshot = JSON.parse(await readFile('source/snapshot.json', 'utf8'));
const pages = catalog.groups.flatMap(group => group.pages);
const slug = page => new URL(page.url).pathname.replace(/^\/+|\/+$/gu, '');
const sha256 = value => createHash('sha256').update(value).digest('hex');

/** Collect the exact fence lines and enclosed content. */
function fences(text) {
  let marker = '';
  let block = [];
  const blocks = [];
  for (const line of text.replaceAll('\r\n', '\n').split('\n')) {
    const m = line.match(/^\s{0,3}(`{3,}|~{3,})/u)?.[1];
    if (!marker && m) {
      marker = m;
      block = [line];
    } else if (marker) {
      block.push(line);
      if (m && marker[0] === m[0] && m.length >= marker.length) {
        blocks.push(block.join('\n'));
        marker = '';
      }
    }
  }
  if (marker) blocks.push(block.join('\n'));
  return blocks;
}

/** Collect explicit official heading IDs and original spelling. */
function anchors(text) {
  const code = new Set(fences(text));
  for (const block of code) text = text.replaceAll(block, '');
  return [...text.matchAll(/^#{2,6}\s+.*\s\{#([^\s{}]+)\}\s*$/gmu)].map(match => match[1]);
}

const navSlugs = [];
const navLinks = [];
function walk(nodes) {
  for (const node of nodes) {
    if (node.slug) navSlugs.push(node.slug);
    if (node.link) navLinks.push(node.link);
    if (node.items) walk(node.items);
  }
}
walk(config.sidebar);
assert.equal(new Set(navSlugs).size, navSlugs.length);
let count = 0;
let dynamic = 0;
let fenceCount = 0;
let anchorCount = 0;
for (const page of pages) {
  const route = slug(page);
  const file = join('src/content/docs', route + '.md');
  if (!page.sourceAvailable) {
    assert.ok(navLinks.includes(page.url), route + ': missing dynamic official link');
    assert.equal(await stat(file).then(() => true, error => { if (error.code === 'ENOENT') return false; throw error; }), false);
    dynamic++;
    continue;
  }
  assert.ok(navSlugs.includes(route), route + ': missing navigation');
  const copied = await readFile(file, 'utf8');
  assert.equal(page.hash, sha256(snapshot.pages[page.path]));
  assert.ok(copied.includes('sourceHash: ' + JSON.stringify(page.hash)), route);
  assert.ok(copied.includes('original: ' + JSON.stringify(page.url)), route);
  if (source) {
    const prior = await readFile(join(source, (page.path || 'index') + '.md'), 'utf8');
    assert.deepEqual(fences(copied), fences(prior), route + ': changed fenced code');
    assert.deepEqual(anchors(copied), anchors(prior), route + ': changed official heading anchors');
  }
  fenceCount += fences(copied).length;
  anchorCount += anchors(copied).length;
  count++;
}
assert.equal(count, 487);
assert.equal(dynamic, 2);
assert.equal(navSlugs.length, count + 1);
console.log({ count, dynamic, fenceCount, anchorCount, navSlugs: navSlugs.length });
