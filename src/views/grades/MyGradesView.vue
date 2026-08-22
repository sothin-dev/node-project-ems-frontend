<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import apiClient from '@/api/axios';
import type { Grade } from '@/types';

const grades = ref<Grade[]>([]);
const loading = ref(false);
const errorMessage = ref('');

const publishedGrades = computed(() => grades.value.filter((grade) => grade.isPublished !== false));

const fetchGrades = async () => {
  loading.value = true;
  try {
    const res: any = await apiClient.get('/grades');
    grades.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load grades.';
  } finally {
    loading.value = false;
  }
};

onMounted(fetchGrades);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-slate-900">My Grades</h1>
      <p class="text-sm text-slate-500">Published assessment results from your enrolled courses.</p>
    </div>
    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th class="px-5 py-3 font-semibold">Course</th>
              <th class="px-5 py-3 font-semibold">Assignment</th>
              <th class="px-5 py-3 font-semibold">Midterm</th>
              <th class="px-5 py-3 font-semibold">Final</th>
              <th class="px-5 py-3 font-semibold">Total</th>
              <th class="px-5 py-3 font-semibold">Grade</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="loading"><td colspan="6" class="px-5 py-8 text-center text-slate-400">Loading grades...</td></tr>
            <tr v-else-if="publishedGrades.length === 0"><td colspan="6" class="px-5 py-8 text-center text-slate-400">No published grades yet.</td></tr>
            <tr v-for="grade in publishedGrades" :key="grade.id" class="transition-colors hover:bg-slate-50">
              <td class="px-5 py-3">
                <p class="font-semibold text-slate-900">{{ grade.course?.name || '-' }}</p>
                <p class="text-xs text-slate-500">{{ grade.course?.code }}</p>
              </td>
              <td class="px-5 py-3">{{ grade.assignmentScore }}</td>
              <td class="px-5 py-3">{{ grade.midtermScore }}</td>
              <td class="px-5 py-3">{{ grade.finalScore }}</td>
              <td class="px-5 py-3 font-semibold text-slate-900">{{ grade.totalScore ?? '-' }}</td>
              <td class="px-5 py-3">
                <span class="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">{{ grade.letterGrade || '-' }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
