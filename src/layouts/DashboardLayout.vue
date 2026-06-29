<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { 
  BookOpen, Building2, CalendarDays, ClipboardCheck, FileClock, 
  GraduationCap, LayoutDashboard, LogOut, NotebookTabs, 
  School, ShieldCheck, Users, UserCog, BookType, 
  ClipboardList, Activity, Gauge
} from 'lucide-vue-next';

const authStore = useAuthStore();
const router = useRouter();
const currentRole = computed(() => authStore.userRole || '');

// Permission helper
const hasPerm = (name: string) => authStore.hasPermission(name);

const handleLogout = async () => {
  await authStore.logout();
  router.push({ name: 'login' });
};

// Define all possible nav items with their permission requirements
interface NavItem {
  label: string;
  icon: any;
  routeName: string;
  /** Role-based access (fallback) */
  roles?: string[];
  /** Permission-based access (primary) */
  permissions?: string[];
  /** Group to organize navigation */
  group: string;
}

const navGroups = computed<{ title: string; key: string; items: NavItem[] }[]>(() => {
  const role = currentRole.value;
  
  const allItems: NavItem[] = [
    // --- Admin section ---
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

    // --- Management section ---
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

    // --- Teacher section ---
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

    // --- Student section ---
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

  // Filter items the user can access
  const visible = allItems.filter((item) => {
    // Permission-based check (primary)
    if (item.permissions && item.permissions.length > 0) {
      return item.permissions.some((p) => hasPerm(p));
    }
    // Role-based check (fallback)
    if (item.roles && item.roles.length > 0) {
      return item.roles.includes(role);
    }
    return false;
  });

  // Group by category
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
  <div class="flex h-screen bg-gray-100">
    <aside class="w-72 bg-slate-900 text-white flex flex-col justify-between shadow-lg">
      <div class="p-6 overflow-y-auto flex-1">
        <div class="flex items-center gap-2 mb-6">
          <GraduationCap class="text-blue-400" :size="28" />
          <h1 class="text-xl font-bold tracking-wider">EMS System</h1>
        </div>
        <div class="mb-6 text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-md inline-block uppercase font-semibold">
          Role: {{ currentRole }}
        </div>
        <nav class="space-y-5">
          <div v-for="group in navGroups" :key="group.key">
            <p class="px-4 mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              {{ group.title }}
            </p>
            <div class="space-y-0.5">
              <router-link
                v-for="item in group.items"
                :key="item.routeName"
                :to="{ name: item.routeName }"
                class="flex items-center gap-3 px-4 py-2.5 text-sm rounded-lg hover:bg-slate-800 transition-colors"
                active-class="bg-blue-600 text-white hover:bg-blue-600"
              >
                <component :is="item.icon" :size="18" class="shrink-0" />
                <span>{{ item.label }}</span>
              </router-link>
            </div>
          </div>
        </nav>
      </div>
      <div class="p-4 border-t border-slate-800 flex items-center justify-between shrink-0">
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
