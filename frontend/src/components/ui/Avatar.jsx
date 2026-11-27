export default function Avatar({ name, className = 'size-9 text-sm' }) {
  const words = name.trim().split(/\s+/);
  // Array.from keeps emoji and non-Latin characters intact
  const initial = (word) => Array.from(word)[0] ?? '';
  const initials = (
    initial(words[0]) + (words.length > 1 ? initial(words.at(-1)) : '')
  ).toUpperCase();

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
