export default function ProgressCard({ stats }) {
  const { total, completed, completionRate } = stats;
  let note = 'Add your first task to start tracking progress.';
  if (total > 0) {
    note =
      completed === total
        ? 'Excellent! Every task is complete.'
        : `${total - completed} ${total - completed === 1 ? 'task' : 'tasks'} left to finish.`;
  }

  return (
    <section className="card flex flex-col p-5 sm:p-6">
      <h2 className="font-semibold">Task completion</h2>
      <div className="my-auto">
        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-4xl font-bold tracking-tight text-indigo-600">
            {completionRate}%
          </span>
          <span className="text-sm text-slate-500">
            {completed} of {total} completed
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Task completion"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500 transition-[width] duration-700"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-slate-500">{note}</p>
      </div>
    </section>
  );
}
