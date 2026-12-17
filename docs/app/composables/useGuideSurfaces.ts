import { studioPreviewCss } from '#guide-preview'
import type { StudioDocument } from '@happydesigns/id/studio/core'
import { surfaces } from '../guide-data/colors'

// Resolve aliases, custom palettes and color-mix() with the same CSS as Studio.
// Scope both modes locally so reading the other mode never flips the page.
function readSurfaces(doc: StudioDocument) {
  const probe = document.createElement('div')
  probe.hidden = true
  probe.dataset.surfaceProbe = ''
  const style = document.createElement('style')
  style.textContent = studioPreviewCss(doc, '[data-surface-probe]')
  probe.append(style)
  document.body.append(probe)
  try {
    const css = getComputedStyle(probe)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    function color(token: string) {
      const value = css.getPropertyValue(token).trim()
      if (!ctx || !CSS.supports('color', value)) return value
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = value
      ctx.fillRect(0, 0, 1, 1)
      const rgba = ctx.getImageData(0, 0, 1, 1).data
      return '#' + Array.from(rgba.slice(0, rgba[3] === 255 ? 3 : 4), n => n.toString(16).padStart(2, '0')).join('').toUpperCase()
    }
    return surfaces.map(({ mode }) => {
      probe.className = mode
      const elevated = color('--ui-bg-elevated')
      return {
        mode,
        ink: color('--ui-text'),
        page: color('--ui-bg'),
        section: color('--ui-bg-muted'),
        elevated,
        raised: doc.theme.ui?.colors?.neutral === 'sand' ? color('--hd-bg-raised') || elevated : elevated
      }
    })
  } finally {
    probe.remove()
  }
}

export function useGuideSurfaces() {
  const { selectedDocument } = useGuideTheme()
  const active = shallowRef(surfaces)
  if (import.meta.client) {
    watch(selectedDocument, (doc) => {
      active.value = doc ? readSurfaces(doc) : surfaces
    }, { immediate: true })
  }
  return active
}
