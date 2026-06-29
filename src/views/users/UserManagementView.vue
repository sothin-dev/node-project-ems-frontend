<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import type { User, Role } from '@/types';
import { Plus, RefreshCw, Search } from 'lucide-vue-next';

type UserRow = {
  id: string;
  email: string;
  roleId: string;
  roleName?: string;
  is_active?: boolean;
  isActive?: boolean;
};

const users = ref<UserRow[]>([]);
const roles = ref<Role[]>([]);
const totalItems = ref(0);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const currentPage = ref(1);
const search = ref('');
const roleFilter = ref('');
const statusFilter = ref('');

const form = reactive({
  id: '',
  email: '',
  password: '',
  roleId: '',
  isActive: true,
});

const resetForm = () => {
  Object.assign(form, { id: '', email: '', password: '', roleId: '', isActive: true });
  if (roles.value.length > 0) form.roleId = roles.value[0].id;
};

const fetchRoles = async () => {
  try {
    const res: any = await apiClient.get('/roles');
    const data = res?.data?.data || res?.data || res || [];
    roles.value = Array.isArray(data)
      ? data.map((r: any) => ({ id: String(r.id), name: r.name }))
      : [];
    // Set default roleId to first role if not set
    if (!form.roleId && roles.value.length > 0) {
      form.roleId = roles.value[0].id;
    }
  } catch (err) {
    console.error('Failed to fetch roles', err);
  }
};

const getRoleName = (roleId: string): string => {
  const role = roles.value.find((r) => r.id === roleId);
  return role?.name || roleId;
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
        is_active: statusFilter.value || undefined,
      },
    });
    const rawData = res?.data?.data || res?.data || res || [];
    const items = Array.isArray(rawData) ? rawData : [];

    users.value = items.map((u: any) => ({
      id: String(u.id),
      email: u.email,
      roleId: u.roleId || u.role?.id || '',
      roleName: u.role?.name || getRoleName(u.roleId || u.role?.id),
      isActive: u.is_active ?? u.isActive ?? true,
      is_active: u.is_active ?? u.isActive ?? true,
    }));
    totalItems.value = res?.meta?.totalItems || users.value.length;
  } catch (err: any) {
    errorMessage.value = err.message || err?.response?.data?.message || 'Unable to load users.';
  } finally {
    loading.value = false;
  }
};

const editUser = (user: UserRow) => {
  form.id = user.id;
  form.email = user.email;
  form.password = '';
  form.roleId = user.roleId;
  form.isActive = user.isActive ?? true;
};

const saveUser = async () => {
  saving.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    const payload: any = { email: form.email, roleId: form.roleId, isActive: form.isActive };
    if (!form.id && form.password) payload.password = form.password;

    if (form.id) {
      await apiClient.patch(`/users/${form.id}`, payload);
      successMessage.value = 'User updated successfully.';
    } else {
      await apiClient.post('/users', payload);
      successMessage.value = 'User created successfully.';
    }
    resetForm();
    if (roles.value.length > 0) form.roleId = roles.value[0].id;
    await fetchUsers();
  } catch (err: any) {
    errorMessage.value = err.message || err?.response?.data?.message || 'Unable to save user.';
  } finally {
    saving.value = false;
  }
};

const toggleUser = async (user: UserRow) => {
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

onMounted(async () => {
  await fetchRoles();
  await fetchUsers();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">User Management</h1>
        <p class="text-sm text-slate-500">Create accounts, assign roles, and control access.</p>
      </div>
      <button @click="fetchUsers" class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
        <RefreshCw :size="16" /> Refresh
      </button>
    </div>

    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[360px,1fr]">
      <form class="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveUser">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-slate-900">{{ form.id ? 'Edit User' : 'Create User' }}</h2>
          <button v-if="form.id" type="button" @click="resetForm()" class="text-sm font-semibold text-blue-600">New</button>
        </div>
        <label class="block text-sm font-semibold text-slate-700">
          Email
          <input v-model="form.email" type="email" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
        </label>
        <label v-if="!form.id" class="block text-sm font-semibold text-slate-700">
          Initial Password
          <input v-model="form.password" type="password" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none" />
        </label>
        <label class="block text-sm font-semibold text-slate-700">
          Role
          <select v-model="form.roleId" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none">
            <option v-for="role in roles" :key="role.id" :value="role.id">
              {{ role.name }}
            </option>
          </select>
        </label>
        <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input v-model="form.isActive" type="checkbox" class="h-4 w-4 rounded border-slate-300" />
          Active account
        </label>
        <button :disabled="saving" class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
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
            <option v-for="role in roles" :key="role.id" :value="role.name">{{ role.name }}</option>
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
                <td class="px-5 py-3">
                  <span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {{ user.roleName || getRoleName(user.roleId) }}
                  </span>
                </td>
                <td class="px-5 py-3">
                  <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="(user.isActive ?? true) ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'">
                    {{ (user.isActive ?? true) ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="px-5 py-3 text-right">
                  <button @click="editUser(user)" class="mr-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">Edit</button>
                  <button @click="toggleUser(user)" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors">
                    {{ (user.isActive ?? true) ? 'Deactivate' : 'Reactivate' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm">
          <span class="text-slate-500">{{ totalItems }} records</span>
          <div class="flex gap-2">
            <button :disabled="currentPage === 1" @click="currentPage--; fetchUsers()" class="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 disabled:opacity-50 hover:bg-slate-50 transition-colors">Previous</button>
            <button :disabled="currentPage * 10 >= totalItems" @click="currentPage++; fetchUsers()" class="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 disabled:opacity-50 hover:bg-slate-50 transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
