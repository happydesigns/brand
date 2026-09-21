<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <IdStudioLink
    v-if="!route.query.idPreview"
    label=""
    aria-label="Open Brand Studio"
  />
</template>
