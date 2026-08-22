<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { GraduationCap } from 'lucide-vue-next';

const authStore = useAuthStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const errorMessage = ref('');

const handleLogin = async () => {
  errorMessage.value = '';
  try {
    const role = await authStore.login({ email: email.value, password: password.value });
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') router.push({ name: 'admin-dashboard' });
    else if (role === 'TEACHER') router.push({ name: 'teacher-dashboard' });
    else router.push({ name: 'student-dashboard' });
  } catch (error) {
    errorMessage.value = error.message || 'Invalid credentials. Please try again.';
  }
};
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-50 px-4">
    <div class="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div class="text-center">
        <div class="mx-auto inline-flex rounded-2xl bg-blue-50 p-3 text-blue-600">
          <GraduationCap :size="36" />
        </div>
        <h2 class="mt-4 text-3xl font-extrabold text-slate-900">Sign in to EMS</h2>
        <p class="mt-2 text-sm text-slate-500">Enrollment Management System Portal</p>
      </div>

      <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        {{ errorMessage }}
      </div>

      <form class="space-y-5" @submit.prevent="handleLogin">
        <div>
          <label class="block text-sm font-semibold text-slate-700">Email Address</label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="name@university.edu"
            class="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700">Password</label>
          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <button
          type="submit"
          :disabled="authStore.loading"
          class="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          <span v-if="authStore.loading">Authenticating Session...</span>
          <span v-else>Log In</span>
        </button>
      </form>
    </div>
  </div>
</template>
