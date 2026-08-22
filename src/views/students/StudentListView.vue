<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import apiClient from '@/api/axios';
import { studentName } from '@/utils/format';
import { Search, ChevronLeft, ChevronRight } from 'lucide-vue-next';

const students = ref<any[]>([]);
const totalItems = ref(0);
const currentPage = ref(1);
const itemsPerPage = ref(10);
const searchQuery = ref('');
const loading = ref(false);
const errorMessage = ref('');

const fetchStudents = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const res: any = await apiClient.get('/students', {
      params: { page: currentPage.value, limit: itemsPerPage.value, search: searchQuery.value }
    });
    students.value = res.data;
    totalItems.value = res.meta?.totalItems || res.data?.length || 0;
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load students.';
  } finally {
    loading.value = false;
  }
};

watch([currentPage, searchQuery], fetchStudents);
onMounted(fetchStudents);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Student Registry</h1>
        <p class="text-sm text-slate-500">Browse and search enrolled students.</p>
      </div>
      <div class="relative w-full sm:w-72">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><Search :size="16"/></span>
        <input type="text" v-model.lazy="searchQuery" placeholder="Search by name/number..." class="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm shadow-sm transition-colors focus:border-blue-500 focus:outline-none" />
      </div>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-500">
          <thead class="bg-slate-50 text-xs uppercase text-slate-700">
            <tr>
              <th class="px-6 py-4 font-semibold">Student ID</th>
              <th class="px-6 py-4 font-semibold">Full Name</th>
              <th class="px-6 py-4 font-semibold">Email</th>
              <th class="px-6 py-4 font-semibold">Department</th>
              <th class="px-6 py-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 bg-white">
            <tr v-if="loading"><td colspan="5" class="px-6 py-8 text-center text-slate-400 font-medium">Loading students...</td></tr>
            <tr v-else-if="students.length === 0"><td colspan="5" class="px-6 py-8 text-center text-slate-400">No students found.</td></tr>
            <tr v-for="student in students" :key="student.id" class="transition-colors hover:bg-slate-50">
              <td class="px-6 py-4 font-medium text-slate-900">{{ student.studentNumber }}</td>
              <td class="px-6 py-4 text-slate-700">{{ studentName(student) }}</td>
              <td class="px-6 py-4 text-slate-500">{{ student.user?.email || '-' }}</td>
              <td class="px-6 py-4">{{ student.department?.name || 'Unassigned' }}</td>
              <td class="px-6 py-4">
                <span :class="{'bg-green-100 text-green-800': student.status === 'ACTIVE', 'bg-amber-100 text-amber-800': student.status === 'SUSPENDED'}" class="rounded-full px-2.5 py-1 text-xs font-semibold">
                  {{ student.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex items-center justify-between border-t border-slate-200 px-4 py-3 sm:px-6">
        <div class="text-sm text-slate-700">Page <span class="font-medium">{{ currentPage }}</span></div>
        <div class="flex items-center gap-2">
          <button :disabled="currentPage === 1" @click="currentPage--" class="rounded-lg border border-slate-300 p-2 transition-colors hover:bg-slate-50 disabled:opacity-50"><ChevronLeft :size="16"/></button>
          <button :disabled="currentPage * itemsPerPage >= totalItems" @click="currentPage++" class="rounded-lg border border-slate-300 p-2 transition-colors hover:bg-slate-50 disabled:opacity-50"><ChevronRight :size="16"/></button>
        </div>
      </div>
    </div>
  </div>
</template>
