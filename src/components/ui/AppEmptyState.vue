<script setup lang="ts">
interface Props {
  title?: string
  description?: string
  icon?: any
}
const props = defineProps<Props>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 text-center">
    <div v-if="props.icon" class="mb-3 text-slate-300">
      <component :is="props.icon" :size="40" />
    </div>
    <p v-if="props.title" class="text-sm font-semibold text-slate-600">{{ props.title }}</p>
    <p v-if="props.description" class="text-xs text-slate-400 mt-1">{{ props.description }}</p>
  </div>
</template>
