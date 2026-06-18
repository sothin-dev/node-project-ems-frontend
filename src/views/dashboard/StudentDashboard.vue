<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/axios';
import { Award, BookOpen } from 'lucide-vue-next';

const studentData = ref<any>(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const res: any = await apiClient.get('/dashboard/student');
    studentData.value = res.data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-slate-900">Academic Progress snapshot</h1>
    <div v-if="loading" class="text-slate-500">Syncing student profile records...</div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><BookOpen :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Registered Credit Total</p>
          <p class="text-2xl font-bold text-slate-800">{{ studentData?.creditsCount || 0 }} / 18 Cap</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-amber-50 text-amber-600 rounded-xl"><Award :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Pending Approvals</p>
          <p class="text-2xl font-bold text-slate-800">{{ studentData?.pendingApprovalsCount || 0 }}</p>
        </div>
      </div>
    </div>
  </div>
</template>