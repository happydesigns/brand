<script setup lang="ts">
import ColorModeButton from '@nuxt/ui/components/color-mode/ColorModeButton.vue'

// CSS selects Nuxt UI's server-rendered sun or moon. Keep the accessible
// name neutral until the client knows which action it can announce.
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
</script>

<template>
  <!-- Like the search trigger, keep this utility quiet even when a draft
       changes the default variant for regular buttons. -->
  <ColorModeButton
    variant="ghost"
    v-bind="mounted ? {} : { 'aria-label': 'Toggle color mode' }"
  />
</template>
