import { defineStore } from 'pinia';
import apiClient from '@/api/axios';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as any,
    token: localStorage.getItem('auth_token') || '',
    activeSemester: null as any,
    loading: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    userRole: (state) => state.user?.role || localStorage.getItem('user_role'),
  },
  actions: {
    async login(credentials: any) {
      this.loading = true;
      try {
        const response: any = await apiClient.post('/auth/login', credentials);
        this.token = response.data.accessToken;
        this.user = response.data.user;
        localStorage.setItem('auth_token', this.token);
        localStorage.setItem('user_role', this.user.role);
        await this.fetchActiveSemester();
        return this.user.role;
      } finally {
        this.loading = false;
      }
    },
    async fetchCurrentUser() {
      if (!this.token) return;
      try {
        const response: any = await apiClient.get('/auth/me');
        this.user = response.data;
      } catch (err) {
        this.logout();
      }
    },
    async fetchActiveSemester() {
      try {
        const response: any = await apiClient.get('/semesters/active');
        this.activeSemester = response.data;
      } catch (err) {
        console.error('Failed to fetch active semester context', err);
      }
    },
    async logout() {
      try {
        await apiClient.post('/auth/logout');
      } catch {}
      this.user = null;
      this.token = '';
      this.activeSemester = null;
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_role');
    }
  }
});