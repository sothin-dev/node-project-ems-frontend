<script setup lang="ts">
import { ref, onMounted, watch } from 'vue' // ignore react hint if text template, using vue setup 
import { ref as vueRef, onMounted as vueOnMounted, watch as vueWatch } from 'vue';
import apiClient from '@/api/axios';
import { Search, ChevronLeft, ChevronRight } from 'lucide-vue-next';

const students = vueRef([]);
const totalItems = vueRef(0);
const currentPage = vueRef(1);
const itemsPerPage = vueRef(10);
const searchQuery = vueRef('');
const loading = vueRef(false);

const fetchStudents = async () => {
  loading.value = true;
  try {
    const res = await apiClient.get('/students', {
      params: { page: currentPage.value, limit: itemsPerPage.value, search: searchQuery.value }
    });
    students.value = res.data;
    totalItems.value = res.meta?.totalItems || 0;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

vueWatch([currentPage, searchQuery], () => { fetchStudents(); });
vueOnMounted(() => { fetchStudents(); });
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h1 class="text-2xl font-bold text-slate-900">Student Registry Base</h1>
      <div class="relative w-full sm:w-72">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><Search :size="16"/></span>
        <input type="text" v-model.lazy="searchQuery" placeholder="Search by name/number..." class="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
      </div>
    </div>
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <table class="min-w-full divide-y divide-slate-200 text-left text-sm text-slate-500">
        <thead class="bg-slate-50 text-xs text-slate-700 uppercase tracking-wider">
          <tr>
            <th class="px-6 py-4 font-semibold">Student ID</th>
            <th class="px-6 py-4 font-semibold">Full Name</th>
            <th class="px-6 py-4 font-semibold">Department</th>
            <th class="px-6 py-4 font-semibold">Status Indicator</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 bg-white">
          <tr v-if="loading"><td colspan="4" class="py-8 text-center text-slate-400 font-medium">Retrieving student records...</td></tr>
          <tr v-else-if="students.length === 0"><td colspan="4" class="py-8 text-center text-slate-400">No student profiles found.</td></tr>
          <tr v-for="student in students" :key="student.id" class="hover:bg-slate-50/50 transition-colors">
            <td class="px-6 py-4 font-medium text-slate-900">{{ student.studentNumber }}</td>
            <td class="px-6 py-4 text-slate-700">{{ student.name }}</td>
            <td class="px-6 py-4">{{ student.department?.name || 'Unassigned' }}</td>
            <td class="px-6 py-4">
              <span :class="{'bg-green-100 text-green-800': student.status === 'ACTIVE', 'bg-amber-100 text-amber-800': student.status === 'SUSPENDED'}" class="px-2.5 py-1 text-xs font-semibold rounded-full">
                {{ student.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-slate-200 sm:px-6">
        <div class="text-sm text-slate-700">Page <span class="font-medium">{{ currentPage }}</span></div>
        <div class="flex items-center gap-2">
          <button :disabled="currentPage === 1" @click="currentPage--" class="p-2 border rounded-xl disabled:opacity-50 hover:bg-slate-50"><ChevronLeft :size="16"/></button>
          <button :disabled="currentPage * itemsPerPage >= totalItems" @click="currentPage++" class="p-2 border rounded-xl disabled:opacity-50 hover:bg-slate-50"><ChevronRight :size="16"/></button>
        </div>
      </div>
    </div>
  </div>
</template>