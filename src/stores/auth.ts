import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import apiClient from '@/api/axios';
import type { Permission } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<any>(null);
  const token = ref(localStorage.getItem('auth_token') || '');
  const activeSemester = ref<any>(null);
  const permissions = ref<Permission[]>([]);
  const loading = ref(false);

  // Getters
  const isAuthenticated = computed(() => !!token.value);
  const userRole = computed(() => user.value?.role || localStorage.getItem('user_role'));

  function hasPermission(permName: string): boolean {
    return permissions.value.some((p) => p.name === permName);
  }

  function hasAnyPermission(...permNames: string[]): boolean {
    return permNames.some((name) =>
      permissions.value.some((p) => p.name === name)
    );
  }

  function hasAllPermissions(...permNames: string[]): boolean {
    return permNames.every((name) =>
      permissions.value.some((p) => p.name === name)
    );
  }

  // Actions
  async function login(credentials: any) {
    loading.value = true;
    try {
      const response: any = await apiClient.post('/auth/login', credentials);
      token.value = response.data.accessToken;
      user.value = response.data.user;
      localStorage.setItem('auth_token', token.value);
      localStorage.setItem('user_role', user.value.role);
      await fetchCurrentUser();
      await fetchActiveSemester();
      return user.value.role;
    } finally {
      loading.value = false;
    }
  }

  async function fetchCurrentUser() {
    if (!token.value) return;
    try {
      const response: any = await apiClient.get('/auth/me');
      user.value = response.data;
      permissions.value = response.data?.permissions || [];
    } catch (err) {
      logout();
    }
  }

  async function fetchActiveSemester() {
    try {
      const response: any = await apiClient.get('/semesters/active');
      activeSemester.value = response.data;
    } catch (err) {
      console.error('Failed to fetch active semester context', err);
    }
  }

  async function logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch {}
    user.value = null;
    token.value = '';
    activeSemester.value = null;
    permissions.value = [];
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
  }

  return {
    // State
    user,
    token,
    activeSemester,
    permissions,
    loading,
    // Getters
    isAuthenticated,
    userRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    // Actions
    login,
    fetchCurrentUser,
    fetchActiveSemester,
    logout,
  };
});
