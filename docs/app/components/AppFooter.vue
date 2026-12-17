<script setup lang="ts">
import { sections, topicUrl } from '~/guide-data/chapters'

const guide = useHappydesignsGuide()

const year = new Date().getFullYear()

const contactLinks = [
  { label: 'hello@happydesigns.de', to: 'mailto:hello@happydesigns.de', icon: 'i-lucide-mail' },
  { label: 'happydesigns.de', to: 'https://www.happydesigns.de', target: '_blank', rel: 'noopener noreferrer', icon: 'i-lucide-globe' }
]
</script>

<template>
  <footer class="bg-default">
    <UContainer class="bg-inherit px-0">
      <div class="guide-footer-panel border-x border-t border-(--guide-workbench-border) bg-[var(--guide-footer-bg,var(--guide-ink))] text-neutral-300 sm:rounded-t-xl">
        <div class="grid border-b border-(--guide-paper)/10 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div class="border-b border-(--guide-paper)/10 p-7 sm:p-10 lg:border-r lg:border-b-0">
            <HDLogo
              variant="signature"
              mode="dark"
              size="xl"
            />
            <p class="mt-8 font-[family-name:var(--font-display,var(--font-sans))] max-w-xs text-2xl font-semibold leading-tight text-(--guide-paper)">
              {{ guide.brand.claim }}
            </p>
            <p class="mt-5 max-w-sm text-sm leading-7">
              Brand documentation for the happydesigns identity system, from foundational tokens to practical interface use.
            </p>

            <div class="mt-8 flex flex-wrap gap-2">
              <NuxtLink
                v-for="link in contactLinks"
                :key="link.label"
                :to="link.to"
                :target="link.target"
                :rel="link.rel"
                class="inline-flex items-center gap-2 rounded-sm border border-(--guide-paper)/10 px-2.5 py-1.5 text-xs font-medium transition hover:border-(--guide-on-ink) hover:text-(--guide-paper)"
              >
                <UIcon
                  :name="link.icon"
                  class="size-3.5 text-(--guide-on-ink)"
                />
                <span>{{ link.label }}</span>
              </NuxtLink>
            </div>
          </div>

          <div
            v-for="column in sections"
            :key="column.title"
            class="border-b border-(--guide-paper)/10 p-7 last:border-b-0 sm:p-10 lg:border-r lg:border-b-0 lg:last:border-r-0"
          >
            <p class="font-mono text-xs uppercase tracking-[0.14em] text-neutral-400">
              {{ column.title }}
            </p>
            <ul class="mt-6 space-y-3">
              <li
                v-for="link in column.links"
                :key="link"
              >
                <NuxtLink
                  :to="topicUrl(link)"
                  class="text-sm leading-6 hover:text-(--guide-paper)"
                >
                  {{ link }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>

        <p class="guide-footer-end border-b border-(--guide-paper)/10 px-7 py-5 text-xs text-neutral-400 sm:px-10">
          Copyright © {{ year }} happydesigns
        </p>
      </div>
    </UContainer>
  </footer>
  <GuideStudioDialog />
</template>

<style scoped>
/* On phones the panel reaches both screen edges. */
@media (width < 40rem) {
  html:not([data-guide-sand="true"]) .guide-footer-panel {
    border-inline-color: transparent;
    border-top-color: color-mix(in oklab, var(--guide-paper) 10%, transparent);
  }
}
</style>
