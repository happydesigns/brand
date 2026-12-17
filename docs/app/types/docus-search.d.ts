declare module '#docus-search' {
  import type { ContentNavigationItem } from '@nuxt/content'
  import type { DefineComponent } from 'vue'

  const DocusSearch: DefineComponent<{ navigation?: ContentNavigationItem[] }>
  export default DocusSearch
}
