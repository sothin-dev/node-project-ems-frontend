<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import type { User } from '@/types';
import { Plus, RefreshCw, Search } from 'lucide-vue-next';

const users = ref<User[]>([]);
const totalItems = ref(0);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const currentPage = ref(1);
const search = ref('');
const roleFilter = ref('');
const statusFilter = ref('');

const form = reactive<any>({
  id: '',
  email: '',
  password: '',
  role: 'STUDENT',
  isActive: true
});

const resetForm = () => {
  Object.assign(form, { id: '', email: '', password: '', role: 'STUDENT', isActive: true });
};

const fetchUsers = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const res: any = await apiClient.get('/users', {
      params: {
        page: currentPage.value,
        limit: 10,
        search: search.value,
        role: roleFilter.value || undefined,
        is_active: statusFilter.value || undefined
      }
    });
    users.value = res.data || [];
    totalItems.value = res.meta?.totalItems || users.value.length;
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load users.';
  } finally {
    loading.value = false;
  }
};

const editUser = (user: User) => {
  Object.assign(form, {
    id: user.id,
    email: user.email,
    password: '',
    role: user.role,
    isActive: user.isActive ?? user.is_active ?? true
  });
};

const saveUser = async () => {
  saving.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    const payload: any = { email: form.email, role: form.role, isActive: form.isActive };
    if (!form.id && form.password) payload.password = form.password;
    if (form.id) await apiClient.patch(`/users/${form.id}`, payload);
    else await apiClient.post('/users', payload);
    successMessage.value = form.id ? 'User updated successfully.' : 'User created successfully.';
    resetForm();
    await fetchUsers();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to save user.';
  } finally {
    saving.value = false;
  }
};

const toggleUser = async (user: User) => {
  const active = user.isActive ?? user.is_active ?? true;
  if (!confirm(`${active ? 'Deactivate' : 'Reactivate'} ${user.email}?`)) return;
  try {
    await apiClient.patch(`/users/${user.id}/${active ? 'deactivate' : 'reactivate'}`);
    await fetchUsers();
  } catch (err: any) {
    errorMessage.value = err.message || 'Status update failed.';
  }
};

watch([search, roleFilter, statusFilter], () => {
  currentPage.value = 1;
  fetchUsers();
});

onMounted(fetchUsers);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">User Management</h1>
        <p class="text-sm text-slate-500">Create accounts, assign roles, and control access.</p>
      </div>
      <button @click="fetchUsers" class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
        <RefreshCw :size="16" /> Refresh
      </button>
    </div>

    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[360px,1fr]">
      <form class="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveUser">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-slate-900">{{ form.id ? 'Edit User' : 'Create User' }}</h2>
          <button v-if="form.id" type="button" @click="resetForm" class="text-sm font-semibold text-blue-600">New</button>
        </div>
        <label class="block text-sm font-semibold text-slate-700">Email
          <input v-model="form.email" type="email" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
        </label>
        <label v-if="!form.id" class="block text-sm font-semibold text-slate-700">Initial Password
          <input v-model="form.password" type="password" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
        </label>
        <label class="block text-sm font-semibold text-slate-700">Role
          <select v-model="form.role" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none">
            <option>SUPER_ADMIN</option>
            <option>ADMIN</option>
            <option>TEACHER</option>
            <option>STUDENT</option>
          </select>
        </label>
        <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input v-model="form.isActive" type="checkbox" class="h-4 w-4 rounded border-slate-300" />
          Active account
        </label>
        <button :disabled="saving" class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
          <Plus :size="16" /> {{ saving ? 'Saving...' : 'Save User' }}
        </button>
      </form>

      <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-[1fr,180px,160px]">
          <div class="relative">
            <Search class="absolute left-3 top-2.5 text-slate-400" :size="16" />
            <input v-model.lazy="search" placeholder="Search email..." class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none" />
          </div>
          <select v-model="roleFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">All roles</option>
            <option>SUPER_ADMIN</option>
            <option>ADMIN</option>
            <option>TEACHER</option>
            <option>STUDENT</option>
          </select>
          <select v-model="statusFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">All status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th class="px-5 py-3">Email</th>
                <th class="px-5 py-3">Role</th>
                <th class="px-5 py-3">Status</th>
                <th class="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="loading"><td colspan="4" class="px-5 py-8 text-center text-slate-400">Loading users...</td></tr>
              <tr v-else-if="users.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-400">No users found.</td></tr>
              <tr v-for="user in users" :key="user.id" class="hover:bg-slate-50">
                <td class="px-5 py-3 font-medium text-slate-900">{{ user.email }}</td>
                <td class="px-5 py-3">{{ user.role }}</td>
                <td class="px-5 py-3">
                  <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="(user.isActive ?? user.is_active ?? true) ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'">
                    {{ (user.isActive ?? user.is_active ?? true) ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="px-5 py-3 text-right">
                  <button @click="editUser(user)" class="mr-2 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">Edit</button>
                  <button @click="toggleUser(user)" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">
                    {{ (user.isActive ?? user.is_active ?? true) ? 'Deactivate' : 'Reactivate' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm">
          <span class="text-slate-500">{{ totalItems }} records</span>
          <div class="flex gap-2">
            <button :disabled="currentPage === 1" @click="currentPage--; fetchUsers()" class="rounded-lg border px-3 py-1.5 disabled:opacity-50">Previous</button>
            <button :disabled="currentPage * 10 >= totalItems" @click="currentPage++; fetchUsers()" class="rounded-lg border px-3 py-1.5 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
