export type RoleName = 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER' | 'STUDENT';

export type Role = {
  id: string;
  name: RoleName;
};

export type ApiMeta = {
  totalItems?: number;
  currentPage?: number;
  itemsPerPage?: number;
};

export type ApiEnvelope<T = any> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: ApiMeta;
};

export type Permission = {
  id: string;
  name: string;
  description?: string;
  module: string;
};

export type Department = {
  id: string;
  name: string;
  code: string;
  coursesCount?: number;
  teachersCount?: number;
};

export type Teacher = {
  id: string;
  firstName?: string;
  lastName?: string;
  user?: { id: string; email: string; firstName: string; lastName: string };
  department?: Department;
};

export type Course = {
  id: string;
  code: string;
  name: string;
  credits: number;
  capacity: number;
  enrolledCount?: number;
  department?: Department;
  teacher?: Teacher;
  schedules?: ScheduleSlot[];
};

export type ScheduleSlot = {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
};

export type Student = {
  id: string;
  studentNumber: string;
  status: string;
  enrollmentYear?: number;
  user?: { id: string; email: string; firstName: string; lastName: string };
  department?: Department;
};

export type User = {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: Role;
  roleId?: string;
  isActive?: boolean;
};

export type Semester = {
  id: string;
  name: string;
  year: number;
  status: 'UPCOMING' | 'ACTIVE' | 'CLOSED' | string;
  startDate?: string;
  endDate?: string;
};

export type Enrollment = {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | string;
  student?: Student;
  semester?: Semester;
  enrollmentCourses?: { course: Course }[];
  totalCredits?: number;
  createdAt?: string;
};

export type Grade = {
  id: string;
  assignmentScore: number;
  midtermScore: number;
  finalScore: number;
  totalScore?: number;
  letterGrade?: string;
  isPublished?: boolean;
  student?: Student;
  course?: Course;
};
