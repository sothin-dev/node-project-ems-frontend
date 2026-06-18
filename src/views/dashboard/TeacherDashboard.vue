<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/axios';
import { BookOpen, Users } from 'lucide-vue-next';

const teacherData = ref<any>(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const res: any = await apiClient.get('/dashboard/teacher');
    teacherData.value = res.data;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold text-slate-900">Faculty Core Overview</h1>
    <div v-if="loading" class="text-slate-500">Querying faculty portal data...</div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-blue-50 text-blue-600 rounded-xl"><BookOpen :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Assigned Active Courses</p>
          <p class="text-2xl font-bold text-slate-800">{{ teacherData?.assignedCoursesCount || 0 }}</p>
        </div>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div class="p-3 bg-green-50 text-green-600 rounded-xl"><Users :size="24"/></div>
        <div>
          <p class="text-sm text-slate-500 font-medium">Total Managed Students</p>
          <p class="text-2xl font-bold text-slate-800">{{ teacherData?.totalStudentsCount || 0 }}</p>
        </div>
      </div>
    </div>
  </div>
</template>