import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { describeDeadline } from '../../utils/date.js';
import { StatusBadge } from '../ui/Badge.jsx';
import CompleteToggle from '../tasks/CompleteToggle.jsx';
import EmptyState from '../ui/EmptyState.jsx';

export default function TaskPreviewList({ title, tasks, viewAllPath, emptyState }) {
  return (
    <section className="card flex flex-col">
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-2 sm:px-6">
        <h2 className="font-semibold">{title}</h2>
        <Link
          to={viewAllPath}
          className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          View all
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <EmptyState compact {...emptyState} />
      ) : (
        <ul className="divide-y divide-slate-100 pb-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-start gap-3 px-5 py-3.5 transition hover:bg-slate-50 sm:px-6"
            >
              <CompleteToggle task={task} />
              <Link to={`/tasks/${task.id}`} className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-medium ${
                    task.status === 'Completed' ? 'text-slate-400 line-through' : ''
                  }`}
                >
                  {task.title}
                </p>
                <p
                  className={`mt-0.5 text-xs ${task.isOverdue ? 'text-rose-600' : 'text-slate-500'}`}
                >
                  {describeDeadline(task)} · {task.priority} priority
                </p>
              </Link>
              <StatusBadge task={task} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
