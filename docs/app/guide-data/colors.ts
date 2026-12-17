import { happydesignsBrand } from '../../../src/brand/brand'
import { cssVariables, happydesignsSemanticColors } from '../../../src/brand/brand-theme'

const { colors } = happydesignsBrand
const references: Record<string, string> = {
  'var(--color-sand-200)': colors.sand[200],
  'var(--color-white)': '#FFFFFF',
  'var(--color-graphite)': colors.graphite
}

// Show both modes of the original palette even when a Studio draft is active.
export const surfaces = (['light', 'dark'] as const).map((mode) => {
  const values = cssVariables[mode]
  const resolve = (key: keyof typeof values) => references[values[key]] ?? values[key]
  return {
    mode,
    ink: mode === 'light' ? colors.graphite : colors.sand[50],
    page: resolve('--ui-bg'),
    section: resolve('--ui-bg-muted'),
    elevated: resolve('--ui-bg-elevated'),
    raised: resolve('--hd-bg-raised')
  }
})

export const feedback = [
  { role: 'primary', icon: 'i-lucide-arrow-up-right', example: 'Open project' },
  { role: 'secondary', icon: 'i-lucide-download', example: 'Download files' },
  { role: 'success', icon: 'i-lucide-circle-check', example: 'Changes saved' },
  { role: 'info', icon: 'i-lucide-info', example: 'Update available' },
  { role: 'warning', icon: 'i-lucide-triangle-alert', example: 'Unsaved changes' },
  { role: 'error', icon: 'i-lucide-circle-x', example: 'Upload failed' }
] as const

// Raw Markdown is generated on the server without a browser's theme selection.
export const originalFeedback = feedback.map((item) => {
  const name = happydesignsSemanticColors[item.role]
  const scale = colors[name as keyof typeof colors] as Record<number, string>
  return { ...item, name, light: scale[500], dark: scale[400] }
})
