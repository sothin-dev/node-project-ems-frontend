<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/axios';
import { Award, BookOpen } from 'lucide-vue-next';

const studentData = ref<any>(null);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    const res: any = await apiClient.get('/dashboard/student');
    studentData.value = res.data;
  } catch (err: any) {
    error.value = err.message || 'Failed to load dashboard data.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-slate-900">Academic Progress Snapshot</h1>

    <div v-if="error" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</div>

    <div v-if="loading" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div v-for="i in 2" :key="i" class="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-center gap-4">
          <div class="h-12 w-12 rounded-xl bg-slate-200"></div>
          <div class="flex-1 space-y-2">
            <div class="h-3 w-32 rounded bg-slate-200"></div>
            <div class="h-6 w-12 rounded bg-slate-200"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-indigo-50 p-3 text-indigo-600"><BookOpen :size="24" /></div>
          <div>
            <p class="text-sm font-medium text-slate-500">Registered Credit Total</p>
            <p class="text-2xl font-bold text-slate-800">{{ studentData?.creditsCount || 0 }} / 18 Cap</p>
          </div>
        </div>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-amber-50 p-3 text-amber-600"><Award :size="24" /></div>
          <div>
            <p class="text-sm font-medium text-slate-500">Pending Approvals</p>
            <p class="text-2xl font-bold text-slate-800">{{ studentData?.pendingApprovalsCount || 0 }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
