<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import apiClient from '@/api/axios'
import type { Permission } from '@/types'
import { Plus, RefreshCw, Search, ShieldCheck, Trash2, ChevronDown, ChevronRight, ShieldAlert } from 'lucide-vue-next'

interface Role {
  id: string
  name: string
}

const roles = ref<Role[]>([])
const selectedRoleId = ref('')

const allPermissions = ref<Permission[]>([])
const rolePermissions = ref<Permission[]>([])

const selectedPermissionId = ref('')
const search = ref('')

const loading = ref(true)
const saving = ref(false)

const errorMessage = ref('')
const successMessage = ref('')

const selectedRole = computed(() =>
  roles.value.find(role => role.id === selectedRoleId.value)
)

const assignedIds = computed(
  () => new Set(rolePermissions.value.map(p => p.id))
)

/** Flat list of all permissions not yet assigned to the selected role */
const availablePermissions = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  return allPermissions.value
    .filter(permission => !assignedIds.value.has(permission.id))
    .filter(permission => {
      if (!keyword) return true
      return [permission.name, permission.module]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(keyword))
    })
})

const selectedPermission = computed(() =>
  allPermissions.value.find(p => p.id === selectedPermissionId.value)
)

const permissionModules = computed(() => {
  const modules = new Set(rolePermissions.value.map(p => p.module).filter(Boolean))
  return modules.size
})

/** Role's permissions grouped by module for display */
const groupedRolePermissions = computed(() => {
  const groups: Record<string, Permission[]> = {}
  for (const perm of rolePermissions.value) {
    const module = perm.module || 'General'
    if (!groups[module]) groups[module] = []
    groups[module].push(perm)
  }
  return groups
})

const expandedModules = ref<Set<string>>(new Set())

const toggleModule = (module: string) => {
  const next = new Set(expandedModules.value)
  if (next.has(module)) next.delete(module)
  else next.add(module)
  expandedModules.value = next
}

/** Flatten grouped permissions from the backend into a flat Permission[] */
const flattenPermissions = (data: any): Permission[] => {
  if (Array.isArray(data)) {
    return data.map((p: any) => ({
      id: String(p.id),
      name: String(p.name),
      module: p.module || 'General',
      description: p.description,
    }))
  }

  // Grouped by module: { "users": [{id, name}], ... }
  if (typeof data === 'object' && data !== null) {
    const flat: Permission[] = []
    for (const [module, perms] of Object.entries(data)) {
      if (Array.isArray(perms)) {
        for (const p of perms) {
          flat.push({
            id: String(p.id),
            name: String(p.name),
            module,
            description: p.description,
          })
        }
      }
    }
    return flat
  }

  return []
}

/** Extract the data payload from an API response envelope */
const unwrapData = (response: any): any => {
  if (response?.data?.data) return response.data.data
  if (response?.data) return response.data
  return response
}

const fetchRoles = async () => {
  const res: any = await apiClient.get('/roles')
  const data = unwrapData(res)

  roles.value = Array.isArray(data)
    ? data.map((role: any) => ({
        id: String(role.id),
        name: role.name,
      }))
    : []

  if (!selectedRoleId.value && roles.value.length) {
    selectedRoleId.value = roles.value[0].id
  }
}

const fetchAllPermissions = async () => {
  const res: any = await apiClient.get('/permissions')
  const data = unwrapData(res)
  allPermissions.value = flattenPermissions(data)

  if (!selectedPermissionId.value && availablePermissions.value.length) {
    selectedPermissionId.value = availablePermissions.value[0]?.id || ''
  }
}

const fetchRolePermissions = async () => {
  if (!selectedRoleId.value) {
    rolePermissions.value = []
    return
  }

  const res: any = await apiClient.get(`/roles/${selectedRoleId.value}`)
  const roleData = unwrapData(res)

  // Backend returns role with rolePermissions[].permission structure
  const rawPermissions = roleData?.rolePermissions || []
  if (Array.isArray(rawPermissions)) {
    rolePermissions.value = rawPermissions
      .filter((rp: any) => rp.permission)
      .map((rp: any) => ({
        id: String(rp.permission.id),
        name: String(rp.permission.name),
        module: rp.permission.module || 'General',
        description: rp.permission.description,
      }))
  } else {
    rolePermissions.value = []
  }
}

const refreshData = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await fetchRoles()
    await Promise.all([fetchAllPermissions(), fetchRolePermissions()])

    if (!selectedPermissionId.value && availablePermissions.value.length) {
      selectedPermissionId.value = availablePermissions.value[0]?.id || ''
    }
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
    // Backend expects { permissionIds: [id] }
    await apiClient.post(
      `/roles/${selectedRoleId.value}/permissions`,
      { permissionIds: [selectedPermission.value.id] }
    )

    successMessage.value =
      `${selectedPermission.value.name} assigned successfully.`

    await fetchRolePermissions()

    selectedPermissionId.value = availablePermissions.value[0]?.id || ''
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.message ||
      err?.message ||
      'Failed to assign permission.'
  } finally {
    saving.value = false
  }
}

const removePermission = async (permission: Permission) => {
  if (!confirm(`Remove "${permission.name}" from ${selectedRole.value?.name}?`)) return

  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await apiClient.delete(
      `/roles/${selectedRoleId.value}/permissions/${permission.id}`
    )

    successMessage.value = `${permission.name} removed successfully.`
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
  selectedPermissionId.value = availablePermissions.value[0]?.id || ''
})

watch(availablePermissions, (perms) => {
  if (!perms.some(p => p.id === selectedPermissionId.value)) {
    selectedPermissionId.value = perms[0]?.id || ''
  }
})

onMounted(refreshData)
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Role Permissions</h1>
        <p class="text-sm text-slate-500">Manage which permissions are assigned to each system role.</p>
      </div>
      <button
        @click="refreshData"
        class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <RefreshCw :size="16" /> Refresh
      </button>
    </div>

    <!-- Messages -->
    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[340px,1fr]">
      <!-- Left column: Role selector + Add permission -->
      <div class="space-y-4">
        <!-- Role selector -->
        <div class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="mb-4 font-bold text-slate-900">Select Role</h2>
          <div class="space-y-2">
            <button
              v-for="role in roles"
              :key="role.id"
              type="button"
              @click="selectedRoleId = role.id"
              class="flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm font-semibold transition-colors"
              :class="selectedRoleId === role.id
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'"
            >
              <span>{{ role.name }}</span>
              <ShieldCheck v-if="selectedRoleId === role.id" :size="16" />
            </button>
          </div>
        </div>

        <!-- Add permission form -->
        <form class="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="addPermission">
          <div>
            <h2 class="font-bold text-slate-900">Add Permission</h2>
            <p class="text-sm text-slate-500">
              {{ availablePermissions.length }} available for {{ selectedRole?.name || '-' }}
            </p>
          </div>
          <div class="relative">
            <Search class="absolute left-3 top-2.5 text-slate-400" :size="16" />
            <input
              v-model="search"
              placeholder="Search permissions..."
              class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <label class="block text-sm font-semibold text-slate-700">
            Permission
            <select
              v-model="selectedPermissionId"
              :disabled="availablePermissions.length === 0"
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="" disabled>No permission available</option>
              <option v-for="permission in availablePermissions" :key="permission.id" :value="permission.id">
                {{ permission.name }} ({{ permission.module }})
              </option>
            </select>
          </label>
          <button
            :disabled="saving || !selectedPermissionId"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Plus :size="16" /> {{ saving ? 'Saving...' : 'Add Permission' }}
          </button>
        </form>
      </div>

      <!-- Right column: Assigned permissions table -->
      <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <!-- Stats bar -->
        <div class="grid gap-4 border-b border-slate-200 p-4 md:grid-cols-3">
          <div>
            <p class="text-xs font-semibold uppercase text-slate-400">Role</p>
            <p class="mt-1 font-bold text-slate-900">{{ selectedRole?.name || '-' }}</p>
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

        <!-- Permissions grouped by module -->
        <div class="divide-y divide-slate-100">
          <!-- Loading state -->
          <div v-if="loading" class="px-5 py-8 text-center text-sm text-slate-400">
            Loading role permissions...
          </div>

          <!-- Empty state -->
          <div v-else-if="rolePermissions.length === 0" class="px-5 py-8 text-center">
            <ShieldAlert :size="36" class="mx-auto mb-2 text-slate-300" />
            <p class="text-sm text-slate-400">No permissions assigned to this role.</p>
            <p class="text-xs text-slate-400 mt-1">Use the form on the left to add permissions.</p>
          </div>

          <!-- Grouped permissions -->
          <template v-else>
            <div v-for="(perms, module) in groupedRolePermissions" :key="module" class="border-b border-slate-100 last:border-b-0">
              <!-- Module header (collapsible) -->
              <button
                @click="toggleModule(module)"
                class="flex w-full items-center justify-between px-5 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <div class="flex items-center gap-2">
                  <component :is="expandedModules.has(module) ? ChevronDown : ChevronRight" :size="14" class="text-slate-400" />
                  <span>{{ module }}</span>
                  <span class="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{{ perms.length }}</span>
                </div>
              </button>

              <!-- Module permissions list -->
              <div v-if="expandedModules.has(module)" class="divide-y divide-slate-50">
                <div v-for="permission in perms" :key="permission.id" class="flex items-center justify-between px-5 py-2.5 pl-12 hover:bg-slate-50 transition-colors">
                  <div>
                    <p class="text-sm font-medium text-slate-900">{{ permission.name }}</p>
                    <p v-if="permission.description" class="text-xs text-slate-500">{{ permission.description }}</p>
                  </div>
                  <button
                    @click="removePermission(permission)"
                    :disabled="saving"
                    class="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                  >
                    <Trash2 :size="12" /> Remove
                  </button>
                </div>
              </div>
            </div>

            <!-- Expand all by default on desktop hint -->
            <div class="px-5 py-2 text-center">
              <button
                v-if="expandedModules.size === 0"
                @click="Object.keys(groupedRolePermissions).forEach(m => toggleModule(m))"
                class="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Expand all modules
              </button>
              <button
                v-else-if="expandedModules.size < Object.keys(groupedRolePermissions).length"
                @click="Object.keys(groupedRolePermissions).forEach(m => { if (!expandedModules.has(m)) toggleModule(m) })"
                class="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Expand all
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
