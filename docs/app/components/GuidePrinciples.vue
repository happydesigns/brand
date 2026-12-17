<script setup lang="ts">
import { principleExamples as examples } from '~/guide-data/examples'

const { guideNavigation } = useAppConfig()
const guide = useHappydesignsGuide()
</script>

<template>
  <div class="not-prose">
    <div
      class="grid grid-cols-2 items-center overflow-hidden rounded-lg border border-default bg-white dark:bg-elevated"
      aria-hidden="true"
    >
      <div class="px-4 sm:px-7">
        <p class="text-xl font-semibold text-highlighted sm:text-4xl text-balance leading-tight">
          {{ guide.brand.claim }}
        </p>
      </div>
      <GuideHeroSweep
        framed
        class="w-full aspect-square max-h-60 overflow-hidden"
      />
    </div>
    <div class="divide-y divide-default mt-4">
      <div
        v-for="(item, i) in examples"
        :key="item.slug"
        class="flex gap-4 py-6 sm:gap-6"
      >
        <span class="pt-1 text-label font-mono text-sm">0{{ i + 1 }}</span>
        <div>
          <h2 class="text-highlighted text-xl font-semibold">
            {{ guide.principles[i]?.title }}
          </h2>
          <p class="mt-2 text-body leading-7">
            {{ item.text }}
          </p>
          <ULink
            :to="'/docs/guide/'+item.slug"
            :class="guideNavigation.chapterLink"
          >{{ item.title }}</ULink>
        </div>
      </div>
    </div>
  </div>
</template>
