export const STATUSES = ['Pending', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

export const SORT_OPTIONS = {
  newest: { label: 'Newest first', sortBy: 'createdAt', order: 'desc' },
  oldest: { label: 'Oldest first', sortBy: 'createdAt', order: 'asc' },
  dueSoon: { label: 'Deadline: earliest', sortBy: 'deadline', order: 'asc' },
  dueLate: { label: 'Deadline: latest', sortBy: 'deadline', order: 'desc' },
};
