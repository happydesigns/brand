// Keep the underlying guide route and its scroll position in browser history.
export function useStudioLink() {
  const route = useRoute()
  return computed(() => ({
    path: route.path,
    query: { ...route.query, studio: 'true' },
    state: { guideStudio: true }
  }))
}
