<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import apiClient from '@/api/axios';
import type { Department } from '@/types';
import { Building2, Plus } from 'lucide-vue-next';

const departments = ref<Department[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const form = reactive({ id: '', name: '', code: '' });

const resetForm = () => Object.assign(form, { id: '', name: '', code: '' });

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

const editDepartment = (department: Department) => {
  Object.assign(form, { id: department.id, name: department.name, code: department.code || '' });
};

const saveDepartment = async () => {
  saving.value = true;
  errorMessage.value = '';
  try {
    const payload = { name: form.name, code: form.code };
    if (form.id) await apiClient.patch(`/departments/${form.id}`, payload);
    else await apiClient.post('/departments', payload);
    resetForm();
    await fetchDepartments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to save department.';
  } finally {
    saving.value = false;
  }
};

const deleteDepartment = async (department: Department) => {
  if (!confirm(`Delete ${department.name}?`)) return;
  try {
    await apiClient.delete(`/departments/${department.id}`);
    await fetchDepartments();
  } catch (err: any) {
    errorMessage.value = err.message || 'Department cannot be deleted.';
  }
};

onMounted(fetchDepartments);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Departments</h1>
      <p class="text-sm text-slate-500">Maintain academic departments used by students, teachers, and courses.</p>
    </div>
    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-[340px,1fr]">
      <form class="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveDepartment">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-slate-900">{{ form.id ? 'Edit Department' : 'New Department' }}</h2>
          <button v-if="form.id" type="button" @click="resetForm" class="text-sm font-semibold text-blue-600">Clear</button>
        </div>
        <label class="block text-sm font-semibold text-slate-700">Name
          <input v-model="form.name" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </label>
        <label class="block text-sm font-semibold text-slate-700">Code
          <input v-model="form.code" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase" />
        </label>
        <button :disabled="saving" class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
          <Plus :size="16" /> {{ saving ? 'Saving...' : 'Save Department' }}
        </button>
      </form>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div v-if="loading" class="rounded-lg border border-slate-200 bg-white p-6 text-slate-400">Loading departments...</div>
        <div v-for="department in departments" :key="department.id" class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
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
            <button @click="editDepartment(department)" class="flex-1 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50">Edit</button>
            <button @click="deleteDepartment(department)" class="flex-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Delete</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
