// The guide's extra outline is a Sand treatment, not a Nuxt UI default.
// The editor, its isolated previews and the home page each own a UI config.
export default defineNuxtPlugin(() => {
  const config = useAppConfig()
  // A restored draft can replace the SSR theme before the first head update.
  // Always overwrite both attributes, even if the initial client value is false.
  useHead(() => ({
    htmlAttrs: {
      'data-guide-coral': config.ui.colors.primary === 'coral' ? 'true' : 'false',
      'data-guide-sand': config.ui.colors.neutral === 'sand' ? 'true' : 'false'
    }
  }))
})
