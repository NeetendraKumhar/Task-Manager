import { PRIORITIES, SORT_OPTIONS } from '../../utils/constants.js';
import SearchInput from './SearchInput.jsx';

export default function TaskFilters({ search, priority, sort, onChange }) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row">
      <SearchInput value={search} onSearch={(value) => onChange('q', value)} />
      <div className="grid grid-cols-2 gap-3 md:flex">
        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(event) => onChange('priority', event.target.value)}
          className="input md:w-44"
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((option) => (
            <option key={option} value={option}>
              {option} priority
            </option>
          ))}
        </select>
        <select
          aria-label="Sort tasks"
          value={sort}
          onChange={(event) => onChange('sort', event.target.value)}
          className="input md:w-52"
        >
          {Object.entries(SORT_OPTIONS).map(([key, { label }]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
