<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { chapterNavigation } from '~/guide-data/chapters'

// Share chapter order with the mobile drawer and breadcrumb without changing URLs.
const navigation = inject<Ref<ContentNavigationItem[]>>('navigation')
provide('navigation', computed(() => [{
  title: 'Guide',
  path: '/docs/guide',
  children: chapterNavigation(navigation?.value)
}]))

const route = useRoute()

// Remount instead of hydrating markup rendered for a previous route
const asideKey = ref(route.path)
const isAsideHydrated = ref(false)
watch(() => route.path, (path) => {
  if (!isAsideHydrated.value) {
    asideKey.value = path
  }
})
</script>

<template>
  <UMain class="flex-1 min-h-auto">
    <UContainer>
      <UPage>
        <template #left>
          <UPageAside>
            <LazyDocsAsideLeftBody
              :key="asideKey"
              hydrate-on-media-query="(min-width: 64rem)"
              @hydrated="isAsideHydrated = true"
            />
          </UPageAside>
        </template>
        <slot />
      </UPage>
    </UContainer>
  </UMain>
</template>
