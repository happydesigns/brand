// Feed ordinary JSON code nodes to Content's own MDC/Shiki pipeline.
// The explicit component list is part of the Markdown cache key.
export default function guideOverrides({ entries }) {
  function visit(node) {
    if (node.name === 'guide-overrides') {
      node.children = entries.map(([name, value]) => ({
        type: 'containerComponent',
        name: 'guide-override',
        attributes: { name },
        children: [{ type: 'code', lang: 'json', value: JSON.stringify(value, null, 2) }]
      }))
      return
    }
    node.children?.forEach(visit)
  }
  return visit
}
