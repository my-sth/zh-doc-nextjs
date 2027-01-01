/** Retain original document heading fragments instead of deriving them from Chinese titles. */
export function officialHeadingIds() {
  return (tree) => {
    function walk(node) {
      if (node.type === 'heading') {
        const tail = node.children.at(-1)
        const match = tail?.type === 'text' && tail.value.match(/\s*\{#([^\s{}]+)\}\s*$/u)

        if (match) {
          node.data ??= {}
          node.data.hProperties ??= {}
          node.data.hProperties.id = match[1]
          tail.value = tail.value.slice(0, match.index)

          if (!tail.value) node.children.pop()
        }
      }

      node.children?.forEach(walk)
    }

    walk(tree)
  }
}
