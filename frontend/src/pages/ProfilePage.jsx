import { Calendar, LogOut, Mail, User } from 'lucide-react';
import Avatar from '../components/ui/Avatar.jsx';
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
import { formatDate } from '../utils/date.js';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 py-4">
      <span className="rounded-xl bg-slate-100 p-2.5 text-slate-500">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="text-sm font-medium break-words">{value}</dd>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, logout } = useAuth();
  const { version } = useTaskActions();
  const { data, error, loading, retry } = useFetch(getDashboard, 'profile', version);

  let activity;
  if (loading) activity = <PageLoader label="Loading your activity…" />;
  else if (!data) activity = <ErrorState message={getErrorMessage(error)} onRetry={retry} />;
  else {
    const { total, completed, pending, completionRate } = data.stats;
    const items = [
      ['Total tasks', total],
      ['Completed', completed],
      ['Pending', pending],
      ['Completion rate', `${completionRate}%`],
    ];
    activity = (
      <section className="card p-5 sm:p-6">
        <h2 className="font-semibold">Your activity</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {items.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-4">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="mt-1 text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Profile" subtitle="Your account details" />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} className="size-16 text-xl" />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold break-words">{user.name}</h2>
              <p className="text-sm break-all text-slate-500">{user.email}</p>
            </div>
          </div>
          <dl className="mt-5 divide-y divide-slate-100 border-y border-slate-100">
            <InfoRow icon={User} label="Full name" value={user.name} />
            <InfoRow icon={Mail} label="Email address" value={user.email} />
            <InfoRow icon={Calendar} label="Member since" value={formatDate(user.createdAt)} />
          </dl>
          <Button variant="dangerOutline" icon={LogOut} onClick={logout} className="mt-5 w-full">
            Logout
          </Button>
        </section>
        {activity}
      </div>
    </div>
  );
}
