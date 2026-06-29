import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import LoginView from '@/views/auth/LoginView.vue';
import DashboardLayout from '@/layouts/DashboardLayout.vue';

const dashboardRouteForRole = (role?: string | null) => {
  if (role === 'TEACHER') return 'teacher-dashboard';
  if (role === 'STUDENT') return 'student-dashboard';
  return 'admin-dashboard';
};

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
    {
      path: '/',
      component: DashboardLayout,
      children: [
        {
          path: 'admin-dashboard',
          name: 'admin-dashboard',
          component: () => import('@/views/dashboard/AdminDashboard.vue'),
          meta: { roles: ['SUPER_ADMIN', 'ADMIN'] }
        },
        {
          path: 'teacher-dashboard',
          name: 'teacher-dashboard',
          component: () => import('@/views/dashboard/TeacherDashboard.vue'),
          meta: { roles: ['TEACHER'] }
        },
        {
          path: 'student-dashboard',
          name: 'student-dashboard',
          component: () => import('@/views/dashboard/StudentDashboard.vue'),
          meta: { roles: ['STUDENT'] }
        },
        {
          path: 'students',
          name: 'students-list',
          component: () => import('@/views/students/StudentListView.vue'),
          meta: { roles: ['SUPER_ADMIN', 'ADMIN'], permissions: ['manage_students', 'create_student'] }
        },
        {
          path: 'users',
          name: 'users-management',
          component: () => import('@/views/users/UserManagementView.vue'),
          meta: { roles: ['SUPER_ADMIN', 'ADMIN'], permissions: ['manage_roles'] }
        },
        {
          path: 'role-permissions',
          name: 'role-permissions-management',
          component: () => import('@/views/users/RolePermissionManagementView.vue'),
          meta: { roles: ['SUPER_ADMIN'], permissions: ['manage_roles', 'manage_permissions'] }
        },
        {
          path: 'departments',
          name: 'departments-management',
          component: () => import('@/views/departments/DepartmentManagementView.vue'),
          meta: { roles: ['SUPER_ADMIN', 'ADMIN'] }
        },
        {
          path: 'courses',
          name: 'courses-management',
          component: () => import('@/views/courses/CourseManagementView.vue'),
          meta: { roles: ['SUPER_ADMIN', 'ADMIN'], permissions: ['create_course'] }
        },
        {
          path: 'semesters',
          name: 'semesters-management',
          component: () => import('@/views/semesters/SemesterManagementView.vue'),
          meta: { roles: ['SUPER_ADMIN', 'ADMIN'] }
        },
        {
          path: 'enrollments',
          name: 'enrollment-review',
          component: () => import('@/views/enrollment/EnrollmentReviewView.vue'),
          meta: { roles: ['SUPER_ADMIN', 'ADMIN'], permissions: ['approve_enrollment'] }
        },
        {
          path: 'enrollment',
          name: 'student-enrollment',
          component: () => import('@/views/enrollment/EnrollmentView.vue'),
          meta: { roles: ['STUDENT'] }
        },
        {
          path: 'my-courses',
          name: 'my-courses',
          component: () => import('@/views/enrollment/MyCoursesView.vue'),
          meta: { roles: ['STUDENT'] }
        },
        {
          path: 'grades',
          name: 'grade-management',
          component: () => import('@/views/grades/GradeManagementView.vue'),
          meta: { roles: ['TEACHER', 'SUPER_ADMIN', 'ADMIN'] }
        },
        {
          path: 'my-grades',
          name: 'my-grades',
          component: () => import('@/views/grades/MyGradesView.vue'),
          meta: { roles: ['STUDENT'] }
        },
        {
          path: 'activity-logs',
          name: 'activity-logs',
          component: () => import('@/views/logs/ActivityLogsView.vue'),
          meta: { roles: ['SUPER_ADMIN'] }
        }
      ]
    },
    { path: '/:pathMatch(.*)*', redirect: '/login' }
  ]
});

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  
  // Fetch user data if authenticated but user not loaded
  if (authStore.isAuthenticated && !authStore.user) {
    await authStore.fetchCurrentUser();
    await authStore.fetchActiveSemester();
  }
  
  // Public routes (login)
  if (to.meta.public) {
    if (authStore.isAuthenticated) {
      return next({ name: dashboardRouteForRole(authStore.userRole) });
    }
    return next();
  }
  
  // Protected routes require authentication
  if (!authStore.isAuthenticated) {
    return next({ name: 'login' });
  }
  
  // Role-based access check
  const allowedRoles = to.meta.roles as string[];
  if (allowedRoles && !allowedRoles.includes(authStore.userRole)) {
    return next({ name: dashboardRouteForRole(authStore.userRole) });
  }
  
  // Permission-based access check (additional check beyond roles)
  const requiredPermissions = to.meta.permissions as string[];
  if (requiredPermissions && requiredPermissions.length > 0) {
    const hasAny = requiredPermissions.some((perm) =>
      authStore.permissions.some((p) => p.name === perm)
    );
    if (!hasAny) {
      return next({ name: dashboardRouteForRole(authStore.userRole) });
    }
  }
  
  next();
});

export default router;
