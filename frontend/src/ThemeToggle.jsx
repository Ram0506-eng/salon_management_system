export default function ThemeToggle({ theme, onToggle }) {
  const targetTheme = theme === "light" ? "dark" : "light";
  const label = `Switch to ${targetTheme} mode`;

  return (
    <button className="theme-toggle" type="button" onClick={onToggle} aria-label={label} title={label}>
      <span className="theme-toggle-icon" aria-hidden="true">{targetTheme === "dark" ? "☾" : "☼"}</span>
      <span>{targetTheme === "dark" ? "Dark mode" : "Light mode"}</span>
    </button>
  );
}
