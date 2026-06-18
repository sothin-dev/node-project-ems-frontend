<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import type { Enrollment, Semester } from '@/types';
import { statusClass } from '@/utils/format';

const enrollments = ref<Enrollment[]>([]);
const semesters = ref<Semester[]>([]);
const loading = ref(false);
const errorMessage = ref('');
const statusFilter = ref('PENDING');
const semesterFilter = ref('');
const rejectionReasons = ref<Record<string, string>>({});

const fetchSemesters = async () => {
  const res: any = await apiClient.get('/semesters');
  semesters.value = res.data || [];
};

const fetchEnrollments = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const res: any = await apiClient.get('/enrollments', {
      params: {
        status: statusFilter.value || undefined,
        semester: semesterFilter.value || undefined
      }
    });
    enrollments.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load enrollments.';
  } finally {
    loading.value = false;
  }
};

const approveEnrollment = async (enrollment: Enrollment) => {
  if (!confirm(`Approve enrollment for ${enrollment.student?.name || 'student'}?`)) return;
  try {
    await apiClient.patch(`/enrollments/${enrollment.id}/approve`);
    await fetchEnrollments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Approval failed.';
  }
};

const rejectEnrollment = async (enrollment: Enrollment) => {
  const reason = rejectionReasons.value[enrollment.id] || '';
  if (!reason.trim()) {
    errorMessage.value = 'Please enter a rejection reason first.';
    return;
  }
  try {
    await apiClient.patch(`/enrollments/${enrollment.id}/reject`, { reason });
    await fetchEnrollments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Rejection failed.';
  }
};

watch([statusFilter, semesterFilter], fetchEnrollments);

onMounted(async () => {
  try {
    await fetchSemesters();
  } catch (err) {
    console.error(err);
  }
  await fetchEnrollments();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Enrollment Review</h1>
        <p class="text-sm text-slate-500">Approve or reject student course registration requests.</p>
      </div>
      <div class="flex flex-col gap-3 sm:flex-row">
        <select v-model="statusFilter" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
          <option value="">All status</option>
          <option>PENDING</option>
          <option>APPROVED</option>
          <option>REJECTED</option>
          <option>CANCELLED</option>
        </select>
        <select v-model="semesterFilter" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
          <option value="">All semesters</option>
          <option v-for="semester in semesters" :key="semester.id" :value="semester.id">{{ semester.name }}</option>
        </select>
      </div>
    </div>

    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="loading" class="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-400">Loading enrollment requests...</div>
    <div v-else-if="enrollments.length === 0" class="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-400">No enrollment requests found.</div>

    <div class="space-y-4">
      <div v-for="enrollment in enrollments" :key="enrollment.id" class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 class="font-bold text-slate-900">{{ enrollment.student?.name || 'Student' }}</h2>
            <p class="text-sm text-slate-500">{{ enrollment.student?.studentNumber }} · {{ enrollment.semester?.name || 'Current semester' }}</p>
          </div>
          <span class="w-fit rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(enrollment.status)">{{ enrollment.status }}</span>
        </div>
        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div v-for="course in enrollment.courses || []" :key="course.id" class="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <p class="text-xs font-bold uppercase text-blue-600">{{ course.code }}</p>
            <p class="font-semibold text-slate-800">{{ course.name }}</p>
            <p class="text-xs text-slate-500">{{ course.credits }} credits</p>
          </div>
        </div>
        <div class="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between" v-if="enrollment.status === 'PENDING'">
          <input v-model="rejectionReasons[enrollment.id]" placeholder="Reason for rejection..." class="rounded-lg border border-slate-300 px-3 py-2 text-sm lg:w-96" />
          <div class="flex gap-2">
            <button @click="rejectEnrollment(enrollment)" class="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Reject</button>
            <button @click="approveEnrollment(enrollment)" class="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700">Approve</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
