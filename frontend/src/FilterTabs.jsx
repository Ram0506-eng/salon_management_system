export default function FilterTabs({ label, options, value, onChange }) {
  return (
    <div className="filter-tabs" role="group" aria-label={label}>
      {options.map(option => (
        <button key={option.value} type="button" className={`filter-tab ${value === option.value ? "active" : ""}`}
          aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
          {option.label}
          {option.count !== undefined && <span className="filter-count">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
