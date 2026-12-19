// ID Studio 0.2 writes its local mode to useColorMode in both the editor
// and its preview frames. Use Nuxt Color Mode's non-persistent forced state
// for those routes only. Keep the saved guide preference across navigation.
export default defineNuxtPlugin({
  name: 'guide-studio-mode',
  enforce: 'post',
  setup() {
    const router = useRouter()
    const mode = useColorMode()
    // The pinned module exposes a read-only resolved value. Its reactive
    // state also drives the document class for local overrides.
    const appearance = useState<{ value: string }>('color-mode').value
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    let saved: string | undefined

    function resolve() {
      if (saved === undefined) return
      appearance.value = mode.preference === 'system'
        ? system.matches ? 'dark' : 'light'
        : mode.preference
    }

    function sync() {
      if (mode.unknown) return
      const { query } = router.currentRoute.value
      const path = router.currentRoute.value.path.replace(/\/$/, '')
      const frame = window.parent !== window && (path === '/studio/preview' || typeof query.idPreview === 'string')
      if (path === '/studio' || frame) {
        if (query.frame === 'thumbnail') return
        saved ??= mode.preference
        mode.forced = true
        if (path === '/studio' && !query.mode && saved !== 'system') {
          void router.replace({ query: { ...query, mode: saved } })
        }
        resolve()
      } else if (saved !== undefined) {
        mode.preference = saved
        resolve()
        saved = undefined
        mode.forced = false
      }
    }

    router.afterEach(sync)
    watch(() => mode.unknown, sync, { immediate: true, flush: 'sync' })
    watch(() => mode.preference, resolve, { flush: 'sync' })
    system.addEventListener('change', resolve)
    onScopeDispose(() => system.removeEventListener('change', resolve))
  }
})
