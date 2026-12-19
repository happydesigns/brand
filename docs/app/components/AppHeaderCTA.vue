<script setup lang="ts">
const { id } = useAppConfig()
</script>

<template>
  <UButton
    :to="id.guide.repository"
    target="_blank"
    rel="noopener noreferrer"
    color="neutral"
    variant="ghost"
    icon="i-simple-icons-github"
    aria-label="happydesigns brand repository on GitHub"
    title="View repository on GitHub"
  />
</template>
