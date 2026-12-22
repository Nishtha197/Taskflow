export const formatDate = (dateString?: string): string => {
  if (!dateString) return 'No date';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid date';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const formatInputDate = (dateString?: string): string => {
  if (!dateString) {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
};

export const isOverdue = (dateString: string, status: string): boolean => {
  if (status === 'completed') return false;
  const due = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
};

export const isDueToday = (dateString: string): boolean => {
  const due = new Date(dateString);
  const today = new Date();
  return (
    due.getDate() === today.getDate() &&
    due.getMonth() === today.getMonth() &&
    due.getFullYear() === today.getFullYear()
  );
};
