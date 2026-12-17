export const principleExamples = [
  { title: 'Typography', slug: 'typography', text: 'On a phone, let the headline use the full width. Move the artwork below it.' },
  { title: 'Voice', slug: 'voice', text: 'Name the destination. “Install the Nuxt layer” tells a developer what to expect.' },
  { title: 'Graphic language', slug: 'graphic-language', text: 'Give the opening spread a bold sweep. Leave the download area quiet so the artwork is easy to judge.' },
  { title: 'Interface styles', slug: 'styles', text: 'Start with the Nuxt UI button. Change a shared default only when it solves the same problem in more than one place.' }
]

// Keep the examples aligned with the title slots of UPageHeader and UPageCard.
export const typeExamples = [
  { label: 'Page heading', title: 'text-3xl sm:text-4xl font-bold', hint: 'Use once to introduce the whole page.' },
  { label: 'Card heading', title: 'text-base font-semibold', hint: 'Name one item in a list or grid.' }
]

export const voiceExamples = [
  { label: 'Too vague', message: 'Something went wrong.', action: 'Please try again.' },
  { label: 'Helpful', message: 'Your image is too large.', action: 'Choose a file under 5 MB and upload it again.' }
]

export const iconFamilies = [
  { title: 'Lucide', text: 'Interface actions and navigation', icon: 'i-lucide-palette', url: 'https://icones.js.org/collection/lucide' },
  { title: 'Simple Icons', text: 'Product and service marks in links', icon: 'i-simple-icons-github', url: 'https://icones.js.org/collection/simple-icons' },
  { title: 'VSCode Icons', text: 'File types in code examples', icon: 'i-vscode-icons-file-type-typescript', url: 'https://icones.js.org/collection/vscode-icons' }
]

export const placements = [
  { label: 'Header', file: 'wordmark', width: 338, height: 58, title: 'Wordmark', reason: 'Let the name stand alone in the header. The favicon already carries the symbol.', dimension: '76%' },
  { label: 'App icon', file: 'symbol', width: 64, height: 64, title: 'Full symbol', reason: 'Keep the white tile in both modes. The graphite h, peach field and coral dot stay together.', dimension: '35%' },
  { label: 'Footer', file: 'signature', width: 334, height: 164, title: 'Signature', reason: 'Use the stacked signature when there’s room. In a narrow footer, keep the wordmark or use the reduced horizontal lockup.', dimension: '57%' },
  { label: 'Print', file: 'symbol-reduced', width: 41, height: 46, title: 'Reduced symbol', reason: 'Use the reduced symbol for small reproduction. Agree on a single ink with the printer before converting the artwork.', dimension: '35%' }
]

export const decisions = [
  { title: 'One primary action', text: 'Fill the save button. Keep Cancel quiet and close by.', icon: 'i-lucide-mouse-pointer-click' },
  { title: 'A visible focus ring', text: 'Tab from the field to the actions. Keep the ring clear of nearby edges.', icon: 'i-lucide-focus' },
  { title: 'Feedback beside the field', text: 'Explain what to fix at the input. Confirm a successful change in words.', icon: 'i-lucide-message-square' }
]
