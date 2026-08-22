export const formatDate = (value?: string) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: '2-digit' }).format(new Date(value));
};

export const statusClass = (status?: string) => {
  const normalized = status || '';
  if (['ACTIVE', 'APPROVED', 'PUBLISHED'].includes(normalized)) return 'bg-green-100 text-green-700';
  if (['PENDING', 'UPCOMING'].includes(normalized)) return 'bg-amber-100 text-amber-700';
  if (['REJECTED', 'SUSPENDED', 'DROPPED', 'CANCELLED'].includes(normalized)) return 'bg-red-100 text-red-700';
  if (['CLOSED', 'GRADUATED'].includes(normalized)) return 'bg-slate-100 text-slate-700';
  return 'bg-blue-100 text-blue-700';
};

/** Get display name from teacher/user entity (backend returns firstName + lastName) */
export const fullName = (entity: any) => {
  if (!entity) return '-';
  // Teacher: entity.user has firstName + lastName
  if (entity.user?.firstName) {
    return `${entity.user.firstName} ${entity.user.lastName || ''}`.trim();
  }
  // Direct firstName + lastName
  if (entity.firstName) {
    return `${entity.firstName} ${entity.lastName || ''}`.trim();
  }
  // Fallback
  return entity.name || entity.email || '-';
};

/** Get student display name from student entity with nested user */
export const studentName = (student: any) => {
  if (!student) return '-';
  if (student.user?.firstName) {
    return `${student.user.firstName} ${student.user.lastName || ''}`.trim();
  }
  return student.studentNumber || '-';
};
