import { Calendar, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import useTaskActions from '../../hooks/useTaskActions.js';
import { describeDeadline, formatDate } from '../../utils/date.js';
import { PriorityBadge, StatusBadge } from '../ui/Badge.jsx';
import CompleteToggle from './CompleteToggle.jsx';

const iconButton = 'rounded-lg p-2 text-slate-400 transition';

export default function TaskCard({ task }) {
  const { openEdit, requestDelete } = useTaskActions();
  const done = task.status === 'Completed';

  return (
    <article className="card flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-card-hover">
      <div className="flex items-start gap-3">
        <CompleteToggle task={task} />
        <div className="min-w-0 flex-1">
          <h3 className="leading-6 font-semibold break-words">
            <Link
              to={`/tasks/${task.id}`}
              className={`line-clamp-2 transition hover:text-indigo-700 ${
                done ? 'text-slate-400 line-through' : ''
              }`}
            >
              {task.title}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 break-words text-slate-500">
            {task.description || 'No description'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <StatusBadge task={task} />
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="min-w-0 text-xs">
          <p
            className={`flex items-center gap-1.5 font-medium ${
              task.isOverdue ? 'text-rose-600' : 'text-slate-600'
            }`}
          >
            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
            {describeDeadline(task)}
          </p>
          <p className="mt-1 text-slate-400">Created {formatDate(task.createdAt)}</p>
        </div>
        <div className="flex">
          <button
            type="button"
            onClick={() => openEdit(task)}
            className={`${iconButton} hover:bg-indigo-50 hover:text-indigo-700`}
            aria-label={`Edit "${task.title}"`}
            title="Edit"
          >
            <Pencil className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => requestDelete(task)}
            className={`${iconButton} hover:bg-rose-50 hover:text-rose-700`}
            aria-label={`Delete "${task.title}"`}
            title="Delete"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
