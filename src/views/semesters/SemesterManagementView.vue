<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import apiClient from '@/api/axios';
import type { Semester } from '@/types';
import { formatDate, statusClass } from '@/utils/format';
import AppModal from '@/components/ui/AppModal.vue';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

const semesters = ref<Semester[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const isModalOpen = ref(false);
const isStatusDialogOpen = ref(false);
const isProcessing = ref(false);
const selectedSemester = ref<Semester | null>(null);

const form = reactive<any>({
  id: '',
  name: '',
  year: new Date().getFullYear(),
  startDate: '',
  endDate: '',
});

const resetForm = () => Object.assign(form, { id: '', name: '', year: new Date().getFullYear(), startDate: '', endDate: '' });

const openCreateModal = () => {
  resetForm();
  isModalOpen.value = true;
};

const openEditModal = (semester: Semester) => {
  Object.assign(form, {
    id: semester.id,
    name: semester.name,
    year: semester.year || new Date().getFullYear(),
    startDate: semester.startDate?.slice(0, 10) || '',
    endDate: semester.endDate?.slice(0, 10) || '',
  });
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
};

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

const saveSemester = async () => {
  saving.value = true;
  errorMessage.value = '';
  try {
    const payload: any = {
      name: form.name,
      year: form.year,
      start_date: form.startDate,
      end_date: form.endDate,
    };
    if (form.id) await apiClient.patch(`/semesters/${form.id}`, payload);
    else await apiClient.post('/semesters', payload);
    successMessage.value = form.id ? 'Semester updated successfully.' : 'Semester created successfully.';
    closeModal();
    resetForm();
    await fetchSemesters();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to save semester.';
  } finally {
    saving.value = false;
  }
};

const openStatusDialog = (semester: Semester, action: 'open' | 'close') => {
  selectedSemester.value = { ...semester, _action: action } as any;
  isStatusDialogOpen.value = true;
};

const confirmStatusChange = async () => {
  if (!selectedSemester.value) return;
  isProcessing.value = true;
  try {
    const action = (selectedSemester.value as any)._action as 'open' | 'close';
    await apiClient.patch(`/semesters/${selectedSemester.value.id}/${action}`);
    successMessage.value = `Semester ${action === 'open' ? 'opened' : 'closed'} successfully.`;
    isStatusDialogOpen.value = false;
    selectedSemester.value = null;
    await fetchSemesters();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to update semester status.';
  } finally {
    isProcessing.value = false;
  }
};

onMounted(fetchSemesters);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Semester Management</h1>
        <p class="text-sm text-slate-500">Configure academic terms and control the active enrollment window.</p>
      </div>
      <button @click="openCreateModal" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
        <Plus :size="16" /> New Semester
      </button>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th class="px-5 py-3 font-semibold">Semester</th>
              <th class="px-5 py-3 font-semibold">Dates</th>
              <th class="px-5 py-3 font-semibold">Status</th>
              <th class="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="loading"><td colspan="4" class="px-5 py-8 text-center text-slate-400">Loading semesters...</td></tr>
            <tr v-for="semester in semesters" :key="semester.id" class="transition-colors hover:bg-slate-50">
              <td class="px-5 py-3 font-semibold text-slate-900">{{ semester.name }} <span class="text-slate-400">{{ semester.year }}</span></td>
              <td class="px-5 py-3">{{ formatDate(semester.startDate) }} - {{ formatDate(semester.endDate) }}</td>
              <td class="px-5 py-3"><span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(semester.status)">{{ semester.status }}</span></td>
              <td class="px-5 py-3 text-right">
                <button @click="openEditModal(semester)" class="mr-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-slate-50">Edit</button>
                <button v-if="semester.status !== 'ACTIVE'" @click="openStatusDialog(semester, 'open')" class="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-green-700">Open</button>
                <button v-else @click="openStatusDialog(semester, 'close')" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800">Close</button>
              </td>
            </tr>
            <tr v-if="!loading && semesters.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-400">No semesters found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create/Edit Semester Modal -->
    <AppModal :open="isModalOpen" :title="form.id ? 'Edit Semester' : 'New Semester'" @close="closeModal">
      <form @submit.prevent="saveSemester" class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-semibold text-slate-700">Name
            <input v-model="form.name" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">Year
            <input v-model="form.year" required type="number" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-semibold text-slate-700">Start
            <input v-model="form.startDate" type="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">End
            <input v-model="form.endDate" type="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
        </div>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" @click="closeModal" :disabled="saving" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          <button type="submit" :disabled="saving" class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50">
            <span v-if="saving" class="inline-flex items-center gap-2">
              <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Saving...
            </span>
            <span v-else>{{ form.id ? 'Update Semester' : 'Create Semester' }}</span>
          </button>
        </div>
      </form>
    </AppModal>

    <!-- Status Change Confirmation Dialog -->
    <AppConfirmDialog
      :open="isStatusDialogOpen"
      :title="(selectedSemester as any)?._action === 'open' ? 'Open Enrollment' : 'Close Enrollment'"
      :message="selectedSemester ? `Are you sure you want to ${(selectedSemester as any)._action === 'open' ? 'open' : 'close'} enrollment for ${selectedSemester.name}?` : ''"
      :confirm-text="(selectedSemester as any)?._action === 'open' ? 'Open' : 'Close'"
      :type="(selectedSemester as any)?._action === 'open' ? 'info' : 'danger'"
      :loading="isProcessing"
      @confirm="confirmStatusChange"
      @cancel="isStatusDialogOpen = false"
    />
  </div>
</template>
