<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/axios';
import { studentName } from '@/utils/format';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

const courses = ref([]);
const selectedCourseId = ref('');
const studentsGrades = ref([]);
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const isPublishDialogOpen = ref(false);
const isProcessing = ref(false);
const selectedGradeId = ref('');

onMounted(async () => {
  try {
    const res = await apiClient.get('/courses');
    courses.value = res.data;
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load courses.';
  }
});

const fetchCourseGrades = async () => {
  if (!selectedCourseId.value) return;
  loading.value = true;
  try {
    const res = await apiClient.get(`/grades/course/${selectedCourseId.value}`);
    studentsGrades.value = res.data;
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load grades.';
  } finally {
    loading.value = false;
  }
};

const updateStudentScore = async (gradeRecord) => {
  try {
    await apiClient.patch(`/grades/${gradeRecord.id}`, {
      assignmentScore: gradeRecord.assignmentScore,
      midtermScore: gradeRecord.midtermScore,
      finalScore: gradeRecord.finalScore
    });
    successMessage.value = 'Grade saved successfully.';
    await fetchCourseGrades();
  } catch (err: any) {
    errorMessage.value = err.message || 'Failed to save grade.';
  }
};

const openPublishDialog = (gradeId: string) => {
  selectedGradeId.value = gradeId;
  isPublishDialogOpen.value = true;
};

const confirmPublish = async () => {
  if (!selectedGradeId.value) return;
  isProcessing.value = true;
  try {
    await apiClient.patch(`/grades/${selectedGradeId.value}/publish`);
    successMessage.value = 'Grade published successfully.';
    isPublishDialogOpen.value = false;
    selectedGradeId.value = '';
    await fetchCourseGrades();
  } catch (err: any) {
    errorMessage.value = err.message || 'Failed to publish grade.';
  } finally {
    isProcessing.value = false;
  }
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h1 class="text-2xl font-bold text-slate-900">Grade Assessment Matrix</h1>
      <select v-model="selectedCourseId" @change="fetchCourseGrades" class="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
        <option value="">Select Course Context...</option>
        <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }} [{{ c.code }}]</option>
      </select>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-500">
        <thead class="bg-slate-50 text-xs uppercase text-slate-700">
          <tr>
            <th class="px-6 py-4 font-semibold">Student Name</th>
            <th class="px-6 py-4 font-semibold">Assignment (0-100)</th>
            <th class="px-6 py-4 font-semibold">Midterm (0-100)</th>
            <th class="px-6 py-4 font-semibold">Final Exam (0-100)</th>
            <th class="px-6 py-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 bg-white">
          <tr v-if="loading"><td colspan="5" class="px-6 py-8 text-center text-slate-400 font-medium">Syncing roster metrics...</td></tr>
          <tr v-else-if="!selectedCourseId"><td colspan="5" class="px-6 py-8 text-center text-slate-400">Select a course context to edit grades.</td></tr>
          <tr v-else-if="studentsGrades.length === 0"><td colspan="5" class="px-6 py-8 text-center text-slate-400">No students enrolled in this course.</td></tr>
          <tr v-for="g in studentsGrades" :key="g.id" class="transition-colors hover:bg-slate-50">
            <td class="px-6 py-4 font-medium text-slate-900">{{ g.student?.name }}</td>
            <td class="px-6 py-4"><input type="number" v-model="g.assignmentScore" min="0" max="100" class="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-center transition-colors focus:border-blue-500 focus:outline-none" /></td>
            <td class="px-6 py-4"><input type="number" v-model="g.midtermScore" min="0" max="100" class="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-center transition-colors focus:border-blue-500 focus:outline-none" /></td>
            <td class="px-6 py-4"><input type="number" v-model="g.finalScore" min="0" max="100" class="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-center transition-colors focus:border-blue-500 focus:outline-none" /></td>
            <td class="px-6 py-4 flex items-center gap-2">
              <button @click="updateStudentScore(g)" class="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700">Save</button>
              <button v-if="!g.isPublished" @click="openPublishDialog(g.id)" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800">Publish</button>
              <span v-else class="rounded-md bg-green-50 px-2 py-1 text-xs font-semibold text-green-600 uppercase">Published</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Publish Confirmation Dialog -->
    <AppConfirmDialog
      :open="isPublishDialogOpen"
      title="Publish Grade"
      message="Are you sure you want to publish this grade? Published grades will be visible to students."
      confirm-text="Publish"
      type="info"
      :loading="isProcessing"
      @confirm="confirmPublish"
      @cancel="isPublishDialogOpen = false"
    />
  </div>
</template>
