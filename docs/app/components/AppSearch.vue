<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import DocusSearch from '#docus-search'
import { chapterNavigation } from '~/guide-data/chapters'

const props = defineProps<{ navigation?: ContentNavigationItem[] }>()
const chapters = computed(() => chapterNavigation(props.navigation))
</script>

<template>
  <DocusSearch :navigation="chapters" />
</template>
