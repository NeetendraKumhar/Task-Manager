const STYLES = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  Completed: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  Overdue: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  High: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Medium: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  Low: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

function Badge({ tone, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${STYLES[tone]}`}
    >
      {children}
    </span>
  );
}

// Shows "Overdue" instead of "Pending" once the deadline has passed
export function StatusBadge({ task }) {
  const label = task.isOverdue ? 'Overdue' : task.status;
  return (
    <Badge tone={label}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </Badge>
  );
}

export function PriorityBadge({ priority }) {
  return <Badge tone={priority}>{priority} priority</Badge>;
}
