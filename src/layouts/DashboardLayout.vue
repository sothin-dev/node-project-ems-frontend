<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { BookOpen, Building2, CalendarDays, ClipboardCheck, FileClock, GraduationCap, LayoutDashboard, LogOut, NotebookTabs, School, Settings, ShieldCheck, Users } from 'lucide-vue-next';

const authStore = useAuthStore();
const router = useRouter();
const currentRole = computed(() => authStore.userRole || '');

const handleLogout = async () => {
  await authStore.logout();
  router.push({ name: 'login' });
};
</script>

<template>
  <div class="flex h-screen bg-gray-100">
    <aside class="w-72 bg-slate-900 text-white flex flex-col justify-between shadow-lg">
      <div class="p-6">
        <div class="flex items-center gap-2 mb-6">
          <GraduationCap class="text-blue-400" :size="28" />
          <h1 class="text-xl font-bold tracking-wider">EMS System</h1>
        </div>
        <div class="mb-6 text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-md inline-block uppercase font-semibold">
          Role: {{ currentRole }}
        </div>
        <nav class="space-y-1">
          <router-link v-if="['SUPER_ADMIN', 'ADMIN'].includes(currentRole)" :to="{ name: 'admin-dashboard' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <LayoutDashboard :size="18"/> Admin Dashboard
          </router-link>
          <router-link v-if="['SUPER_ADMIN', 'ADMIN'].includes(currentRole)" :to="{ name: 'users-management' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <Settings :size="18"/> Users
          </router-link>
          <router-link v-if="currentRole === 'SUPER_ADMIN'" :to="{ name: 'role-permissions-management' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <ShieldCheck :size="18"/> Role Permissions
          </router-link>
          <router-link v-if="['SUPER_ADMIN', 'ADMIN'].includes(currentRole)" :to="{ name: 'students-list' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <Users :size="18"/> Students Registry
          </router-link>
          <router-link v-if="['SUPER_ADMIN', 'ADMIN'].includes(currentRole)" :to="{ name: 'departments-management' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <Building2 :size="18"/> Departments
          </router-link>
          <router-link v-if="['SUPER_ADMIN', 'ADMIN'].includes(currentRole)" :to="{ name: 'courses-management' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <School :size="18"/> Courses
          </router-link>
          <router-link v-if="['SUPER_ADMIN', 'ADMIN'].includes(currentRole)" :to="{ name: 'semesters-management' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <CalendarDays :size="18"/> Semesters
          </router-link>
          <router-link v-if="['SUPER_ADMIN', 'ADMIN'].includes(currentRole)" :to="{ name: 'enrollment-review' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <ClipboardCheck :size="18"/> Enrollment Review
          </router-link>
          <router-link v-if="currentRole === 'SUPER_ADMIN'" :to="{ name: 'activity-logs' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <FileClock :size="18"/> Activity Logs
          </router-link>
          <router-link v-if="currentRole === 'TEACHER'" :to="{ name: 'teacher-dashboard' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <LayoutDashboard :size="18"/> Teacher Dashboard
          </router-link>
          <router-link v-if="currentRole === 'TEACHER'" :to="{ name: 'grade-management' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <BookOpen :size="18"/> Grade Management
          </router-link>
          <router-link v-if="currentRole === 'STUDENT'" :to="{ name: 'student-dashboard' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <LayoutDashboard :size="18"/> Student Dashboard
          </router-link>
          <router-link v-if="currentRole === 'STUDENT'" :to="{ name: 'student-enrollment' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <NotebookTabs :size="18"/> Course Registration
          </router-link>
          <router-link v-if="currentRole === 'STUDENT'" :to="{ name: 'my-courses' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <School :size="18"/> My Courses
          </router-link>
          <router-link v-if="currentRole === 'STUDENT'" :to="{ name: 'my-grades' }" class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors" active-class="bg-blue-600 hover:bg-blue-600">
            <BookOpen :size="18"/> My Grades
          </router-link>
        </nav>
      </div>
      <div class="p-4 border-t border-slate-800 flex items-center justify-between">
        <div class="truncate mr-2">
          <p class="text-sm font-medium truncate text-slate-200">{{ authStore.user?.email || 'User Session' }}</p>
          <span class="text-xs text-blue-400 font-semibold" v-if="authStore.activeSemester">Semester: {{ authStore.activeSemester.name }}</span>
        </div>
        <button @click="handleLogout" class="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
          <LogOut :size="18" />
        </button>
      </div>
    </aside>
    <main class="flex-1 overflow-y-auto p-8 bg-slate-50">
      <router-view />
    </main>
  </div>
</template>
