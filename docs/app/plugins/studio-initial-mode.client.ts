// The prerender payload contains "system". Nuxt Color Mode 4.0.1 runs its
// persistence watcher immediately, before it resolves the browser setting.
// Prevent the Studio shell and its frames from saving that placeholder.
export default defineNuxtPlugin({
  name: 'studio-initial-mode',
  enforce: 'pre',
  setup() {
    const pathname = window.location.pathname.replace(/\/$/, '')
    if (pathname !== '/studio' && pathname !== '/studio/preview'
      && !(window.parent !== window && new URLSearchParams(window.location.search).has('idPreview'))) return
    const mode = useColorMode()
    if (mode?.unknown) mode.forced = true
  }
})
