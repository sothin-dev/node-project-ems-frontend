<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import apiClient from '@/api/axios';
import type { Course, Department, Teacher } from '@/types';
import { BookOpen, Search } from 'lucide-vue-next';
import { fullName } from '@/utils/format';

const courses = ref<Course[]>([]);
const departments = ref<Department[]>([]);
const teachers = ref<Teacher[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref('');
const search = ref('');
const departmentFilter = ref('');
const teacherFilter = ref('');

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
        department: departmentFilter.value || undefined,
        teacher: teacherFilter.value || undefined
      }
    });
    courses.value = res.data || [];
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to load courses.';
  } finally {
    loading.value = false;
  }
};

const editCourse = (course: Course) => {
  Object.assign(form, {
    id: course.id,
    code: course.code,
    name: course.name,
    credits: course.credits,
    capacity: course.capacity || course.maxCapacity || 30,
    departmentId: course.department?.id || '',
    teacherId: course.teacher?.id || ''
  });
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
    resetForm();
    await fetchCourses();
  } catch (err: any) {
    errorMessage.value = err.message || 'Unable to save course.';
  } finally {
    saving.value = false;
  }
};

const deleteCourse = async (course: Course) => {
  if (!confirm(`Delete ${course.code}?`)) return;
  try {
    await apiClient.delete(`/courses/${course.id}`);
    await fetchCourses();
  } catch (err: any) {
    errorMessage.value = err.message || 'Course cannot be deleted.';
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
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Course Management</h1>
      <p class="text-sm text-slate-500">Create course offerings, set capacity, and assign departments and teachers.</p>
    </div>
    <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ errorMessage }}</div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[380px,1fr]">
      <form class="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" @submit.prevent="saveCourse">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-slate-900">{{ form.id ? 'Edit Course' : 'New Course' }}</h2>
          <button v-if="form.id" type="button" @click="resetForm" class="text-sm font-semibold text-blue-600">Clear</button>
        </div>
        <div class="grid grid-cols-[120px,1fr] gap-3">
          <label class="block text-sm font-semibold text-slate-700">Code
            <input v-model="form.code" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">Name
            <input v-model="form.name" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-semibold text-slate-700">Credits
            <input v-model.number="form.credits" required min="1" max="6" type="number" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">Capacity
            <input v-model.number="form.capacity" required min="1" type="number" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
        </div>
        <label class="block text-sm font-semibold text-slate-700">Department
          <select v-model="form.departmentId" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">Unassigned</option>
            <option v-for="department in departments" :key="department.id" :value="department.id">{{ department.name }}</option>
          </select>
        </label>
        <label class="block text-sm font-semibold text-slate-700">Teacher
          <select v-model="form.teacherId" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">Unassigned</option>
            <option v-for="teacher in filteredTeachers" :key="teacher.id" :value="teacher.id">{{ fullName(teacher) }}</option>
          </select>
        </label>
        <button :disabled="saving" class="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{{ saving ? 'Saving...' : 'Save Course' }}</button>
      </form>

      <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-[1fr,180px,180px]">
          <div class="relative">
            <Search class="absolute left-3 top-2.5 text-slate-400" :size="16" />
            <input v-model.lazy="search" placeholder="Search courses..." class="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm" />
          </div>
          <select v-model="departmentFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">All departments</option>
            <option v-for="department in departments" :key="department.id" :value="department.id">{{ department.code || department.name }}</option>
          </select>
          <select v-model="teacherFilter" class="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">All teachers</option>
            <option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id">{{ fullName(teacher) }}</option>
          </select>
        </div>
        <div class="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
          <div v-if="loading" class="rounded-lg border border-slate-200 p-5 text-slate-400">Loading courses...</div>
          <div v-for="course in courses" :key="course.id" class="rounded-lg border border-slate-200 p-5">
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
                <p class="font-semibold text-slate-800">{{ course.enrolledCount || 0 }} / {{ course.capacity || course.maxCapacity || '-' }}</p>
              </div>
            </div>
            <div class="mt-4 flex gap-2">
              <button @click="editCourse(course)" class="flex-1 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50">Edit</button>
              <button @click="deleteCourse(course)" class="flex-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Delete</button>
            </div>
          </div>
          <div v-if="!loading && courses.length === 0" class="rounded-lg border border-slate-200 p-8 text-center text-slate-400 lg:col-span-2">No courses found.</div>
        </div>
      </div>
    </div>
  </div>
</template>
