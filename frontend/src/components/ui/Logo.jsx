import logo from '../../assets/logo.svg';

export default function Logo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src={logo}
        alt=""
        className={`size-9 rounded-xl ${light ? 'ring-1 ring-white/40' : ''}`}
      />
      <span
        className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}
      >
        TaskFlow
      </span>
    </span>
  );
}
