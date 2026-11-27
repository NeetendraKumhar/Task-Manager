import { Search } from 'lucide-react';
import { useEffect, useEffectEvent, useState } from 'react';

// Waits until the user pauses typing before running the search.
export default function SearchInput({ value, onSearch }) {
  const [text, setText] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);
  const [submitted, setSubmitted] = useState(value);

  // Follow changes made elsewhere, such as "Clear filters" or the back button
  if (value !== previousValue) {
    setPreviousValue(value);
    if (value !== submitted) setText(value);
    setSubmitted(value);
  }

  const submit = useEffectEvent((next) => {
    setSubmitted(next);
    onSearch(next);
  });

  useEffect(() => {
    if (text === submitted) return undefined;
    const timer = setTimeout(() => submit(text), 300);
    return () => clearTimeout(timer);
  }, [text, submitted]);

  return (
    <div className="relative flex-1">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Search tasks by title"
        aria-label="Search tasks by title"
        maxLength={120}
        className="input !pl-10"
      />
    </div>
  );
}
