<script setup lang="ts">
const props = defineProps<{ mobile?: boolean, framed?: boolean }>()
const clipEdge = computed(() => !props.mobile && !props.framed)
const viewBox = computed(() => {
  if (props.mobile) return '0 0 811 527'
  return props.framed ? '785.714285714 0 714.285714286 775' : '785.714285714 0 714.285714286 620'
})
</script>

<template>
  <!-- The bottom-aligned desktop frame ends above the peach path’s closing edge.
       Taller heroes reveal extra coral above the frame, inside the hero clip. -->
  <svg
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
    :viewBox="viewBox"
    :preserveAspectRatio="mobile ? 'xMidYMid meet' : 'xMidYMin slice'"
  >
    <!-- Limit only the coral overdraw beyond the desktop viewBox. -->
    <clipPath
      v-if="clipEdge"
      id="guide-hero-edge"
    >
      <path d="M760 -300 V770 H1588 C1588 475 1710 193 1500 -2 V-300Z" />
    </clipPath>
    <g :transform="mobile ? 'translate(391 -797) rotate(77)' : undefined">
      <path
        d="M900 -300 C1120 38 774 245 980 770 H1800V-300Z"
        fill="var(--guide-accent)"
        :clip-path="clipEdge ? 'url(#guide-hero-edge)' : undefined"
      />
      <path
        d="M1045 720 C892 278 1035 34 1240 34 C1428 34 1555 240 1540 631Z"
        fill="var(--guide-tint)"
      />
      <path
        d="M803 730 C900 244 1218 91 1231 239 C1242 350 1074 356 1057 252 C1033 92 1435 62 1435 367 C1435 526 1218 594 1095 720"
        fill="none"
        stroke="var(--guide-ink)"
        stroke-width="24"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle
        cx="1440"
        cy="72"
        r="37"
        fill="var(--guide-paper)"
      />
    </g>
  </svg>
</template>
