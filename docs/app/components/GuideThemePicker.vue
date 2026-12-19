<script setup lang="ts">
defineProps<{ floating?: boolean }>()
const { choices, current, choose, setControls } = useGuideTheme()
const label = computed(() => choices.value.find(entry => entry.key === current.value)?.label)
const items = computed(() => {
  const options = choices.value.map(entry => ({
    label: entry.label,
    type: 'checkbox' as const,
    checked: current.value === entry.key,
    onSelect: () => {
      setControls('open')
      choose(entry.key)
    }
  }))
  const split = choices.value.findIndex(entry => !entry.key.startsWith('catalog:'))
  return split < 0 ? [options] : [options.slice(0, split), options.slice(split)]
})
</script>

<template>
  <!-- Keep the page scrollbar in place while the theme menu is open. -->
  <UDropdownMenu
    :modal="false"
    :items="items"
    :content="{ align: floating ? 'center' : 'start', side: floating ? 'top' : 'bottom' }"
    :ui="{ content: 'w-60 max-w-[calc(100vw-2rem)]', itemLabel: 'truncate' }"
  >
    <UButton
      :aria-label="'Choose theme, ' + label"
      :title="label"
      variant="soft"
      color="neutral"
      icon="i-lucide-palette"
      trailing-icon="i-lucide-chevron-down"
      :class="floating ? 'min-w-0 w-36' : 'min-w-0 max-w-48 max-sm:size-8 max-sm:shrink-0 max-sm:justify-center max-sm:p-0'"
      :ui="{ trailingIcon: floating ? 'ms-auto' : 'max-sm:hidden' }"
    >
      <span
        class="truncate"
        :class="{ 'max-sm:hidden': !floating }"
      >{{ label }}</span>
    </UButton>
  </UDropdownMenu>
</template>
