<script setup lang="ts">
const { contextMenuItems } = useLogoAssets()
</script>

<template>
  <UContextMenu :items="contextMenuItems">
    <HDMark class="h-6 w-auto shrink-0" />
  </UContextMenu>
</template>
