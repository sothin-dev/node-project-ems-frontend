<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import { formatDate } from '@/utils/format';
import { Search } from 'lucide-vue-next';

const logs = ref<any[]>([]);
const loading = ref(false);
const errorMessage = ref('');
const search = ref('');
const action = ref('');
const dateFrom = ref('');
const dateTo = ref('');

const fetchLogs = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const res: any = await apiClient.get('/activity-logs', {
      params: {
        search: search.value,
        action: action.value || undefined,
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined
      }
    });
    logs.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load activity logs.';
  } finally {
    loading.value = false;
  }
};

watch([search, action, dateFrom, dateTo], fetchLogs);
onMounted(fetchLogs);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Activity Logs</h1>
      <p class="text-sm text-slate-500">Audit trail for authentication, enrollment, grading, and data changes.</p>
    </div>
    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-[1fr,180px,160px,160px]">
        <div class="relative">
          <Search class="absolute left-3 top-2.5 text-slate-400" :size="16" />
          <input v-model.lazy="search" placeholder="Search logs..." class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        </div>
        <input v-model="action" placeholder="Action" class="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        <input v-model="dateFrom" type="date" class="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        <input v-model="dateTo" type="date" class="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th class="px-5 py-3 font-semibold">When</th>
              <th class="px-5 py-3 font-semibold">User</th>
              <th class="px-5 py-3 font-semibold">Action</th>
              <th class="px-5 py-3 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="loading"><td colspan="4" class="px-5 py-8 text-center text-slate-400">Loading logs...</td></tr>
            <tr v-else-if="logs.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-400">No logs found.</td></tr>
            <tr v-for="log in logs" :key="log.id" class="transition-colors hover:bg-slate-50">
              <td class="px-5 py-3">{{ formatDate(log.createdAt || log.timestamp) }}</td>
              <td class="px-5 py-3">{{ log.user?.email || log.userEmail || '-' }}</td>
              <td class="px-5 py-3 font-semibold text-slate-900">{{ log.action }}</td>
              <td class="px-5 py-3 text-slate-600">{{ log.description || log.details || log.entityType || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
