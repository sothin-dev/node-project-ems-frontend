<script setup lang="ts">
interface Props {
  lines?: number
  className?: string
}
const props = defineProps<Props>()
</script>

<template>
  <div :class="props.className || 'space-y-3'">
    <div
      v-for="i in props.lines || 3"
      :key="i"
      class="h-4 rounded bg-slate-200 animate-pulse"
      :class="i === (props.lines || 3) ? 'w-3/4' : 'w-full'"
    ></div>
  </div>
</template>
