<script setup lang="ts">
import { sections, topicUrl } from '~/guide-data/chapters'

defineProps<{ vertical?: boolean }>()
const route = useRoute()
const items = computed(() => sections.map(section => ({
  label: section.title,
  to: topicUrl(section.links[0]!),
  active: section.links.some(link => topicUrl(link) === route.path)
})))
</script>

<template>
  <UNavigationMenu
    :items="items"
    :orientation="vertical ? 'vertical' : 'horizontal'"
    :class="vertical ? 'w-full' : 'mx-auto'"
    color="neutral"
    aria-label="Main navigation"
  />
</template>
