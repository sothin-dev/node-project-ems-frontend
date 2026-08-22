<script setup lang="ts">
import { onMounted, ref } from 'vue';
import apiClient from '@/api/axios';
import type { Enrollment } from '@/types';
import { statusClass } from '@/utils/format';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

const enrollments = ref<Enrollment[]>([]);
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const isCancelDialogOpen = ref(false);
const isProcessing = ref(false);
const selectedEnrollment = ref<Enrollment | null>(null);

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

const openCancelDialog = (enrollment: Enrollment) => {
  selectedEnrollment.value = enrollment;
  isCancelDialogOpen.value = true;
};

const confirmCancel = async () => {
  if (!selectedEnrollment.value) return;
  isProcessing.value = true;
  try {
    await apiClient.patch(`/enrollments/${selectedEnrollment.value.id}/cancel`);
    successMessage.value = 'Enrollment cancelled successfully.';
    isCancelDialogOpen.value = false;
    selectedEnrollment.value = null;
    await fetchMyCourses();
  } catch (err: any) {
    errorMessage.value = err.message || 'Cancellation failed.';
  } finally {
    isProcessing.value = false;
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
    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>
    <div v-if="loading" class="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-400">Loading your courses...</div>
    <div v-else-if="enrollments.length === 0" class="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-400">No enrollments found.</div>

    <div v-if="!loading && enrollments.length > 0" class="space-y-4">
      <div v-for="enrollment in enrollments" :key="enrollment.id" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <div class="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 class="font-bold text-slate-900">{{ enrollment.semester?.name || 'Current Semester' }}</h2>
            <p class="text-sm text-slate-500">
              {{ enrollment.totalCredits || enrollment.enrollmentCourses?.map(ec => ec.course)?.reduce((sum, c) => sum + (c.credits || 0), 0) || 0 }} registered credits
            </p>
          </div>
          <span class="w-fit rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(enrollment.status)">{{ enrollment.status }}</span>
        </div>
        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          <div v-for="course in enrollment.enrollmentCourses?.map(ec => ec.course) || []" :key="course.id" class="rounded-lg border border-slate-100 bg-slate-50 p-4">
            <p class="text-xs font-bold uppercase tracking-wider text-blue-600">{{ course.code }}</p>
            <h3 class="font-semibold text-slate-900">{{ course.name }}</h3>
            <p class="mt-1 text-sm text-slate-500">{{ course.credits }} credits · {{ course.department?.name || 'General' }}</p>
          </div>
        </div>
        <div v-if="enrollment.status === 'PENDING'" class="mt-4 flex justify-end">
          <button @click="openCancelDialog(enrollment)" class="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50">Cancel Request</button>
        </div>
      </div>
    </div>

    <!-- Cancel Enrollment Confirmation Dialog -->
    <AppConfirmDialog
      :open="isCancelDialogOpen"
      title="Cancel Enrollment"
      :message="selectedEnrollment ? `Are you sure you want to cancel your enrollment request for ${selectedEnrollment.semester?.name || 'this semester'}? This action cannot be undone.` : ''"
      confirm-text="Cancel Enrollment"
      type="danger"
      :loading="isProcessing"
      @confirm="confirmCancel"
      @cancel="isCancelDialogOpen = false"
    />
  </div>
</template>
