<script setup lang="ts">
const narrow = ref(false)
</script>

<template>
  <div class="not-prose space-y-4">
    <USwitch
      v-model="narrow"
      label="Limit the example to 280 px"
    />
    <div
      class="@container rounded-lg border border-default p-4"
      :class="{ 'max-w-70': narrow }"
    >
      <div class="grid gap-4 @sm:grid-cols-2">
        <UFormField label="Project">
          <UInput
            model-value="Summer exhibition"
            readonly
            class="w-full"
          />
        </UFormField>
        <UFormField label="Owner">
          <UInput
            model-value="Design team"
            readonly
            class="w-full"
          />
        </UFormField>
      </div>
    </div>
  </div>
</template>
