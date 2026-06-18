<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/axios';
import { Users, FileText, CheckSquare, Layers } from 'lucide-vue-next';

const stats = ref<any>(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const res: any = await apiClient.get('/dashboard/admin');
    stats.value = res.data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-slate-900">Administrative Metrics Snapshot</h1>
    <div v-if="loading" class="text-slate-500">Loading analytic data components...</div>
    <div v-else class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-blue-50 text-blue-600 rounded-xl"><Users :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Total Enrolled Students</p>
          <p class="text-2xl font-bold text-slate-800">{{ stats?.studentCount || 0 }}</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-green-50 text-green-600 rounded-xl"><FileText :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Active Course Enrollments</p>
          <p class="text-2xl font-bold text-slate-800">{{ stats?.enrollmentsCount || 0 }}</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-purple-50 text-purple-600 rounded-xl"><CheckSquare :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Active Academic Window</p>
          <p class="text-lg font-bold text-slate-800 truncate">{{ stats?.activeSemester?.name || 'None' }}</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-orange-50 text-orange-600 rounded-xl"><Layers :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Department Count</p>
          <p class="text-2xl font-bold text-slate-800">{{ stats?.departmentCount || 0 }}</p>
        </div>
      </div>
    </div>
  </div>
</template>