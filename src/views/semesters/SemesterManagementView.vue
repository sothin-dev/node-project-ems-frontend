<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import apiClient from '@/api/axios';
import type { Semester } from '@/types';
import { formatDate, statusClass } from '@/utils/format';

const semesters = ref<Semester[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const form = reactive<any>({
  id: '',
  name: '',
  year: new Date().getFullYear(),
  startDate: '',
  endDate: '',
  enrollmentStartDate: '',
  enrollmentEndDate: ''
});

const resetForm = () => Object.assign(form, { id: '', name: '', year: new Date().getFullYear(), startDate: '', endDate: '', enrollmentStartDate: '', enrollmentEndDate: '' });

const fetchSemesters = async () => {
  loading.value = true;
  try {
    const res: any = await apiClient.get('/semesters');
    semesters.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load semesters.';
  } finally {
    loading.value = false;
  }
};

const editSemester = (semester: Semester) => {
  Object.assign(form, {
    id: semester.id,
    name: semester.name,
    year: semester.year || new Date().getFullYear(),
    startDate: semester.startDate?.slice(0, 10) || '',
    endDate: semester.endDate?.slice(0, 10) || '',
    enrollmentStartDate: semester.enrollmentStartDate?.slice(0, 10) || '',
    enrollmentEndDate: semester.enrollmentEndDate?.slice(0, 10) || ''
  });
};

const saveSemester = async () => {
  saving.value = true;
  errorMessage.value = '';
  try {
    const payload = { ...form };
    delete payload.id;
    if (form.id) await apiClient.patch(`/semesters/${form.id}`, payload);
    else await apiClient.post('/semesters', payload);
    resetForm();
    await fetchSemesters();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to save semester.';
  } finally {
    saving.value = false;
  }
};

const changeStatus = async (semester: Semester, action: 'open' | 'close') => {
  if (!confirm(`${action === 'open' ? 'Open' : 'Close'} ${semester.name}?`)) return;
  try {
    await apiClient.patch(`/semesters/${semester.id}/${action}`);
    await fetchSemesters();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to update semester status.';
  }
};

onMounted(fetchSemesters);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Semester Management</h1>
      <p class="text-sm text-slate-500">Configure academic terms and control the active enrollment window.</p>
    </div>
    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[380px,1fr]">
      <form class="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveSemester">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-slate-900">{{ form.id ? 'Edit Semester' : 'New Semester' }}</h2>
          <button v-if="form.id" type="button" @click="resetForm" class="text-sm font-semibold text-blue-600">Clear</button>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-semibold text-slate-700">Name
            <input v-model="form.name" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">Year
            <input v-model="form.year" required type="number" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-semibold text-slate-700">Start
            <input v-model="form.startDate" type="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">End
            <input v-model="form.endDate" type="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-semibold text-slate-700">Enroll Opens
            <input v-model="form.enrollmentStartDate" type="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">Enroll Closes
            <input v-model="form.enrollmentEndDate" type="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
        </div>
        <button :disabled="saving" class="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{{ saving ? 'Saving...' : 'Save Semester' }}</button>
      </form>

      <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="min-w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th class="px-5 py-3">Semester</th>
                <th class="px-5 py-3">Dates</th>
                <th class="px-5 py-3">Enrollment</th>
                <th class="px-5 py-3">Status</th>
                <th class="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="loading"><td colspan="5" class="px-5 py-8 text-center text-slate-400">Loading semesters...</td></tr>
              <tr v-for="semester in semesters" :key="semester.id" class="hover:bg-slate-50">
                <td class="px-5 py-3 font-semibold text-slate-900">{{ semester.name }} <span class="text-slate-400">{{ semester.year }}</span></td>
                <td class="px-5 py-3">{{ formatDate(semester.startDate) }} - {{ formatDate(semester.endDate) }}</td>
                <td class="px-5 py-3">{{ formatDate(semester.enrollmentStartDate) }} - {{ formatDate(semester.enrollmentEndDate) }}</td>
                <td class="px-5 py-3"><span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(semester.status)">{{ semester.status }}</span></td>
                <td class="px-5 py-3 text-right">
                  <button @click="editSemester(semester)" class="mr-2 rounded-lg border px-3 py-1.5 text-xs font-semibold">Edit</button>
                  <button v-if="semester.status !== 'ACTIVE'" @click="changeStatus(semester, 'open')" class="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white">Open</button>
                  <button v-else @click="changeStatus(semester, 'close')" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">Close</button>
                </td>
              </tr>
              <tr v-if="!loading && semesters.length === 0"><td colspan="5" class="px-5 py-8 text-center text-slate-400">No semesters found.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
