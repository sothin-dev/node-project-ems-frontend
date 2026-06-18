<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import apiClient from '@/api/axios'
import { Plus, RefreshCw, Search, ShieldCheck, Trash2 } from 'lucide-vue-next'

interface Role {
  id: string
  name: string
}

interface Permission {
  id: string
  name: string
  description?: string
  module?: string
}

const roles = ref<Role[]>([])
const selectedRoleId = ref('')

const permissions = ref<Permission[]>([])
const rolePermissions = ref<Permission[]>([])

const selectedPermissionId = ref('')
const search = ref('')

const loading = ref(false)
const saving = ref(false)

const errorMessage = ref('')
const successMessage = ref('')

const normalizePermission = (item: any): Permission => ({
  id: String(item.id),
  name: String(item.name),
  description: item.description,
  module: item.module
})

const extractPermissions = (payload: any): Permission[] => {
  const data = payload?.data ?? payload

  const items =
    data?.permissions ||
    data?.items ||
    data ||
    []

  return Array.isArray(items)
    ? items.map(normalizePermission)
    : []
}

const selectedRole = computed(() =>
  roles.value.find(role => role.id === selectedRoleId.value)
)

const assignedIds = computed(
  () => new Set(rolePermissions.value.map(p => p.id))
)

const availablePermissions = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  return permissions.value
    .filter(permission => !assignedIds.value.has(permission.id))
    .filter(permission => {
      if (!keyword) return true

      return [
        permission.name,
        permission.description,
        permission.module
      ]
        .filter(Boolean)
        .some(value =>
          String(value)
            .toLowerCase()
            .includes(keyword)
        )
    })
})

const selectedPermission = computed(() =>
  permissions.value.find(
    permission =>
      permission.id === selectedPermissionId.value
  )
)

const permissionModules = computed(() => {
  const modules = new Set(
    rolePermissions.value
      .map(permission => permission.module)
      .filter(Boolean)
  )

  return modules.size
})

const fetchRoles = async () => {
  const res: any = await apiClient.get('/roles')

  const data = res.data?.data || res.data || []

  roles.value = Array.isArray(data)
    ? data.map((role: any) => ({
      id: String(role.id),
      name: role.name
    }))
    : []

  if (!selectedRoleId.value && roles.value.length) {
    selectedRoleId.value = roles.value[0].id
  }
}

const fetchPermissions = async () => {
  const res: any = await apiClient.get('/permissions')

  permissions.value = extractPermissions(res.data)
}

const fetchRolePermissions = async () => {
  if (!selectedRoleId.value) return

  const res: any = await apiClient.get(
    `/roles/${selectedRoleId.value}`
  )

  const roleData = res.data?.data || res.data

  rolePermissions.value = extractPermissions(
    roleData.permissions || []
  )
}

const refreshData = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await fetchRoles()

    await Promise.all([
      fetchPermissions(),
      fetchRolePermissions()
    ])

    selectedPermissionId.value =
      availablePermissions.value[0]?.id || ''
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.message ||
      err?.message ||
      'Failed to load data.'
  } finally {
    loading.value = false
  }
}

const addPermission = async () => {
  if (!selectedPermission.value) return

  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await apiClient.post(
      `/roles/${selectedRoleId.value}/permissions`,
      {
        permissionId: selectedPermission.value.id
      }
    )

    successMessage.value =
      `${selectedPermission.value.name} assigned successfully.`

    await fetchRolePermissions()

    selectedPermissionId.value =
      availablePermissions.value[0]?.id || ''
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.message ||
      err?.message ||
      'Failed to assign permission.'
  } finally {
    saving.value = false
  }
}

const removePermission = async (
  permission: Permission
) => {
  if (
    !confirm(
      `Remove ${permission.name} from ${selectedRole.value?.name}?`
    )
  ) {
    return
  }

  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await apiClient.delete(
      `/roles/${selectedRoleId.value}/permissions/${permission.id}`
    )

    successMessage.value =
      `${permission.name} removed successfully.`

    await fetchRolePermissions()
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.message ||
      err?.message ||
      'Failed to remove permission.'
  } finally {
    saving.value = false
  }
}

watch(selectedRoleId, async () => {
  await fetchRolePermissions()

  selectedPermissionId.value =
    availablePermissions.value[0]?.id || ''
})

watch(availablePermissions, permissions => {
  if (
    !permissions.some(
      p => p.id === selectedPermissionId.value
    )
  ) {
    selectedPermissionId.value =
      permissions[0]?.id || ''
  }
})

onMounted(refreshData)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Role Permissions</h1>
        <p class="text-sm text-slate-500">Add or remove permissions assigned to each system role.</p>
      </div>
      <button @click="refreshData"
        class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
        <RefreshCw :size="16" /> Refresh
      </button>
    </div>

    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage
      }}</div>
    <div v-if="successMessage" class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{
      successMessage }}</div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[340px,1fr]">
      <div class="space-y-4">
        <div class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="mb-4 font-bold text-slate-900">Select Role</h2>
          <div class="space-y-2">
            <button v-for="role in roles" :key="role.id" type="button" @click="selectedRoleId = role.id"
              class="flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm font-semibold transition-colors"
              :class="selectedRoleId === role.id
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                ">
              <span>{{ role.name }}</span>

              <ShieldCheck v-if="selectedRoleId === role.id" :size="16" />
            </button>
          </div>
        </div>

        <form class="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
          @submit.prevent="addPermission">
          <div>
            <h2 class="font-bold text-slate-900">Add Permission</h2>
            <p class="text-sm text-slate-500">
              {{ availablePermissions.length }}
              available for
              {{ selectedRole?.name || '-' }}
            </p>
          </div>
          <div class="relative">
            <Search class="absolute left-3 top-2.5 text-slate-400" :size="16" />
            <input v-model="search" placeholder="Search permissions..."
              class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none" />
          </div>
          <label class="block text-sm font-semibold text-slate-700">Permission
            <select v-model="selectedPermissionId" :disabled="availablePermissions.length === 0"
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400">
              <option value="" disabled>No permission selected</option>
              <option v-for="permission in availablePermissions" :key="permission.id" :value="permission.id">
                {{ permission.name }}
              </option>
            </select>
          </label>
          <button :disabled="saving || !selectedPermissionId"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
            <Plus :size="16" /> {{ saving ? 'Saving...' : 'Add Permission' }}
          </button>
        </form>
      </div>

      <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="grid gap-4 border-b border-slate-200 p-4 md:grid-cols-3">
          <div>
            <p class="text-xs font-semibold uppercase text-slate-400">Role</p>
            <p class="mt-1 font-bold text-slate-900">
              {{ selectedRole?.name || '-' }}
            </p>
          </div>
          <div>
            <p class="text-xs font-semibold uppercase text-slate-400">Assigned</p>
            <p class="mt-1 font-bold text-slate-900">{{ rolePermissions.length }} permissions</p>
          </div>
          <div>
            <p class="text-xs font-semibold uppercase text-slate-400">Modules</p>
            <p class="mt-1 font-bold text-slate-900">{{ permissionModules }}</p>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full text-left text-sm">
            <thead class="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th class="px-5 py-3">Permission</th>
                <th class="px-5 py-3">Module</th>
                <th class="px-5 py-3">Description</th>
                <th class="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="loading">
                <td :colspan="4" class="px-5 py-8 text-center text-slate-400">
                  Loading role permissions...
                </td>
              </tr>

              <tr v-else-if="rolePermissions.length === 0">
                <td :colspan="4" class="px-5 py-8 text-center text-slate-400">
                  No permissions assigned to this role.
                </td>
              </tr>

              <template v-else>
                <tr v-for="permission in rolePermissions" :key="permission.id" class="hover:bg-slate-50">
                  <td class="px-5 py-3 font-medium text-slate-900">
                    {{ permission.name }}
                  </td>

                  <td class="px-5 py-3">
                    <span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {{ permission.module || 'General' }}
                    </span>
                  </td>

                  <td class="px-5 py-3 text-slate-600">
                    {{ permission.description || '-' }}
                  </td>

                  <td class="px-5 py-3 text-right">
                    <button @click="removePermission(permission)" :disabled="saving"
                      class="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
                      <Trash2 :size="14" />
                      Remove
                    </button>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
