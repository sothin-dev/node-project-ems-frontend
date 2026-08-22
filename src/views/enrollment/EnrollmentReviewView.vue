<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import type { Enrollment, Semester } from '@/types';
import { statusClass, studentName } from '@/utils/format';
import AppModal from '@/components/ui/AppModal.vue';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

const enrollments = ref<Enrollment[]>([]);
const semesters = ref<Semester[]>([]);
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const statusFilter = ref('PENDING');
const semesterFilter = ref('');
const isApproveDialogOpen = ref(false);
const isRejectModalOpen = ref(false);
const isProcessing = ref(false);
const selectedEnrollment = ref<Enrollment | null>(null);
const rejectionReason = ref('');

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
        semesterId: semesterFilter.value || undefined
      }
    });
    enrollments.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load enrollments.';
  } finally {
    loading.value = false;
  }
};

const openApproveDialog = (enrollment: Enrollment) => {
  selectedEnrollment.value = enrollment;
  isApproveDialogOpen.value = true;
};

const confirmApprove = async () => {
  if (!selectedEnrollment.value) return;
  isProcessing.value = true;
  try {
    await apiClient.patch(`/enrollments/${selectedEnrollment.value.id}/approve`);
    successMessage.value = 'Enrollment approved successfully.';
    isApproveDialogOpen.value = false;
    selectedEnrollment.value = null;
    await fetchEnrollments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Approval failed.';
  } finally {
    isProcessing.value = false;
  }
};

const openRejectModal = (enrollment: Enrollment) => {
  selectedEnrollment.value = enrollment;
  rejectionReason.value = '';
  isRejectModalOpen.value = true;
};

const confirmReject = async () => {
  if (!selectedEnrollment.value || !rejectionReason.value.trim()) {
    errorMessage.value = 'Please enter a rejection reason.';
    return;
  }
  isProcessing.value = true;
  try {
    await apiClient.patch(`/enrollments/${selectedEnrollment.value.id}/reject`, { reason: rejectionReason.value });
    successMessage.value = 'Enrollment rejected successfully.';
    isRejectModalOpen.value = false;
    selectedEnrollment.value = null;
    rejectionReason.value = '';
    await fetchEnrollments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Rejection failed.';
  } finally {
    isProcessing.value = false;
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
        <select v-model="statusFilter" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
          <option value="">All status</option>
          <option>PENDING</option>
          <option>APPROVED</option>
          <option>REJECTED</option>
          <option>CANCELLED</option>
        </select>
        <select v-model="semesterFilter" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
          <option value="">All semesters</option>
          <option v-for="semester in semesters" :key="semester.id" :value="semester.id">{{ semester.name }}</option>
        </select>
      </div>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>
    <div v-if="loading" class="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-400">Loading enrollment requests...</div>
    <div v-else-if="enrollments.length === 0" class="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-400">No enrollment requests found.</div>

    <div v-if="!loading && enrollments.length > 0" class="space-y-4">
      <div v-for="enrollment in enrollments" :key="enrollment.id" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <div class="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 class="font-bold text-slate-900">{{ studentName(enrollment.student) || 'Student' }}</h2>
            <p class="text-sm text-slate-500">{{ enrollment.student?.studentNumber }} · {{ enrollment.semester?.name || 'Current semester' }}</p>
          </div>
          <span class="w-fit rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(enrollment.status)">{{ enrollment.status }}</span>
        </div>
        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div v-for="course in enrollment.enrollmentCourses?.map(ec => ec.course) || []" :key="course.id" class="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <p class="text-xs font-bold uppercase text-blue-600">{{ course.code }}</p>
            <p class="font-semibold text-slate-800">{{ course.name }}</p>
            <p class="text-xs text-slate-500">{{ course.credits }} credits</p>
          </div>
        </div>
        <div v-if="enrollment.status === 'PENDING'" class="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div class="lg:w-96">
            <input v-model="rejectionReason" placeholder="Reason for rejection..." class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </div>
          <div class="flex gap-2">
            <button @click="openRejectModal(enrollment)" :disabled="!rejectionReason.trim()" class="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50">Reject</button>
            <button @click="openApproveDialog(enrollment)" class="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-700">Approve</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Approve Confirmation Dialog -->
    <AppConfirmDialog
      :open="isApproveDialogOpen"
      title="Approve Enrollment"
      :message="selectedEnrollment ? `Are you sure you want to approve enrollment for ${studentName(selectedEnrollment.student) || 'student'}?` : ''"
      confirm-text="Approve"
      type="info"
      :loading="isProcessing"
      @confirm="confirmApprove"
      @cancel="isApproveDialogOpen = false"
    />

    <!-- Reject Modal with Reason -->
    <AppModal :open="isRejectModalOpen" title="Reject Enrollment" @close="isRejectModalOpen = false">
      <div class="space-y-4">
        <p class="text-sm text-slate-600">
          Are you sure you want to reject enrollment for {{ studentName(selectedEnrollment?.student) || 'this student' }}?
        </p>
        <label class="block text-sm font-semibold text-slate-700">
          Rejection Reason
          <textarea
            v-model="rejectionReason"
            rows="3"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none"
            placeholder="Enter the reason for rejection..."
          ></textarea>
        </label>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" @click="isRejectModalOpen = false" :disabled="isProcessing" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          <button
            type="button"
            :disabled="isProcessing || !rejectionReason.trim()"
            @click="confirmReject"
            class="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            <span v-if="isProcessing" class="inline-flex items-center gap-2">
              <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Processing...
            </span>
            <span v-else>Reject Enrollment</span>
          </button>
        </div>
      </div>
    </AppModal>
  </div>
</template>
