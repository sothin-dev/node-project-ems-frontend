<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import type { Course, Department, Teacher } from '@/types';
import { BookOpen, Search, Plus } from 'lucide-vue-next';
import { fullName } from '@/utils/format';
import AppModal from '@/components/ui/AppModal.vue';
import AppConfirmDialog from '@/components/ui/AppConfirmDialog.vue';

const courses = ref<Course[]>([]);
const departments = ref<Department[]>([]);
const teachers = ref<Teacher[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const search = ref('');
const departmentFilter = ref('');
const teacherFilter = ref('');
const isModalOpen = ref(false);
const isDeleteDialogOpen = ref(false);
const isProcessing = ref(false);
const selectedCourse = ref<Course | null>(null);

const form = reactive<any>({
  id: '',
  code: '',
  name: '',
  credits: 3,
  capacity: 30,
  departmentId: '',
  teacherId: ''
});

const filteredTeachers = computed(() => {
  if (!form.departmentId) return teachers.value;
  return teachers.value.filter((teacher) => teacher.department?.id === form.departmentId || !teacher.department);
});

const resetForm = () => Object.assign(form, { id: '', code: '', name: '', credits: 3, capacity: 30, departmentId: '', teacherId: '' });

const openCreateModal = () => {
  resetForm();
  isModalOpen.value = true;
};

const openEditModal = (course: Course) => {
  Object.assign(form, {
    id: course.id,
    code: course.code,
    name: course.name,
    credits: course.credits,
    capacity: course.capacity || 30,
    departmentId: course.department?.id || '',
    teacherId: course.teacher?.id || ''
  });
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
};

const fetchLookups = async () => {
  const [deptRes, teacherRes]: any[] = await Promise.all([
    apiClient.get('/departments'),
    apiClient.get('/teachers')
  ]);
  departments.value = deptRes.data || [];
  teachers.value = teacherRes.data || [];
};

const fetchCourses = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const res: any = await apiClient.get('/courses', {
      params: {
        search: search.value,
        departmentId: departmentFilter.value || undefined,
        teacherId: teacherFilter.value || undefined
      }
    });
    courses.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load courses.';
  } finally {
    loading.value = false;
  }
};

const saveCourse = async () => {
  saving.value = true;
  errorMessage.value = '';
  try {
    const payload = {
      code: form.code,
      name: form.name,
      credits: Number(form.credits),
      capacity: Number(form.capacity),
      departmentId: form.departmentId || undefined,
      teacherId: form.teacherId || undefined
    };
    if (form.id) await apiClient.patch(`/courses/${form.id}`, payload);
    else await apiClient.post('/courses', payload);
    successMessage.value = form.id ? 'Course updated successfully.' : 'Course created successfully.';
    closeModal();
    resetForm();
    await fetchCourses();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to save course.';
  } finally {
    saving.value = false;
  }
};

const openDeleteDialog = (course: Course) => {
  selectedCourse.value = course;
  isDeleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!selectedCourse.value) return;
  isProcessing.value = true;
  try {
    await apiClient.delete(`/courses/${selectedCourse.value.id}`);
    successMessage.value = 'Course deleted successfully.';
    isDeleteDialogOpen.value = false;
    selectedCourse.value = null;
    await fetchCourses();
  } catch (err: any) {
    errorMessage.value = err.message || 'Course cannot be deleted.';
  } finally {
    isProcessing.value = false;
  }
};

watch([search, departmentFilter, teacherFilter], fetchCourses);

onMounted(async () => {
  try {
    await fetchLookups();
  } catch (err) {
    console.error(err);
  }
  await fetchCourses();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Course Management</h1>
        <p class="text-sm text-slate-500">Create course offerings, set capacity, and assign departments and teachers.</p>
      </div>
      <button @click="openCreateModal" class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
        <Plus :size="16" /> New Course
      </button>
    </div>

    <div v-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>
    <div v-if="successMessage" class="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{{ successMessage }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-[1fr,180px,180px]">
        <div class="relative">
          <Search class="absolute left-3 top-2.5 text-slate-400" :size="16" />
          <input v-model.lazy="search" placeholder="Search courses..." class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
        </div>
        <select v-model="departmentFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
          <option value="">All departments</option>
          <option v-for="department in departments" :key="department.id" :value="department.id">{{ department.code || department.name }}</option>
        </select>
        <select v-model="teacherFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
          <option value="">All teachers</option>
          <option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id">{{ fullName(teacher) }}</option>
        </select>
      </div>
      <div class="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        <div v-if="loading" class="rounded-xl border border-slate-200 p-5 text-slate-400">Loading courses...</div>
        <div v-for="course in courses" :key="course.id" class="rounded-xl border border-slate-200 p-5 transition-shadow hover:shadow-md">
          <div class="flex items-start justify-between gap-3">
            <div class="flex gap-3">
              <div class="rounded-lg bg-indigo-50 p-2 text-indigo-600"><BookOpen :size="20" /></div>
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-blue-600">{{ course.code }}</p>
                <h3 class="font-bold text-slate-900">{{ course.name }}</h3>
                <p class="text-sm text-slate-500">{{ course.department?.name || 'No department' }}</p>
              </div>
            </div>
            <span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{{ course.credits }} credits</span>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
            <div>
              <p class="text-slate-400">Teacher</p>
              <p class="font-semibold text-slate-800">{{ fullName(course.teacher) }}</p>
            </div>
            <div>
              <p class="text-slate-400">Capacity</p>
              <p class="font-semibold text-slate-800">{{ course.enrolledCount || 0 }} / {{ course.capacity || '-' }}</p>
            </div>
          </div>
          <div class="mt-4 flex gap-2">
            <button @click="openEditModal(course)" class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold transition-colors hover:bg-slate-50">Edit</button>
            <button @click="openDeleteDialog(course)" class="flex-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50">Delete</button>
          </div>
        </div>
        <div v-if="!loading && courses.length === 0" class="rounded-xl border border-slate-200 p-8 text-center text-slate-400 lg:col-span-2">No courses found.</div>
      </div>
    </div>

    <!-- Create/Edit Course Modal -->
    <AppModal :open="isModalOpen" :title="form.id ? 'Edit Course' : 'New Course'" @close="closeModal">
      <form @submit.prevent="saveCourse" class="space-y-4">
        <div class="grid grid-cols-[120px,1fr] gap-3">
          <label class="block text-sm font-semibold text-slate-700">Code
            <input v-model="form.code" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">Name
            <input v-model="form.name" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-semibold text-slate-700">Credits
            <input v-model.number="form.credits" required min="1" max="6" type="number" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">Capacity
            <input v-model.number="form.capacity" required min="1" type="number" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none" />
          </label>
        </div>
        <label class="block text-sm font-semibold text-slate-700">Department
          <select v-model="form.departmentId" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
            <option value="">Unassigned</option>
            <option v-for="department in departments" :key="department.id" :value="department.id">{{ department.name }}</option>
          </select>
        </label>
        <label class="block text-sm font-semibold text-slate-700">Teacher
          <select v-model="form.teacherId" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none">
            <option value="">Unassigned</option>
            <option v-for="teacher in filteredTeachers" :key="teacher.id" :value="teacher.id">{{ fullName(teacher) }}</option>
          </select>
        </label>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" @click="closeModal" :disabled="saving" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          <button type="submit" :disabled="saving" class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50">
            <span v-if="saving" class="inline-flex items-center gap-2">
              <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Saving...
            </span>
            <span v-else>{{ form.id ? 'Update Course' : 'Create Course' }}</span>
          </button>
        </div>
      </form>
    </AppModal>

    <!-- Delete Confirmation Dialog -->
    <AppConfirmDialog
      :open="isDeleteDialogOpen"
      title="Delete Course"
      :message="selectedCourse ? `Are you sure you want to delete ${selectedCourse.code} - ${selectedCourse.name}? This action cannot be undone.` : ''"
      confirm-text="Delete"
      type="danger"
      :loading="isProcessing"
      @confirm="confirmDelete"
      @cancel="isDeleteDialogOpen = false"
    />
  </div>
</template>
