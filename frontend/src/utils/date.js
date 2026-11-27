const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

export const formatDate = (value) => dateFormat.format(new Date(value));

export const formatDateTime = (value) => dateTimeFormat.format(new Date(value));

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Whole calendar days from today to the date (negative means in the past)
const daysFromToday = (value) =>
  Math.round((startOfDay(new Date(value)) - startOfDay(new Date())) / 86_400_000);

export function describeDeadline(task) {
  if (!task.deadline) return 'No deadline';
  if (task.status === 'Completed') return `Due ${formatDate(task.deadline)}`;

  const days = daysFromToday(task.deadline);
  if (task.isOverdue) {
    if (days >= 0) return 'Overdue since today';
    return days === -1 ? 'Overdue by 1 day' : `Overdue by ${-days} days`;
  }
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days <= 7) return `Due in ${days} days`;
  return `Due ${formatDate(task.deadline)}`;
}

// ISO string -> "YYYY-MM-DD" in the user's own time zone (for <input type="date">)
export function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// "YYYY-MM-DD" -> ISO string for the END of that day in the user's time zone,
// so a task only becomes overdue after its deadline day is over.
export function fromDateInput(value) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999).toISOString();
}
