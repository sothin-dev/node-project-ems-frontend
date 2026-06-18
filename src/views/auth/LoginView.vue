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
  <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
    <div class="max-w-md w-full space-y-6 p-8 bg-white rounded-2xl shadow-xl border border-slate-200">
      <div class="text-center">
        <div class="inline-flex p-3 bg-blue-50 text-blue-600 rounded-2xl mb-3">
          <GraduationCap :size="36" />
        </div>
        <h2 class="text-3xl font-extrabold text-slate-900">Sign in to EMS</h2>
        <p class="mt-2 text-sm text-slate-500">Enrollment Management System Portal</p>
      </div>
      <form class="space-y-4" @submit.prevent="handleLogin">
        <div v-if="errorMessage" class="p-3 text-sm bg-red-50 text-red-600 border border-red-200 rounded-xl">
          {{ errorMessage }}
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700">Email Address</label>
          <input type="email" v-model="email" required class="mt-1 block w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="name@university.edu" />
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700">Password</label>
          <input type="password" v-model="password" required class="mt-1 block w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="••••••••" />
        </div>
        <button type="submit" :disabled="authStore.loading" class="w-full py-3 px-4 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-all">
          <span v-if="authStore.loading">Authenticating Session...</span>
          <span v-else>Log In</span>
        </button>
      </form>
    </div>
  </div>
</template>
