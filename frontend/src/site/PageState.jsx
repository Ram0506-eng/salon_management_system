export function LoadingState({ children = "Loading the studio…" }) {
  return <div className="page-state" role="status"><span className="state-spinner" />{children}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="page-state page-state-error" role="alert">
      <strong>We couldn’t load this just now.</strong>
      <span>{message}</span>
      {onRetry && <button className="site-underlined-link" type="button" onClick={onRetry}>Try again <span aria-hidden="true">↻</span></button>}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return <div className="page-state page-state-empty"><strong>{title}</strong><span>{children}</span></div>;
}
