<script setup lang="ts">
const studio = useStudioLink()
const { guideNavigation, guideSurfaces } = useAppConfig()
</script>

<template>
  <div
    class="not-prose @container rounded-lg border border-default p-5"
    :class="guideSurfaces.paper"
  >
    <div class="flex flex-col items-start gap-3 @xl:flex-row @xl:items-center @xl:gap-5">
      <UButton
        icon="i-lucide-palette"
        color="neutral"
        :to="studio"
      >
        Open Brand Studio
      </UButton>
      <UButton
        icon="i-lucide-download"
        color="neutral"
        variant="outline"
        to="/happydesigns-logos.zip"
        download
        external
      >
        Download logos (ZIP)
      </UButton>
      <ULink
        to="/docs/guide/logos"
        :class="guideNavigation.chapterLink"
      >Logos</ULink>
    </div>
  </div>
</template>
