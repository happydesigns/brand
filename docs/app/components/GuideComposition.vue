<script setup lang="ts">
import wordmark from '../../../app/assets/logos/happydesigns-wordmark.svg?inline'
import inverse from '../../../app/assets/logos/happydesigns-wordmark-inverse.svg?inline'

const items = [
  { label: 'Wide', mobile: false },
  { label: 'Narrow', mobile: true }
]
</script>

<template>
  <UTabs
    class="not-prose"
    variant="link"
    color="neutral"
    :items="items"
  >
    <template #content="{ item }">
      <figure class="mt-4">
        <div
          data-share-preview
          class="@container grid overflow-hidden rounded-lg border border-default bg-white dark:bg-elevated"
          :class="item.mobile ? 'mx-auto aspect-[3/4] max-w-72 grid-rows-[1fr_auto]' : 'aspect-[1200/630] grid-cols-2'"
        >
          <div
            class="flex min-w-0 flex-col items-start justify-between"
            :class="item.mobile ? 'p-[8cqw]' : 'p-[5cqw] pe-0'"
          >
            <img
              class="h-auto dark:hidden"
              :class="item.mobile ? 'w-[45cqw]' : 'w-[22cqw]'"
              width="338"
              height="58"
              :src="wordmark"
              alt="happydesigns"
            >
            <img
              class="hidden h-auto dark:block"
              :class="item.mobile ? 'w-[45cqw]' : 'w-[22cqw]'"
              width="338"
              height="58"
              :src="inverse"
              alt="happydesigns"
            >
            <p
              class="font-semibold leading-none text-highlighted"
              :class="item.mobile ? 'text-[12cqw]' : 'text-[7.6cqw]'"
            >
              Graphic<br>language<span class="text-(--guide-dot)">.</span>
            </p>
          </div>
          <GuideHeroSweep
            framed
            :mobile="item.mobile"
            class="w-full min-h-0 overflow-hidden"
            :class="item.mobile ? 'aspect-[811/527]' : 'h-full origin-top-right scale-[1.08]'"
          />
        </div>
        <figcaption class="mt-4 text-sm text-muted leading-6">
          {{ item.mobile ? 'Portrait crop. Keep the name at the top and move the artwork below the title.' : 'Link preview · 1200 × 630. The wordmark identifies the site. The larger title names the page.' }}
        </figcaption>
      </figure>
    </template>
  </UTabs>
</template>
