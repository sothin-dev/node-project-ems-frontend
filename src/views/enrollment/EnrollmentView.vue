<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import apiClient from '@/api/axios';
import { useAuthStore } from '@/stores/auth';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

const authStore = useAuthStore();

const availableCourses = ref([]);
const selectedCourses = ref([]);
const validationErrors = ref([]);
const isSubmitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const isSubmitDialogOpen = ref(false);
const isProcessing = ref(false);

const totalCredits = computed(() => {
  return selectedCourses.value.reduce((sum, c) => sum + (c.credits || 0), 0);
});

onMounted(async () => {
  try {
    const res = await apiClient.get('/courses');
    availableCourses.value = res.data;
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load courses.';
  }
});

const toggleCourseSelection = async (course) => {
  const index = selectedCourses.value.findIndex(c => c.id === course.id);
  if (index > -1) {
    selectedCourses.value.splice(index, 1);
    validationErrors.value = [];
  } else {
    if (totalCredits.value + course.credits > 18) {
      errorMessage.value = 'Credit limit exceeded: Cannot exceed 18 total academic credits.';
      return;
    }
    selectedCourses.value.push(course);
    await validateSelection();
  }
};

const validateSelection = async () => {
  validationErrors.value = [];
  errorMessage.value = '';
  try {
    const courseIds = selectedCourses.value.map(c => c.id);
    const res = await apiClient.post('/enrollments/validate', {
      courseIds,
      semesterId: authStore.activeSemester?.id
    });
    if (!res.success) {
      validationErrors.value = res.message ? [res.message] : ['Conflict validation failure.'];
    }
  } catch (err: any) {
    validationErrors.value = [err.message || 'Schedule conflict detected between selected timeslots.'];
  }
};

const openSubmitDialog = () => {
  if (totalCredits.value > 18 || validationErrors.value.length > 0 || selectedCourses.value.length === 0) return;
  isSubmitDialogOpen.value = true;
};

const confirmSubmit = async () => {
  if (totalCredits.value > 18 || validationErrors.value.length > 0) return;
  isProcessing.value = true;
  try {
    await apiClient.post('/enrollments', {
      courseIds: selectedCourses.value.map(c => c.id),
      semesterId: authStore.activeSemester?.id
    });
    successMessage.value = 'Enrollment submitted successfully.';
    selectedCourses.value = [];
    validationErrors.value = [];
    errorMessage.value = '';
    isSubmitDialogOpen.value = false;
  } catch (err: any) {
    errorMessage.value = err.message || 'Enrollment processing failed.';
  } finally {
    isProcessing.value = false;
  }
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Course Registration</h1>
        <p class="text-sm text-slate-500">Select courses for the current semester.</p>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm">
        Selected Credits: <span :class="{'text-red-600': totalCredits > 18, 'text-blue-600': totalCredits <= 18}">{{ totalCredits }}</span> / 18 Limit
      </div>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="validationErrors.length > 0" class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p class="font-bold">Schedule Conflict Notifications:</p>
      <ul class="list-disc pl-5 mt-1"><li v-for="err in validationErrors" :key="err">{{ err }}</li></ul>
    </div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div class="lg:col-span-2 space-y-4">
        <h2 class="text-lg font-bold text-slate-800">Available Courses</h2>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div v-for="course in availableCourses" :key="course.id" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
            <div class="flex flex-col justify-between gap-4">
              <div>
                <span class="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 uppercase tracking-wider">{{ course.code }}</span>
                <h3 class="mt-2 text-base font-bold text-slate-800">{{ course.name }}</h3>
                <p class="mt-1 text-xs text-slate-400">Department: {{ course.department?.name }}</p>
              </div>
              <div class="flex items-center justify-between border-t border-slate-100 pt-4">
                <span class="text-sm font-medium text-slate-600">{{ course.credits }} Credits</span>
                <button @click="toggleCourseSelection(course)" :class="selectedCourses.some(c => c.id === course.id) ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'" class="rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors">
                  {{ selectedCourses.some(c => c.id === course.id) ? 'Remove Course' : 'Select Course' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="mb-4 text-lg font-bold text-slate-800">Selection Summary</h2>
        <div v-if="selectedCourses.length === 0" class="text-sm text-slate-400">No courses selected for registration.</div>
        <div v-else class="space-y-3">
          <div v-for="c in selectedCourses" :key="c.id" class="flex items-center justify-between border-b border-slate-100 pb-3 first:border-b-0 first:pt-0">
            <div>
              <p class="text-sm font-semibold text-slate-800">{{ c.name }}</p>
              <p class="text-xs text-slate-400">{{ c.code }} • {{ c.credits }} credits</p>
            </div>
          </div>
          <button @click="openSubmitDialog" :disabled="totalCredits > 18 || validationErrors.length > 0 || selectedCourses.length === 0" class="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50">
            Submit Enrollment
          </button>
        </div>
      </div>
    </div>

    <!-- Submit Enrollment Confirmation Dialog -->
    <AppConfirmDialog
      :open="isSubmitDialogOpen"
      title="Submit Enrollment"
      :message="`Are you sure you want to submit your enrollment for ${totalCredits} credits?`"
      confirm-text="Submit"
      type="info"
      :loading="isProcessing"
      @confirm="confirmSubmit"
      @cancel="isSubmitDialogOpen = false"
    />
  </div>
</template>
