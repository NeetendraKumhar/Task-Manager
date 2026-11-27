import {
  CalendarClock,
  CircleCheck,
  Clock,
  Inbox,
  ListTodo,
  Plus,
  TriangleAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ProgressCard from '../components/dashboard/ProgressCard.jsx';
import StatCard from '../components/dashboard/StatCard.jsx';
import StatusOverview from '../components/dashboard/StatusOverview.jsx';
import TaskPreviewList from '../components/dashboard/TaskPreviewList.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PageLoader from '../components/ui/PageLoader.jsx';
import useAuth from '../hooks/useAuth.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import useFetch from '../hooks/useFetch.js';
import useTaskActions from '../hooks/useTaskActions.js';
import { getErrorMessage } from '../services/api.js';
import { getDashboard } from '../services/taskService.js';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const { openCreate, version } = useTaskActions();
  const { data, error, loading, retry } = useFetch(getDashboard, 'dashboard', version);

  const header = (
    <PageHeader
      title={`${greeting()}, ${user.name.split(' ')[0]}!`}
      subtitle={`Welcome back, ${user.name}. Here is where your work stands.`}
      action={
        <Button icon={Plus} onClick={openCreate}>
          Quick add task
        </Button>
      }
    />
  );

  if (loading) {
    return (
      <>
        {header}
        <PageLoader label="Loading your dashboard…" />
      </>
    );
  }

  if (!data) {
    return (
      <>
        {header}
        <ErrorState message={getErrorMessage(error)} onRetry={retry} />
      </>
    );
  }

  const { stats, pendingByPriority, recentTasks, upcomingTasks } = data;

  return (
    <>
      {header}

      {error && (
        <Alert className="mb-4">
          Could not refresh: {getErrorMessage(error)}{' '}
          <button type="button" onClick={retry} className="font-semibold underline">
            Retry
          </button>
        </Alert>
      )}

      {stats.overdue > 0 && (
        <Alert className="mb-4">
          You have {stats.overdue} overdue {stats.overdue === 1 ? 'task' : 'tasks'}.{' '}
          <Link to="/tasks/overdue" className="font-semibold underline">
            Review now
          </Link>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={ListTodo}
          tone="indigo"
          to="/tasks"
        />
        <StatCard
          label="Pending Tasks"
          value={stats.pending}
          icon={Clock}
          tone="amber"
          to="/tasks/pending"
        />
        <StatCard
          label="Completed Tasks"
          value={stats.completed}
          icon={CircleCheck}
          tone="emerald"
          to="/tasks/completed"
        />
        <StatCard
          label="Overdue Tasks"
          value={stats.overdue}
          icon={TriangleAlert}
          tone="rose"
          to="/tasks/overdue"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ProgressCard stats={stats} />
        <StatusOverview stats={stats} pendingByPriority={pendingByPriority} />
        <TaskPreviewList
          title="Recent tasks"
          tasks={recentTasks}
          viewAllPath="/tasks"
          emptyState={{
            icon: Inbox,
            title: 'No tasks yet',
            message: 'Your newest tasks will appear here.',
            action: (
              <Button icon={Plus} onClick={openCreate}>
                Add your first task
              </Button>
            ),
          }}
        />
        <TaskPreviewList
          title="Upcoming deadlines"
          tasks={upcomingTasks}
          viewAllPath="/tasks/pending?sort=dueSoon"
          emptyState={{
            icon: CalendarClock,
            title: 'Nothing coming up',
            message: 'Pending tasks with a future deadline will appear here.',
          }}
        />
      </div>
    </>
  );
}
