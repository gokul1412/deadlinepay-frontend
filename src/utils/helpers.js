import { format, differenceInDays, isPast, isToday } from 'date-fns';

export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export const formatDate = (date) => {
  if (!date) return '-';
  return format(new Date(date), 'dd MMM yyyy');
};

export const getDaysUntilDue = (dueDate) => {
  const days = differenceInDays(new Date(dueDate), new Date());
  return days;
};

export const getUrgencyColor = (dueDate, status) => {
  if (status === 'paid') return 'green';
  if (status === 'overdue' || isPast(new Date(dueDate))) return 'red';
  const days = getDaysUntilDue(dueDate);
  if (days <= 3) return 'red';
  if (days <= 7) return 'orange';
  return 'green';
};

export const getUrgencyLabel = (dueDate, status) => {
  if (status === 'paid') return 'Paid';
  if (status === 'overdue') return 'Overdue';
  if (isToday(new Date(dueDate))) return 'Due Today';
  const days = getDaysUntilDue(dueDate);
  if (days < 0) return `${Math.abs(days)} days overdue`;
  if (days === 0) return 'Due Today';
  if (days === 1) return 'Due Tomorrow';
  return `${days} days left`;
};

export const CATEGORY_ICONS = {
  rent: '🏠',
  loan: '🏦',
  credit_card: '💳',
  utility: '💡',
  subscription: '📱',
  insurance: '🛡️',
  tax: '📋',
  other: '📌',
};

export const INCOME_TYPE_ICONS = {
  salary: '💼',
  freelance: '💻',
  business: '🏢',
  rental: '🏘️',
  other: '💰',
};
