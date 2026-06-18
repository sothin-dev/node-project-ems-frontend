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

export const fullName = (entity: any) => entity?.name || entity?.user?.name || entity?.user?.email || entity?.email || '-';
