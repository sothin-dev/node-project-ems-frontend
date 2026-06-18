<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import apiClient from '@/api/axios';

const availableCourses = ref([]);
const selectedCourses = ref([]);
const validationErrors = ref([]);
const isSubmitting = ref(false);
const submitSuccess = ref(false);

const totalCredits = computed(() => {
  return selectedCourses.value.reduce((sum, c) => sum + (c.credits || 0), 0);
});

onMounted(async () => {
  try {
    const res = await apiClient.get('/courses');
    availableCourses.value = res.data;
  } catch (err) {
    console.error(err);
  }
});

const toggleCourseSelection = async (course) => {
  const index = selectedCourses.value.findIndex(c => c.id === course.id);
  if (index > -1) {
    selectedCourses.value.splice(index, 1);
    validationErrors.value = [];
  } else {
    if (totalCredits.value + course.credits > 18) {
      alert("Credit limit cap conflict: Cannot exceed 18 total academic credits.");
      return;
    }
    selectedCourses.value.push(course);
    await validateSelection();
  }
};

const validateSelection = async () => {
  validationErrors.value = [];
  try {
    const courseIds = selectedCourses.value.map(c => c.id);
    const res = await apiClient.post('/enrollments/validate', { courseIds });
    if (!res.success) {
      validationErrors.value = res.message ? [res.message] : ["Conflict validation failure."];
    }
  } catch (err) {
    validationErrors.value = [err.message || "Schedule conflict detected between selected timeslots."];
  }
};

const submitEnrollment = async () => {
  if (totalCredits.value > 18 || validationErrors.value.length > 0) return;
  isSubmitting.value = true;
  try {
    await apiClient.post('/enrollments', { courseIds: selectedCourses.value.map(c => c.id) });
    submitSuccess.value = true;
    selectedCourses.value = [];
  } catch (err) {
    alert(err.message || "Enrollment processing failed.");
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-slate-900">Interactive Course Registration Matrix</h1>
      <div class="bg-white border rounded-xl px-4 py-2 text-sm font-semibold shadow-sm">
        Selected Credits: <span :class="{'text-red-600': totalCredits > 18, 'text-blue-600': totalCredits <= 18}">{{ totalCredits }}</span> / 18 Limit
      </div>
    </div>
    <div v-if="validationErrors.length > 0" class="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
      <p class="font-bold">Schedule Overlap / Conflict Notifications:</p>
      <ul class="list-disc pl-5 mt-1"><li v-for="err in validationErrors" :key="err">{{ err }}</li></ul>
    </div>
    <div v-if="submitSuccess" class="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm">
      Enrollment package transmitted successfully to the dynamic registry workflow queue.
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-4">
        <h2 class="text-lg font-bold text-slate-800">Available Curriculum Offerings</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="course in availableCourses" :key="course.id" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <span class="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-wider">{{ course.code }}</span>
              <h3 class="text-base font-bold text-slate-800 mt-2">{{ course.name }}</h3>
              <p class="text-xs text-slate-400 mt-1">Department: {{ course.department?.name }}</p>
            </div>
            <div class="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <span class="text-sm font-medium text-slate-600">{{ course.credits }} Credits</span>
              <button @click="toggleCourseSelection(course)" :class="selectedCourses.some(c => c.id === course.id) ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'" class="px-3 py-1.5 text-xs font-semibold rounded-xl transition-all">
                {{ selectedCourses.some(c => c.id === course.id) ? 'Remove Course' : 'Select Course' }}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit space-y-4">
        <h2 class="text-lg font-bold text-slate-800">Selection Manifest Summary</h2>
        <div v-if="selectedCourses.length === 0" class="text-sm text-slate-400">No courses staged for registration.</div>
        <div v-else class="space-y-3 divide-y divide-slate-100">
          <div v-for="c in selectedCourses" :key="c.id" class="pt-3 first:pt-0 flex justify-between items-center">
            <div>
              <p class="text-sm font-semibold text-slate-800">{{ c.name }}</p>
              <p class="text-xs text-slate-400">{{ c.code }} • {{ c.credits }} credits</p>
            </div>
          </div>
          <button @click="submitEnrollment" :disabled="isSubmitting || validationErrors.length > 0 || selectedCourses.length === 0" class="w-full bg-slate-900 text-white py-2.5 text-sm font-semibold rounded-xl disabled:opacity-50 transition-all">
            {{ isSubmitting ? 'Processing Transaction...' : 'Transmit Enrollment' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>