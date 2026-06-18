<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/axios';

const courses = ref([]);
const selectedCourseId = ref('');
const studentsGrades = ref([]);
const loading = ref(false);

onMounted(async () => {
  try {
    const res = await apiClient.get('/courses');
    courses.value = res.data;
  } catch (err) {
    console.error(err);
  }
});

const fetchCourseGrades = async () => {
  if (!selectedCourseId.value) return;
  loading.value = true;
  try {
    const res = await apiClient.get(`/grades/course/${selectedCourseId.value}`);
    studentsGrades.value = res.data;
  } catch (err) {
    console.error(err);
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
    alert("Grade metric recorded successfully.");
  } catch (err) {
    alert("Failed to sync structural scores.");
  }
};

const publishGrades = async (gradeId) => {
  try {
    await apiClient.patch(`/grades/${gradeId}/publish`);
    alert("Grades successfully published to student portal directory views.");
    await fetchCourseGrades();
  } catch (err) {
    alert("Publication command rejected.");
  }
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h1 class="text-2xl font-bold text-slate-900">Grade Assessment Matrix Workbench</h1>
      <select v-model="selectedCourseId" @change="fetchCourseGrades" class="bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
        <option value="">Select Target Course Context...</option>
        <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }} [{{ c.code }}]</option>
      </select>
    </div>
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <table class="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-500">
        <thead class="bg-slate-50 text-xs text-slate-700 uppercase tracking-wider">
          <tr>
            <th class="px-6 py-4 font-semibold">Student Name</th>
            <th class="px-6 py-4 font-semibold">Assignment (0-100)</th>
            <th class="px-6 py-4 font-semibold">Midterm (0-100)</th>
            <th class="px-6 py-4 font-semibold">Final Exam (0-100)</th>
            <th class="px-6 py-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 bg-white">
          <tr v-if="loading"><td colspan="5" class="py-8 text-center text-slate-400 font-medium">Syncing roster metrics...</td></tr>
          <tr v-else-if="studentsGrades.length === 0"><td colspan="5" class="py-8 text-center text-slate-400">Select an active course context to edit grades.</td></tr>
          <tr v-for="g in studentsGrades" :key="g.id" class="hover:bg-slate-50/50 transition-colors">
            <td class="px-6 py-4 font-medium text-slate-900">{{ g.student?.name }}</td>
            <td class="px-6 py-4"><input type="number" v-model="g.assignmentScore" min="0" max="100" class="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-center" /></td>
            <td class="px-6 py-4"><input type="number" v-model="g.midtermScore" min="0" max="100" class="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-center" /></td>
            <td class="px-6 py-4"><input type="number" v-model="g.finalScore" min="0" max="100" class="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-center" /></td>
            <td class="px-6 py-4 flex items-center gap-2">
              <button @click="updateStudentScore(g)" class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all">Save Matrix</button>
              <button v-if="!g.isPublished" @click="publishGrades(g.id)" class="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all">Publish</button>
              <span v-else class="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-md uppercase">Published</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>