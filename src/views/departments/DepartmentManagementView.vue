<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import apiClient from '@/api/axios';
import type { Department } from '@/types';
import { Building2, Plus } from 'lucide-vue-next';
import AppModal from '@/components/ui/AppModal.vue';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

const departments = ref<Department[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const isModalOpen = ref(false);
const isDeleteDialogOpen = ref(false);
const isProcessing = ref(false);
const selectedDepartment = ref<Department | null>(null);

const form = reactive({ id: '', name: '', code: '' });

const resetForm = () => Object.assign(form, { id: '', name: '', code: '' });

const openCreateModal = () => {
  resetForm();
  isModalOpen.value = true;
};

const openEditModal = (department: Department) => {
  Object.assign(form, { id: department.id, name: department.name, code: department.code || '' });
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
};

const fetchDepartments = async () => {
  loading.value = true;
  try {
    const res: any = await apiClient.get('/departments');
    departments.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load departments.';
  } finally {
    loading.value = false;
  }
};

const saveDepartment = async () => {
  saving.value = true;
  errorMessage.value = '';
  try {
    const payload = { name: form.name, code: form.code };
    if (form.id) await apiClient.patch(`/departments/${form.id}`, payload);
    else await apiClient.post('/departments', payload);
    successMessage.value = form.id ? 'Department updated successfully.' : 'Department created successfully.';
    closeModal();
    resetForm();
    await fetchDepartments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to save department.';
  } finally {
    saving.value = false;
  }
};

const openDeleteDialog = (department: Department) => {
  selectedDepartment.value = department;
  isDeleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!selectedDepartment.value) return;
  isProcessing.value = true;
  try {
    await apiClient.delete(`/departments/${selectedDepartment.value.id}`);
    successMessage.value = 'Department deleted successfully.';
    isDeleteDialogOpen.value = false;
    selectedDepartment.value = null;
    await fetchDepartments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Department cannot be deleted.';
  } finally {
    isProcessing.value = false;
  }
};

onMounted(fetchDepartments);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Departments</h1>
        <p class="text-sm text-slate-500">Maintain academic departments used by students, teachers, and courses.</p>
      </div>
      <button @click="openCreateModal" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
        <Plus :size="16" /> New Department
      </button>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div v-if="loading" class="rounded-xl border border-slate-200 bg-white p-6 text-slate-400">Loading departments...</div>
      <div v-for="department in departments" :key="department.id" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div class="flex gap-3">
            <div class="rounded-lg bg-blue-50 p-2 text-blue-600"><Building2 :size="20" /></div>
            <div>
              <h3 class="font-bold text-slate-900">{{ department.name }}</h3>
              <p class="text-sm text-slate-500">{{ department.code }}</p>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
          <div>
            <p class="text-slate-400">Courses</p>
            <p class="font-bold text-slate-800">{{ department.coursesCount || 0 }}</p>
          </div>
          <div>
            <p class="text-slate-400">Teachers</p>
            <p class="font-bold text-slate-800">{{ department.teachersCount || 0 }}</p>
          </div>
        </div>
        <div class="mt-4 flex gap-2">
          <button @click="openEditModal(department)" class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold transition-colors hover:bg-slate-50">Edit</button>
          <button @click="openDeleteDialog(department)" class="flex-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50">Delete</button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Department Modal -->
    <AppModal :open="isModalOpen" :title="form.id ? 'Edit Department' : 'New Department'" @close="closeModal">
      <form @submit.prevent="saveDepartment" class="space-y-4">
        <label class="block text-sm font-semibold text-slate-700">Name
          <input v-model="form.name" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        </label>
        <label class="block text-sm font-semibold text-slate-700">Code
          <input v-model="form.code" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase transition-colors focus:border-blue-500 focus:outline-none" />
        </label>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" @click="closeModal" :disabled="saving" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          <button type="submit" :disabled="saving" class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50">
            <span v-if="saving" class="inline-flex items-center gap-2">
              <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Saving...
            </span>
            <span v-else>{{ form.id ? 'Update Department' : 'Create Department' }}</span>
          </button>
        </div>
      </form>
    </AppModal>

    <!-- Delete Confirmation Dialog -->
    <AppConfirmDialog
      :open="isDeleteDialogOpen"
      title="Delete Department"
      :message="selectedDepartment ? 'Are you sure you want to delete ' + selectedDepartment.name + '? This action cannot be undone.' : ''"
      confirm-text="Delete"
      type="danger"
      :loading="isProcessing"
      @confirm="confirmDelete"
      @cancel="isDeleteDialogOpen = false"
    />
  </div>
</template>
