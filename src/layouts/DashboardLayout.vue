<script setup lang="ts">
import { computed, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import {
  BookOpen, Building2, CalendarDays, ClipboardCheck, FileClock,
  GraduationCap, LayoutDashboard, LogOut, NotebookTabs,
  School, ShieldCheck, Users, UserCog, BookType,
  ClipboardList, Activity, Gauge, Menu, X
} from 'lucide-vue-next';

const authStore = useAuthStore();
const router = useRouter();
const currentRole = computed(() => authStore.userRole || '');
const sidebarOpen = ref(false);

const hasPerm = (name: string) => authStore.hasPermission(name);

const handleLogout = async () => {
  await authStore.logout();
  router.push({ name: 'login' });
};

interface NavItem {
  label: string;
  icon: any;
  routeName: string;
  roles?: string[];
  permissions?: string[];
  group: string;
}

const navGroups = computed<{ title: string; key: string; items: NavItem[] }[]>(() => {
  const role = currentRole.value;

  const allItems: NavItem[] = [
    {
      label: 'Admin Dashboard',
      icon: Gauge,
      routeName: 'admin-dashboard',
      roles: ['SUPER_ADMIN', 'ADMIN'],
      group: 'admin',
    },
    {
      label: 'Users',
      icon: UserCog,
      routeName: 'users-management',
      roles: ['SUPER_ADMIN', 'ADMIN'],
      permissions: ['manage_roles'],
      group: 'admin',
    },
    {
      label: 'Role Permissions',
      icon: ShieldCheck,
      routeName: 'role-permissions-management',
      roles: ['SUPER_ADMIN'],
      permissions: ['manage_roles', 'manage_permissions'],
      group: 'admin',
    },
    {
      label: 'Activity Logs',
      icon: Activity,
      routeName: 'activity-logs',
      roles: ['SUPER_ADMIN'],
      group: 'admin',
    },

    {
      label: 'Students Registry',
      icon: Users,
      routeName: 'students-list',
      roles: ['SUPER_ADMIN', 'ADMIN'],
      permissions: ['manage_students', 'create_student'],
      group: 'management',
    },
    {
      label: 'Departments',
      icon: Building2,
      routeName: 'departments-management',
      roles: ['SUPER_ADMIN', 'ADMIN'],
      group: 'management',
    },
    {
      label: 'Courses',
      icon: School,
      routeName: 'courses-management',
      roles: ['SUPER_ADMIN', 'ADMIN'],
      permissions: ['create_course'],
      group: 'management',
    },
    {
      label: 'Semesters',
      icon: CalendarDays,
      routeName: 'semesters-management',
      roles: ['SUPER_ADMIN', 'ADMIN'],
      group: 'management',
    },
    {
      label: 'Enrollment Review',
      icon: ClipboardCheck,
      routeName: 'enrollment-review',
      roles: ['SUPER_ADMIN', 'ADMIN'],
      permissions: ['approve_enrollment'],
      group: 'management',
    },

    {
      label: 'Teacher Dashboard',
      icon: Gauge,
      routeName: 'teacher-dashboard',
      roles: ['TEACHER'],
      group: 'teacher',
    },
    {
      label: 'Grade Management',
      icon: BookOpen,
      routeName: 'grade-management',
      roles: ['TEACHER'],
      group: 'teacher',
    },

    {
      label: 'Student Dashboard',
      icon: Gauge,
      routeName: 'student-dashboard',
      roles: ['STUDENT'],
      group: 'student',
    },
    {
      label: 'Course Registration',
      icon: NotebookTabs,
      routeName: 'student-enrollment',
      roles: ['STUDENT'],
      group: 'student',
    },
    {
      label: 'My Courses',
      icon: BookType,
      routeName: 'my-courses',
      roles: ['STUDENT'],
      group: 'student',
    },
    {
      label: 'My Grades',
      icon: ClipboardList,
      routeName: 'my-grades',
      roles: ['STUDENT'],
      group: 'student',
    },
  ];

  const visible = allItems.filter((item) => {
    if (item.permissions && item.permissions.length > 0) {
      return item.permissions.some((p) => hasPerm(p));
    }
    if (item.roles && item.roles.length > 0) {
      return item.roles.includes(role);
    }
    return false;
  });

  const groups: { title: string; key: string; items: NavItem[] }[] = [];
  const groupOrder = ['admin', 'management', 'teacher', 'student'];
  const groupLabels: Record<string, string> = {
    admin: 'Administration',
    management: 'Management',
    teacher: 'Faculty',
    student: 'Student Portal',
  };

  for (const key of groupOrder) {
    const items = visible.filter((i) => i.group === key);
    if (items.length > 0) {
      groups.push({ title: groupLabels[key], key, items });
    }
  }

  return groups;
});
</script>

<template>
  <div class="flex h-screen bg-slate-50">
    <!-- Mobile sidebar backdrop -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
      @click="sidebarOpen = false"
    ></div>

    <aside
      class="fixed inset-y-0 left-0 z-50 w-72 transform bg-slate-900 text-white transition-transform duration-200 ease-in-out lg:static lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="flex h-full flex-col justify-between">
        <div class="overflow-y-auto p-6 flex-1">
          <div class="mb-6 flex items-center gap-2">
            <GraduationCap class="text-blue-400" :size="28" />
            <h1 class="text-xl font-bold tracking-wider">EMS System</h1>
          </div>
          <div class="mb-6 inline-block rounded-md bg-slate-800 px-3 py-1.5 text-xs uppercase font-semibold text-slate-400">
            Role: {{ currentRole }}
          </div>
          <nav class="space-y-5">
            <div v-for="group in navGroups" :key="group.key">
              <p class="mb-1 px-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {{ group.title }}
              </p>
              <div class="space-y-0.5">
                <router-link
                  v-for="item in group.items"
                  :key="item.routeName"
                  :to="{ name: item.routeName }"
                  class="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-colors hover:bg-slate-800"
                  active-class="bg-blue-600 text-white hover:bg-blue-600"
                  @click="sidebarOpen = false"
                >
                  <component :is="item.icon" :size="18" class="shrink-0" />
                  <span>{{ item.label }}</span>
                </router-link>
              </div>
            </div>
          </nav>
        </div>
        <div class="border-t border-slate-800 flex items-center justify-between p-4 shrink-0">
          <div class="truncate pr-2">
            <p class="truncate text-sm font-medium text-slate-200">{{ authStore.user?.email || 'User Session' }}</p>
            <span v-if="authStore.activeSemester" class="text-xs font-semibold text-blue-400">Semester: {{ authStore.activeSemester.name }}</span>
          </div>
          <button @click="handleLogout" class="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white">
            <LogOut :size="18" />
          </button>
        </div>
      </div>
    </aside>

    <main class="flex flex-1 flex-col overflow-hidden">
      <header class="flex items-center gap-4 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <button @click="sidebarOpen = true" class="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
          <Menu :size="20" />
        </button>
        <span class="font-semibold text-slate-900">EMS System</span>
      </header>
      <div class="flex-1 overflow-y-auto p-4 lg:p-8">
        <router-view />
      </div>
    </main>
  </div>
</template>
