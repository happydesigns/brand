<script setup lang="ts">
const guide = useHappydesignsGuide()
</script>

<template>
  <div
    data-brand-reference
    class="not-prose grid gap-4 sm:grid-cols-2"
  >
    <section
      v-for="font in guide.fonts"
      :key="font.name"
      class="rounded-lg border border-default bg-white p-5 dark:bg-elevated"
    >
      <HDSectionLabel>{{ font.role }}</HDSectionLabel>
      <p
        class="mt-4 text-2xl text-highlighted"
        :style="{ fontFamily: font.stack }"
      >
        {{ font.name }}
      </p>
      <p class="mt-2 text-sm leading-6 text-body">
        {{ font.notes }}
      </p>
      <p
        class="mt-5 border-t border-default pt-4 text-highlighted break-words"
        :style="{ fontFamily: font.stack }"
      >
        {{ font.sample }}
      </p>
      <code class="mt-4 block text-xs leading-5 text-muted wrap-anywhere">{{ font.stack }}</code>
    </section>
  </div>
</template>
