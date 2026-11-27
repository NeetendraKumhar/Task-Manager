import { CalendarClock, ListChecks, ShieldCheck } from 'lucide-react';
import Logo from '../ui/Logo.jsx';

const FEATURES = [
  { icon: ListChecks, text: 'Capture tasks and set priorities in seconds' },
  { icon: CalendarClock, text: 'See upcoming and overdue deadlines at a glance' },
  { icon: ShieldCheck, text: 'Your tasks are private to your account' },
];

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-linear-to-br from-indigo-600 to-violet-700 p-12 text-white lg:flex">
        <Logo light />
        <div>
          <h2 className="max-w-md text-4xl leading-tight font-bold tracking-tight">
            Plan your work. Finish what matters.
          </h2>
          <ul className="mt-10 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-indigo-50">
                <span className="rounded-xl bg-white/15 p-2.5">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-indigo-200">A MERN stack task manager</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1.5 mb-7 text-sm text-slate-500">{subtitle}</p>
          {children}
          <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
        </div>
      </main>
    </div>
  );
}
