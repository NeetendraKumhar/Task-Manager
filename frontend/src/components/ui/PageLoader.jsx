import Spinner from './Spinner.jsx';

export default function PageLoader({ label = 'Loading…', fullScreen = false }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${
        fullScreen ? 'min-h-dvh' : 'py-24'
      }`}
    >
      <Spinner className="size-8 text-indigo-600" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
