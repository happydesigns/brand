<script setup lang="ts">
const { guideSurfaces } = useAppConfig()
const saved = ref('Studio notes')
const sampleId = useId()
// Keep an edit made while the server-rendered form waits for the app.
const initial = import.meta.client && useNuxtApp().isHydrating
  ? document.getElementById(sampleId)?.querySelector('input')?.value
  : undefined
const name = ref(initial ?? saved.value)
const ready = ref(false)
onMounted(() => {
  ready.value = true
})
const error = ref('')
const dirty = computed(() => ready.value && name.value.trim() !== saved.value)
const message = ref('')
function save() {
  if (!name.value.trim()) {
    error.value = 'Enter a project name before saving.'
    return
  }
  saved.value = name.value.trim()
  name.value = saved.value
  message.value = 'Name saved in this example.'
}
function reset() {
  name.value = saved.value
  message.value = ''
  error.value = ''
}
</script>

<template>
  <div class="not-prose @container">
    <UCard :class="guideSurfaces.paper">
      <div class="mb-6 flex items-start justify-between gap-2">
        <div>
          <HDSectionLabel>Project settings</HDSectionLabel>
          <p class="mt-3 text-3xl font-semibold leading-tight text-highlighted">
            Rename project<span class="text-(--guide-dot)">.</span>
          </p>
        </div>
        <UIcon
          name="i-lucide-folder-pen"
          class="mt-1 size-6 shrink-0 text-highlighted"
        />
      </div>
      <form
        :id="sampleId"
        class="grid gap-5 @2xl:grid-cols-[1fr_auto] @2xl:items-start"
        @submit.prevent="save"
      >
        <UFormField
          label="Project name"
          name="project"
          :error="error || undefined"
          help="Use a name your team will recognize."
        >
          <UInput
            v-model="name"
            class="w-full"
            @update:model-value="error='';message=''"
          />
        </UFormField>
        <div class="flex flex-wrap gap-3 @2xl:pt-6">
          <UButton
            type="submit"
            color="neutral"
            :disabled="!dirty"
          >
            Save changes
          </UButton>
          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            :disabled="!dirty"
            @click="reset"
          >
            Cancel
          </UButton>
        </div>
        <p
          role="status"
          class="col-span-full text-sm text-muted empty:hidden"
        >
          {{ message }}
        </p>
      </form>
    </UCard>
  </div>
</template>
