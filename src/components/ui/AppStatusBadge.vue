<script setup lang="ts">
import { statusClass } from '@/utils/format'

interface Props {
  status?: string
}
const props = defineProps<Props>()
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
    :class="statusClass(props.status)"
  >
    {{ props.status }}
  </span>
</template>
