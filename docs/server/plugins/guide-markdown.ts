import { originalFeedback, surfaces } from '../../app/guide-data/colors'
import { brandGuide } from '../../../src/brand/brand-guide'
import { decisions, iconFamilies, placements, principleExamples, typeExamples, voiceExamples } from '../../app/guide-data/examples'

// Docus copies the raw Markdown endpoint. Vue-only examples otherwise turn
// into empty tags. Keep their text and download URLs tied to the same data.
const { principles, assets, fonts, colors } = brandGuide
const palette = colors.map(color => `- **${color.name}** \`${color.hex}\` — ${color.usage}`)
const examples: Record<string, string> = {
  'guide-spacing': 'The Project and Owner fields stack when the example is narrowed to 280 px.',
  'guide-token-actions': '[Try the form](/docs/guide/styles) · [Install the layer](/docs/guide/installation)',
  'guide-token-example': 'Coral → --ui-primary → bg-primary',
  'guide-principles': principleExamples.map((item, i) =>
    `${i + 1}. **${principles[i]?.title}** ${item.text} [${item.title}](/docs/guide/${item.slug})`
  ).join('\n'),
  'color-roles': palette.slice(0, 4).join('\n'),
  'color-surfaces': surfaces.map(s =>
    `- **${s.mode}** — Page ${s.page}, Section ${s.section}, Elevated ${s.elevated}, Raised ${s.raised}`
  ).join('\n'),
  'supporting-colors': originalFeedback.map(s =>
    `- **${s.role}** (${s.name}) — ${s.example}. Light 500 ${s.light}, dark 400 ${s.dark}`
  ).join('\n'),
  'guide-color-reference': '[Inspect the shade scales and semantic colors](/docs/guide/colors#color-reference).',
  'type-in-use': typeExamples.map(item => `- **${item.label}** — ${item.hint}`).join('\n'),
  'guide-fonts': fonts.map(item => `- **${item.name}** — ${item.notes} \`${item.stack}\``).join('\n'),
  'choose-mark': placements.map(item => `- **${item.label} · ${item.title}** — ${item.reason}`).join('\n'),
  'logo-files': ['[Download the complete logo kit](/happydesigns-logos.zip)', '',
    ...assets.map(file => `- [${file.name}](${file.path}) — ${file.usage}`)].join('\n'),
  'mark-space': 'Allow at least two dot widths on each side. [Calculate the padding](/docs/guide/logos#clear-space).',
  'voice-example': voiceExamples.map(item => `- **${item.label}** — ${item.message} ${item.action}`).join('\n'),
  'guide-composition': '[Compare the wide and narrow crops](/docs/guide/graphic-language).',
  'icon-examples': '[Open Brand Studio](/studio?browse=true) · [Download logos](/happydesigns-logos.zip) · [Logos](/docs/guide/logos)',
  'icon-families': iconFamilies.map(item => `- [${item.title}](${item.url}) — ${item.text} (\`${item.icon}\`)`).join('\n'),
  'style-sample': '[Try renaming a project](/docs/guide/styles).',
  'style-decisions': decisions.map(item => `- **${item.title}** — ${item.text}`).join('\n')
}

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('beforeResponse', (event, response) => {
    if (!event.path.startsWith('/raw/docs/guide/') || typeof response.body !== 'string') return
    response.body = response.body
      .replace(/<([a-z-]+)(?: section="colors")?>\s*<\/\1>/g, (tag, name: string) => examples[name] ?? tag)
      .replace(/<guide-override name="([\w-]+)">/g, '### $1')
      .replace(/<\/?(?:guide-overrides?|collapsible)(?: name="[^"]*")?>/g, '')
  })
})
