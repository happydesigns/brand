import type { ContentNavigationItem } from '@nuxt/content'

export const sections = [
  { title: 'Foundations', links: ['Brand principles', 'Colors', 'Typography', 'Spacing & layout'] },
  { title: 'Identity', links: ['Logos', 'Voice', 'Graphic language'] },
  { title: 'Application', links: ['Installation', 'Icons', 'Interface styles', 'Design tokens'] }
]

const slugs: Record<string, string> = {
  'Brand principles': 'overview',
  'Interface styles': 'styles',
  'Spacing & layout': 'spacing'
}

export function topicUrl(label: string) {
  return '/docs/guide/' + (slugs[label] ?? label.toLowerCase().replaceAll(' ', '-'))
}

export function chapterNavigation(navigation?: ContentNavigationItem[]) {
  const pages = navigation?.find(item => item.path === '/docs/guide')?.children ?? []
  return sections.map(section => ({
    title: section.title,
    path: '/#' + section.title.toLowerCase(),
    page: false as const,
    children: section.links.flatMap(label => pages.filter(page => page.path === topicUrl(label)))
  }))
}
