/** Verify original IDs without changing Markdown code or inline formatting. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { officialHeadingIds } from './heading-ids.mjs'

test('retains official IDs and inline code', () => {
  const tree = { type: 'root', children: [
    { type: 'heading', depth: 2, children: [
      { type: 'inlineCode', value: 'useContext' },
      { type: 'text', value: ' {#usecontext}' },
    ] },
    { type: 'code', value: '## fake {#leave-unchanged}' },
  ] }

  officialHeadingIds()(tree)
  assert.equal(tree.children[0].data.hProperties.id, 'usecontext')
  assert.deepEqual(tree.children[0].children, [{ type: 'inlineCode', value: 'useContext' }])
  assert.equal(tree.children[1].value, '## fake {#leave-unchanged}')
})
