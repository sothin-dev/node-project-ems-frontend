<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import type { User, Role } from '@/types';
import { Plus, RefreshCw, Search } from 'lucide-vue-next';
import AppModal from '@/components/ui/AppModal.vue';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

type UserRow = {
  id: string;
  email: string;
  roleId: string;
  roleName?: string;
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
const isModalOpen = ref(false);
const isDeleteDialogOpen = ref(false);
const isProcessing = ref(false);
const selectedUser = ref<UserRow | null>(null);

const form = reactive({
  id: '',
  email: '',
  password: '',
  roleId: '',
  isActive: true,
});

const resetForm = () => {
  Object.assign(form, { id: '', email: '', password: '', roleId: '', isActive: true });
};

const openCreateModal = () => {
  resetForm();
  isModalOpen.value = true;
};

const openEditModal = (user: UserRow) => {
  form.id = user.id;
  form.email = user.email;
  form.password = '';
  form.roleId = user.roleId;
  form.isActive = user.isActive ?? true;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
};

const fetchRoles = async () => {
  try {
    const res: any = await apiClient.get('/roles');
    const data = res?.data?.data || res?.data || res || [];
    roles.value = Array.isArray(data)
      ? data.map((r: any) => ({ id: String(r.id), name: r.name }))
      : [];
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
    }));
    totalItems.value = res?.meta?.totalItems || users.value.length;
  } catch (err: any) {
    errorMessage.value = err.message || err?.response?.data?.message || 'Unable to load users.';
  } finally {
    loading.value = false;
  }
};

const saveUser = async () => {
  saving.value = true;
  errorMessage.value = '';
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
    closeModal();
    resetForm();
    await fetchUsers();
  } catch (err: any) {
    errorMessage.value = err.message || err?.response?.data?.message || 'Unable to save user.';
  } finally {
    saving.value = false;
  }
};

const openDeleteDialog = (user: UserRow) => {
  selectedUser.value = user;
  isDeleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!selectedUser.value) return;
  isProcessing.value = true;
  try {
    const active = selectedUser.value.isActive ?? true;
    await apiClient.patch(`/users/${selectedUser.value.id}/${active ? 'deactivate' : 'reactivate'}`);
    successMessage.value = `User ${active ? 'deactivated' : 'reactivated'} successfully.`;
    isDeleteDialogOpen.value = false;
    selectedUser.value = null;
    await fetchUsers();
  } catch (err: any) {
    errorMessage.value = err.message || 'Status update failed.';
  } finally {
    isProcessing.value = false;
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
      <div class="flex gap-2">
        <button @click="fetchUsers" class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
          <RefreshCw :size="16" /> Refresh
        </button>
        <button @click="openCreateModal" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
          <Plus :size="16" /> New User
        </button>
      </div>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-[1fr,180px,160px]">
        <div class="relative">
          <Search class="absolute left-3 top-2.5 text-slate-400" :size="16" />
          <input v-model.lazy="search" placeholder="Search email..." class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        </div>
        <select v-model="roleFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
          <option value="">All roles</option>
          <option v-for="role in roles" :key="role.id" :value="role.name">{{ role.name }}</option>
        </select>
        <select v-model="statusFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
          <option value="">All status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th class="px-5 py-3 font-semibold">Email</th>
              <th class="px-5 py-3 font-semibold">Role</th>
              <th class="px-5 py-3 font-semibold">Status</th>
              <th class="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="loading"><td colspan="4" class="px-5 py-8 text-center text-slate-400">Loading users...</td></tr>
            <tr v-else-if="users.length === 0"><td colspan="4" class="px-5 py-8 text-center text-slate-400">No users found.</td></tr>
            <tr v-for="user in users" :key="user.id" class="transition-colors hover:bg-slate-50">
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
                <button @click="openEditModal(user)" class="mr-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50">Edit</button>
                <button @click="openDeleteDialog(user)" class="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800">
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
          <button :disabled="currentPage === 1" @click="currentPage--; fetchUsers()" class="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">Previous</button>
          <button :disabled="currentPage * 10 >= totalItems" @click="currentPage++; fetchUsers()" class="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">Next</button>
        </div>
      </div>
    </div>

    <!-- Create/Edit User Modal -->
    <AppModal :open="isModalOpen" :title="form.id ? 'Edit User' : 'New User'" @close="closeModal">
      <form @submit.prevent="saveUser" class="space-y-4">
        <label class="block text-sm font-semibold text-slate-700">
          Email
          <input v-model="form.email" type="email" required placeholder="name@university.edu" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        </label>
        <label v-if="!form.id" class="block text-sm font-semibold text-slate-700">
          Initial Password
          <input v-model="form.password" type="password" placeholder="Enter password" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        </label>
        <label class="block text-sm font-semibold text-slate-700">
          Role
          <select v-model="form.roleId" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
            <option value="" disabled>Select a role</option>
            <option v-for="role in roles" :key="role.id" :value="role.id">
              {{ role.name }}
            </option>
          </select>
        </label>
        <label class="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input v-model="form.isActive" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          Active account
        </label>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" @click="closeModal" :disabled="saving" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          <button type="submit" :disabled="saving" class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50">
            <span v-if="saving" class="inline-flex items-center gap-2">
              <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Saving...
            </span>
            <span v-else>{{ form.id ? 'Update User' : 'Create User' }}</span>
          </button>
        </div>
      </form>
    </AppModal>

    <!-- Delete Confirmation Dialog -->
    <AppConfirmDialog
      :open="isDeleteDialogOpen"
      title="Confirm Status Change"
      :message="selectedUser ? `Are you sure you want to ${(selectedUser.isActive ?? true) ? 'deactivate' : 'reactivate'} ${selectedUser.email}?` : ''"
      confirm-text="Confirm"
      type="danger"
      :loading="isProcessing"
      @confirm="confirmDelete"
      @cancel="isDeleteDialogOpen = false"
    />
  </div>
</template>
