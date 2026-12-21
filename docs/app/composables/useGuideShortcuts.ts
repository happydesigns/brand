// Key events do not bubble out of iframes. Listen in the guide, the editor
// and its same-origin preview, including previews mounted after a scene change.
export function useGuideShortcuts(frame: Ref<HTMLIFrameElement | undefined>, ready: Ref<boolean>, run: (key: string) => void) {
  const route = useRoute()
  onMounted(() => {
    if (route.query.idPreview !== undefined) return
    const blocked = (doc: Document) => doc.querySelector('dialog[open]:not([aria-label="Brand Studio"]), [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"][data-state="open"], [aria-expanded="true"][aria-haspopup]')
    function keydown(event: KeyboardEvent) {
      if (!event.altKey || event.getModifierState('AltGraph') || event.ctrlKey || event.metaKey || event.isComposing || event.defaultPrevented) return
      if (!event.shiftKey && event.code !== 'KeyR') return
      if (!['KeyS', 'KeyR', 'Digit0'].includes(event.code)) return
      const doc = (event.currentTarget as Window).document
      if (doc.activeElement?.closest('input, textarea, select, [contenteditable]:not([contenteditable=false]), [role="textbox"], [role="combobox"]')) return
      if (blocked(doc) || (doc !== document && frame.value?.contentDocument && blocked(frame.value.contentDocument))) return
      event.preventDefault()
      if (!event.repeat) run(event.code)
    }
    watchEffect((onCleanup) => {
      const controller = new AbortController()
      const { signal } = controller
      onCleanup(() => controller.abort())
      window.addEventListener('keydown', keydown, { signal })
      const editor = ready.value && frame.value?.contentWindow
      if (!editor) return
      editor.addEventListener('keydown', keydown, { signal })
      const listen = (element: HTMLIFrameElement) => {
        element.contentDocument?.defaultView?.addEventListener('keydown', keydown, { signal })
      }
      editor.document.querySelectorAll<HTMLIFrameElement>('.studio-frame-wrap iframe').forEach(listen)
      editor.document.addEventListener('load', (event) => {
        const target = event.target as Element
        if (target.matches?.('.studio-frame-wrap iframe')) listen(target as HTMLIFrameElement)
      }, { capture: true, signal })
    })
  })
}
