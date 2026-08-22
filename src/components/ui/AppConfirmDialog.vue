<script setup lang="ts">
import AppModal from './AppModal.vue'

interface Props {
  open: boolean
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'info'
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Confirm Action',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  type: 'danger',
  loading: false,
})

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const iconMap = {
  danger: 'text-red-600 bg-red-50',
  warning: 'text-amber-600 bg-amber-50',
  info: 'text-blue-600 bg-blue-50',
}

const buttonMap = {
  danger: 'bg-red-600 hover:bg-red-700 text-white',
  warning: 'bg-amber-600 hover:bg-amber-700 text-white',
  info: 'bg-blue-600 hover:bg-blue-700 text-white',
}
</script>

<template>
  <AppModal :open="open" :title="title" @close="emit('cancel')">
    <div class="space-y-4">
      <p class="text-sm text-slate-600">{{ message }}</p>
      <div class="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          :disabled="loading"
          @click="emit('cancel')"
          class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          {{ cancelText }}
        </button>
        <button
          type="button"
          :disabled="loading"
          @click="emit('confirm')"
          class="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          :class="buttonMap[type]"
        >
          <span v-if="loading" class="inline-flex items-center gap-2">
            <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Processing...
          </span>
          <span v-else>{{ confirmText }}</span>
        </button>
      </div>
    </div>
  </AppModal>
</template>
