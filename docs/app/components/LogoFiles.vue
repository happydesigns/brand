<script setup lang="ts">
const guide = useHappydesignsGuide()
const groups = [
  ['Wordmark', 'wordmark'],
  ['Full symbol', 'symbol'],
  ['Horizontal lockup', 'lockup'],
  ['Stacked signature', 'signature'],
  ['Reduced symbol', 'symbolReduced'],
  ['Reduced tile', 'symbolReducedTile'],
  ['Reduced lockup', 'lockupReduced'],
  ['App icon', 'appIcon']
] as const
const rows = groups.map(([title, role]) => ({
  title,
  files: guide.assets.filter(asset => asset.role === role || asset.role === role + 'Inverse')
}))
</script>

<template>
  <div class="not-prose">
    <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-default bg-white p-5 dark:bg-elevated">
      <div>
        <p class="font-semibold text-highlighted">
          Complete logo kit
        </p>
        <p class="text-sm text-body">
          13 SVGs and the PNG app icon
        </p>
      </div>
      <UButton
        to="/happydesigns-logos.zip"
        download
        external
        icon="i-lucide-download"
        color="neutral"
      >
        Download all (ZIP)
      </UButton>
    </div>
    <ul
      class="mt-4 divide-y divide-default"
      aria-label="Logo downloads"
    >
      <li
        v-for="row in rows"
        :key="row.title"
        class="flex flex-wrap items-center justify-between gap-2 py-3"
      >
        <span class="text-sm font-medium text-highlighted">{{ row.title }}</span>
        <div class="flex flex-wrap items-center gap-1">
          <UButton
            v-for="file in row.files"
            :key="file.path"
            :to="file.path"
            external
            download
            color="neutral"
            size="sm"
            variant="subtle"
            :aria-label="'Download '+file.name+' for '+(file.media==='any' ? 'both backgrounds' : file.media+' backgrounds')"
          >
            {{ file.media==='any' ? 'Both' : file.media==='light' ? 'Light' : 'Dark' }} · {{ file.path.endsWith('.png') ? 'PNG' : 'SVG' }}
          </UButton>
        </div>
      </li>
    </ul>
    <p class="mt-3 text-sm text-muted">
      Light and Dark refer to the background. The full symbol and PNG keep the same white tile on both.
    </p>
  </div>
</template>
