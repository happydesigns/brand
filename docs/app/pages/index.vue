<script setup lang="ts">
import { sections, topicUrl } from '~/guide-data/chapters'

const shortTitles: Record<string, string> = {
  'Brand principles': 'Principles',
  'Spacing & layout': 'Spacing',
  'Interface styles': 'UI styles',
  'Design tokens': 'Tokens'
}

const guideActions = [
  { label: 'Read the guide', to: topicUrl('Brand principles'), color: 'neutral', variant: 'solid', size: 'lg' } as const,
  { label: 'Install the Nuxt layer', to: topicUrl('Installation'), color: 'neutral', variant: 'ghost', size: 'lg' } as const
]
const linkLayout = 'gap-x-3 sm:gap-x-6 max-[22rem]:flex-col max-[22rem]:[&>a]:justify-center'

const showcaseTitle = 'Design in action'

useSeoMeta({ title: 'Brand guide' })
const { guideSurfaces, guideNavigation } = useAppConfig()
const guide = useHappydesignsGuide()
</script>

<template>
  <div>
    <UPageHero
      class="guide-hero overflow-clip shadow-[0_1px_0_var(--ui-border)]"
      :ui="{ container: 'lg:py-24 xl:py-28', title: 'leading-[1.125]', links: linkLayout }"
      orientation="horizontal"
      :links="guideActions"
    >
      <template #headline>
        <HDSectionLabel>happydesigns brand guide</HDSectionLabel>
      </template>
      <template #title>
        {{ guide.brand.claim.replace(/\.$/, '') }}<span class="text-(--guide-dot)">.</span>
      </template>
      <template #bottom>
        <GuideHeroSweep class="pointer-events-none absolute bottom-0 left-1/2 hidden h-auto max-h-full w-1/2 max-w-[44rem] overflow-visible md:block" />
        <GuideHeroSweep
          mobile
          class="pointer-events-none block w-full aspect-[811/527] md:hidden"
        />
      </template>
    </UPageHero>
    <UContainer
      id="guide"
      class="scroll-mt-16 py-10 sm:py-14 lg:py-16"
    >
      <h2 class="mb-8 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl lg:text-5xl">
        Brand guide<span class="text-(--guide-dot)">.</span>
      </h2>
      <UPageGrid class="md:grid-cols-3 sm:grid-cols-1">
        <section
          v-for="(group, i) in sections"
          :id="group.title.toLowerCase()"
          :key="group.title"
          class="@container scroll-mt-20"
        >
          <h3 class="flex items-center gap-3 text-xl font-semibold text-highlighted">
            <span class="text-primary font-mono text-sm font-medium">0{{ i + 1 }}</span>{{ group.title }}
          </h3>
          <div
            class="my-4 flex h-32 items-center justify-center overflow-hidden rounded-md lg:h-48"
            aria-hidden="true"
            :class="['bg-(--guide-tint)', 'bg-(--guide-identity)', 'bg-(--guide-accent)'][i]"
          >
            <template v-if="i === 0">
              <div
                v-for="color in ['bg-(--guide-paper)', 'bg-(--guide-accent)', 'bg-(--guide-ink)']"
                :key="color"
                class="size-20 rounded-full not-first:-ms-5 lg:size-24 xl:size-28"
                :class="color"
              />
            </template>
            <div
              v-else-if="i === 1"
              class="guide-display text-(--guide-paper) text-6xl font-semibold lg:text-7xl lg:scale-[1.13]"
            >
              Hello<span class="text-(--guide-on-ink)">.</span>
            </div>
            <div
              v-else
              class="flex gap-5 guide-on-accent lg:gap-8 xl:scale-[1.13]"
            >
              <UIcon
                v-for="icon in ['i-lucide-search', 'i-lucide-sun', 'i-lucide-palette', 'i-lucide-menu']"
                :key="icon"
                :name="icon"
                class="size-7 lg:size-9"
              />
            </div>
          </div>
          <nav
            class="grid grid-cols-2 gap-x-2 @min-[20.5rem]:flex @min-[20.5rem]:flex-wrap @min-[20.5rem]:gap-x-4 [&>a:last-child:nth-child(odd)]:col-span-full"
            :aria-label="group.title"
          >
            <ULink
              v-for="title in group.links"
              :key="title"
              :to="topicUrl(title)"
              :class="guideNavigation.chapterLink"
            >
              {{ shortTitles[title] ?? title }}
            </ULink>
          </nav>
        </section>
      </UPageGrid>
    </UContainer>
    <UPageSection
      id="action"
      class="scroll-mt-16 border-t border-default"
      :class="guideSurfaces.workbench"
      :ui="{
        container: 'lg:grid-cols-1',
        title: 'text-left text-balance'
      }"
    >
      <template #title>
        {{ showcaseTitle }}<span class="text-(--guide-dot)">.</span>
      </template>
      <GuideShowcase
        :title="showcaseTitle"
        :class="guideSurfaces.showcase"
        class="[&_[data-example=prompt]]:[--ui-text-dimmed:var(--ui-text-muted)]"
      />
    </UPageSection>
    <UPageCTA
      id="get-started"
      as="section"
      aria-labelledby="get-started-title"
      variant="naked"
      orientation="horizontal"
      class="scroll-mt-16 rounded-none border-t border-default bg-default"
      description="Bring the happydesigns design system into your Nuxt project."
      :links="guideActions"
      :ui="{
        container: 'relative px-4 pt-12 pb-0 sm:px-6 sm:py-12 sm:pb-0 md:grid md:grid-cols-2 md:py-24 lg:px-8 lg:py-24',
        title: 'guide-display',
        description: 'max-w-md text-balance text-muted',
        links: linkLayout
      }"
    >
      <template #title>
        <span id="get-started-title">Ready to build<span class="text-(--guide-dot)">?</span></span>
      </template>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 640 320"
        class="pointer-events-none w-full max-w-md self-end md:absolute md:bottom-0 md:right-6 md:w-[46%] md:max-w-[40rem] lg:right-8"
      >
        <defs>
          <clipPath id="build-stones">
            <use href="#build-base" />
            <use href="#build-middle" />
            <use href="#build-top" />
          </clipPath>
          <path
            id="build-base"
            d="M66 320C62 254 110 221 200 209C390 182 595 212 584 320Z"
          />
          <path
            id="build-middle"
            d="M195 202C140 199 137 148 179 122C253 76 471 68 500 126C541 207 376 213 195 202Z"
          />
          <path
            id="build-top"
            d="M281 90C244 58 307 12 374 17C430 21 458 64 413 82C382 95 306 105 281 90Z"
          />
          <path
            id="build-line"
            d="M112 336C87 287 203 226 331 239C528 260 590 156 440 149C353 145 236 183 211 135C185 84 328 46 391 61"
            fill="none"
            stroke-width="16"
            stroke-linecap="round"
          />
        </defs>
        <use
          href="#build-base"
          fill="var(--guide-accent)"
        />
        <use
          href="#build-middle"
          fill="var(--guide-tint)"
        />
        <use
          href="#build-top"
          fill="var(--guide-accent)"
        />
        <use
          href="#build-line"
          stroke="var(--guide-ink)"
          class="dark:hidden"
        />
        <g class="hidden dark:block">
          <use
            href="#build-line"
            stroke="var(--guide-paper)"
          />
          <use
            href="#build-line"
            stroke="var(--guide-ink)"
            clip-path="url(#build-stones)"
          />
        </g>
      </svg>
    </UPageCTA>
  </div>
</template>

<style scoped>
/* Match the title's fallback to Bricolage (930/270 units per 1000).
   Use a local face so a late font never adds another request. */
@font-face {
  font-family: 'Guide display fallback';
  src: local('Arial Bold'), local('Liberation Sans Bold'), local('Roboto Bold');
  font-weight: 600;
  size-adjust: 96%;
  ascent-override: 96.875%;
  descent-override: 28.125%;
  line-gap-override: 0%;
}

.guide-hero :deep(h1),
.guide-display,
#guide > h2,
#action :deep(h2) {
  font-family: var(--font-display, var(--font-sans));
}

/* The metric-adjusted fallback is specific to the original display face. */
:global(html:not([data-home-preview]) .guide-hero h1),
:global(html:not([data-home-preview]) .guide-display) {
  font-family: 'Bricolage Grotesque', 'Guide display fallback', Arial, sans-serif;
}

.guide-on-accent {
  color: var(--guide-ink);
}

:global(html:not([data-guide-coral="true"]) .guide-on-accent) {
  color: contrast-color(var(--guide-accent));
}
</style>
