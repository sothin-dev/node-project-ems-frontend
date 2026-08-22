<script setup lang="ts">
import { ref, onMounted } from 'vue';
import apiClient from '@/api/axios';
import { useRouter } from 'vue-router';
import {
  Users, BookOpen, Building2, ClipboardCheck, GraduationCap,
  UserPlus, School, LayoutDashboard, ShieldCheck, Activity
} from 'lucide-vue-next';

const router = useRouter();

const loading = ref(true);
const error = ref('');
const stats = ref<any>(null);
const enrollmentTrend = ref<any[]>([]);
const departmentStats = ref<any[]>([]);
const topCourses = ref<any[]>([]);

onMounted(async () => {
  try {
    const [overviewRes, trendRes, deptRes, coursesRes] = await Promise.all([
      apiClient.get('/dashboard/admin'),
      apiClient.get('/dashboard/stats/enrollment'),
      apiClient.get('/dashboard/stats/departments'),
      apiClient.get('/dashboard/stats/courses'),
    ]);

    stats.value = overviewRes.data;
    enrollmentTrend.value = trendRes.data || [];
    departmentStats.value = deptRes.data || [];
    topCourses.value = coursesRes.data || [];
  } catch (err: any) {
    error.value = err.message || 'Failed to load dashboard data.';
  } finally {
    loading.value = false;
  }
});

const quickActions = [
  { label: 'Add Student', icon: UserPlus, route: 'students-list', permission: 'manage_students' },
  { label: 'Add Course', icon: School, route: 'courses-management', permission: 'create_course' },
  { label: 'Add Department', icon: Building2, route: 'departments-management', permission: null },
  { label: 'Review Enrollments', icon: ClipboardCheck, route: 'enrollment-review', permission: 'approve_enrollment' },
];
</script>

<template>
  <div class="space-y-6 lg:space-y-8">
    <!-- Page Header -->
    <div class="space-y-1">
      <h1 class="text-2xl font-bold text-slate-900 lg:text-3xl">Administrative Metrics Snapshot</h1>
      <p class="text-sm text-slate-500 lg:text-base">Overview of students, courses, departments, and academic activity.</p>
    </div>

    <div v-if="error" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</div>

    <!-- Stats Grid -->
    <div v-if="loading" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="i in 4" :key="i" class="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
        <div class="flex items-center gap-4">
          <div class="h-12 w-12 rounded-xl bg-slate-200"></div>
          <div class="flex-1 space-y-2">
            <div class="h-3 w-24 rounded bg-slate-200"></div>
            <div class="h-6 w-12 rounded bg-slate-200"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div class="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-blue-50 p-3 text-blue-600 transition-colors group-hover:bg-blue-100">
            <Users :size="24" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-500">Total Enrolled Students</p>
            <p class="text-2xl font-bold text-slate-900">{{ stats?.studentCount || 0 }}</p>
          </div>
        </div>
      </div>

      <div class="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-green-50 p-3 text-green-600 transition-colors group-hover:bg-green-100">
            <BookOpen :size="24" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-500">Active Course Enrollments</p>
            <p class="text-2xl font-bold text-slate-900">{{ stats?.enrollmentCount || 0 }}</p>
          </div>
        </div>
      </div>

      <div class="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-purple-50 p-3 text-purple-600 transition-colors group-hover:bg-purple-100">
            <GraduationCap :size="24" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-500">Active Academic Window</p>
            <p class="text-lg font-bold text-slate-900 truncate">{{ stats?.activeSemester?.name || 'None' }}</p>
          </div>
        </div>
      </div>

      <div class="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-orange-50 p-3 text-orange-600 transition-colors group-hover:bg-orange-100">
            <Building2 :size="24" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-500">Department Count</p>
            <p class="text-2xl font-bold text-slate-900">{{ stats?.departmentCount || 0 }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Secondary Stats Row -->
    <div v-if="!loading" class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <ClipboardCheck :size="24" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-500">Pending Enrollments</p>
            <p class="text-2xl font-bold text-slate-900">{{ stats?.pendingEnrollmentsCount || 0 }}</p>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-teal-50 p-3 text-teal-600">
            <BookOpen :size="24" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-500">Total Courses</p>
            <p class="text-2xl font-bold text-slate-900">{{ stats?.courseCount || 0 }}</p>
          </div>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
        <div class="flex items-center gap-4">
          <div class="rounded-xl bg-pink-50 p-3 text-pink-600">
            <Users :size="24" />
          </div>
          <div>
            <p class="text-sm font-medium text-slate-500">Total Teachers</p>
            <p class="text-2xl font-bold text-slate-900">{{ stats?.teacherCount || 0 }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:p-8">
      <h2 class="text-lg font-bold text-slate-900">Quick Actions</h2>
      <p class="mt-1 text-sm text-slate-500">Common administrative tasks and shortcuts.</p>
      <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="action in quickActions"
          :key="action.label"
          @click="router.push({ name: action.route })"
          class="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition-all hover:border-blue-200 hover:bg-blue-50/50"
        >
          <div class="rounded-lg bg-slate-100 p-2 text-slate-600 transition-colors group-hover:bg-blue-100 group-hover:text-blue-600">
            <component :is="action.icon" :size="20" />
          </div>
          <span class="text-sm font-semibold text-slate-700">{{ action.label }}</span>
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- Top Courses -->
      <div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-6 py-5">
          <h2 class="text-lg font-bold text-slate-900">Top Courses</h2>
          <p class="mt-1 text-sm text-slate-500">Most enrolled courses this semester.</p>
        </div>
        <div v-if="topCourses.length === 0" class="px-6 py-8 text-center text-sm text-slate-400">
          No course enrollment data available.
        </div>
        <div v-else class="divide-y divide-slate-100">
          <div v-for="course in topCourses" :key="course.id" class="flex items-center justify-between px-6 py-4 transition-colors hover:bg-slate-50">
            <div class="flex items-center gap-3">
              <div class="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <BookOpen :size="18" />
              </div>
              <div>
                <p class="text-sm font-semibold text-slate-900">{{ course.name }}</p>
                <p class="text-xs text-slate-500">{{ course.code }}</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-sm font-bold text-slate-900">{{ course.enrollmentCount }}</p>
              <p class="text-xs text-slate-500">enrolled</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Enrollment Overview -->
      <div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-6 py-5">
          <h2 class="text-lg font-bold text-slate-900">Enrollment Overview</h2>
          <p class="mt-1 text-sm text-slate-500">Enrollment distribution by semester.</p>
        </div>
        <div v-if="enrollmentTrend.length === 0" class="px-6 py-8 text-center text-sm text-slate-400">
          No enrollment trend data available.
        </div>
        <div v-else class="divide-y divide-slate-100">
          <div v-for="item in enrollmentTrend" :key="item.semester + item.year" class="flex items-center justify-between px-6 py-4 transition-colors hover:bg-slate-50">
            <div>
              <p class="text-sm font-semibold text-slate-900">{{ item.semester }}</p>
              <p class="text-xs text-slate-500">{{ item.year }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-bold text-slate-900">{{ item.totalEnrollments }}</p>
              <p class="text-xs text-slate-500">enrollments</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Department Overview -->
    <div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div class="border-b border-slate-100 px-6 py-5">
        <h2 class="text-lg font-bold text-slate-900">Department Overview</h2>
        <p class="mt-1 text-sm text-slate-500">Student and enrollment counts by department.</p>
      </div>
      <div v-if="departmentStats.length === 0" class="px-6 py-8 text-center text-sm text-slate-400">
        No department data available.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th class="px-6 py-3 font-semibold">Department</th>
              <th class="px-6 py-3 font-semibold">Code</th>
              <th class="px-6 py-3 font-semibold text-right">Students</th>
              <th class="px-6 py-3 font-semibold text-right">Enrollments</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="dept in departmentStats" :key="dept.id" class="transition-colors hover:bg-slate-50">
              <td class="px-6 py-4 font-semibold text-slate-900">{{ dept.name }}</td>
              <td class="px-6 py-4 text-slate-500">{{ dept.code }}</td>
              <td class="px-6 py-4 text-right font-medium text-slate-700">{{ dept.studentCount }}</td>
              <td class="px-6 py-4 text-right font-medium text-slate-700">{{ dept.enrollmentCount }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
