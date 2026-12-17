import symbol from '../../../app/assets/logos/happydesigns-symbol.svg?raw'

// Browser tabs load a separate SVG document, so resolve the same three paint
// roles as the in-page symbol after the selected theme reaches the CSSOM.
export default defineNuxtPlugin(() => {
  const head = injectHead()
  const icon = ref('')
  useHead(() => ({
    link: icon.value ? [{ key: 'guide-icon', rel: 'icon', type: 'image/svg+xml', href: icon.value }] : []
  }))
  head.hooks?.hook('dom:rendered', () => {
    const root = document.documentElement
    if (!root.dataset.homePreview && !root.hasAttribute('data-id-studio-theme')) {
      icon.value = ''
      return
    }
    const style = getComputedStyle(root)
    const svg = symbol.replace(/var\(--hd-mark-(ink|tint|accent)\)/g, (_, role) => {
      const color = style.getPropertyValue('--guide-' + role).trim()
      return CSS.supports('color', color) && /^[#\w.,% /()+-]+$/.test(color) ? color : ''
    })
    icon.value = svg.includes('fill=""') ? '' : 'data:image/svg+xml,' + encodeURIComponent(svg)
  })
})
