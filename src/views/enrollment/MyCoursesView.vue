<script setup lang="ts">
import { onMounted, ref } from 'vue';
import apiClient from '@/api/axios';
import type { Enrollment } from '@/types';
import { statusClass } from '@/utils/format';

const enrollments = ref<Enrollment[]>([]);
const loading = ref(false);
const errorMessage = ref('');

const fetchMyCourses = async () => {
  loading.value = true;
  try {
    const res: any = await apiClient.get('/enrollments/my-courses');
    enrollments.value = Array.isArray(res.data) ? res.data : [res.data].filter(Boolean);
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load your enrolled courses.';
  } finally {
    loading.value = false;
  }
};

const cancelEnrollment = async (enrollment: Enrollment) => {
  if (!confirm('Cancel this enrollment request?')) return;
  try {
    await apiClient.patch(`/enrollments/${enrollment.id}/cancel`);
    await fetchMyCourses();
  } catch (err: any) {
    errorMessage.value = err.message || 'Cancellation failed.';
  }
};

onMounted(fetchMyCourses);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-slate-900">My Courses</h1>
      <p class="text-sm text-slate-500">Current and historical enrollment packages grouped by semester.</p>
    </div>
    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="loading" class="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-400">Loading your courses...</div>
    <div v-else-if="enrollments.length === 0" class="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-400">No enrollments found.</div>
    <div class="space-y-4">
      <div v-for="enrollment in enrollments" :key="enrollment.id" class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 class="font-bold text-slate-900">{{ enrollment.semester?.name || 'Current Semester' }}</h2>
            <p class="text-sm text-slate-500">{{ enrollment.totalCredits || enrollment.courses?.reduce((sum, c) => sum + (c.credits || 0), 0) || 0 }} registered credits</p>
          </div>
          <span class="w-fit rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(enrollment.status)">{{ enrollment.status }}</span>
        </div>
        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          <div v-for="course in enrollment.courses || []" :key="course.id" class="rounded-lg border border-slate-100 bg-slate-50 p-4">
            <p class="text-xs font-bold uppercase tracking-wider text-blue-600">{{ course.code }}</p>
            <h3 class="font-semibold text-slate-900">{{ course.name }}</h3>
            <p class="mt-1 text-sm text-slate-500">{{ course.credits }} credits · {{ course.department?.name || 'General' }}</p>
          </div>
        </div>
        <div v-if="enrollment.status === 'PENDING'" class="mt-4 flex justify-end">
          <button @click="cancelEnrollment(enrollment)" class="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Cancel Request</button>
        </div>
      </div>
    </div>
  </div>
</template>
