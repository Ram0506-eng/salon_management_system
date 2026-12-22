import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const pageSizes = [6, 9, 12, 24];

function visiblePages(currentPage, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const pages = new Set([1, totalPages, currentPage, currentPage - 1, currentPage + 1]);
  const sorted = [...pages].filter(page => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((page, index) => {
    if (index && page - sorted[index - 1] > 1) result.push(`ellipsis-${page}`);
    result.push(page);
  });
  return result;
}

export default function Pagination({ items, label, children: renderItems, pageParam = "page" }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = Number.parseInt(searchParams.get(pageParam) || "1", 10);
  const requestedSize = Number.parseInt(searchParams.get("limit") || "9", 10);
  const pageSize = pageSizes.includes(requestedSize) ? requestedSize : 9;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Number.isFinite(requestedPage) ? Math.min(Math.max(requestedPage, 1), totalPages) : 1;
  const start = items.length ? (currentPage - 1) * pageSize : 0;
  const end = Math.min(start + pageSize, items.length);

  useEffect(() => {
    if (requestedPage !== currentPage || requestedSize !== pageSize) {
      const next = new URLSearchParams(searchParams);
      next.set(pageParam, String(currentPage));
      next.set("limit", String(pageSize));
      setSearchParams(next, { replace: true });
    }
  }, [currentPage, pageParam, pageSize, requestedPage, requestedSize, searchParams, setSearchParams]);

  function updateParams(patch, replace = false) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === null || value === "") next.delete(key);
      else next.set(key, String(value));
    });
    setSearchParams(next, { replace });
    requestAnimationFrame(() => document.getElementById("listing-results")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    }));
  }

  return (
    <>
      {renderItems(items.slice(start, end))}
      <nav className="pagination-bar" aria-label={`${label} pagination`}>
        <p>Showing <strong>{items.length ? start + 1 : 0}–{end}</strong> of <strong>{items.length}</strong> {label}</p>
        <div className="pagination-controls">
          <label className="page-size-control">Per page
            <select value={pageSize} onChange={event => updateParams({ limit: event.target.value, [pageParam]: 1 })}>
              {pageSizes.map(size => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <button type="button" className="page-button" onClick={() => updateParams({ [pageParam]: 1 })}
            disabled={currentPage === 1} aria-label="First page">«</button>
          <button type="button" className="page-button" onClick={() => updateParams({ [pageParam]: currentPage - 1 })}
            disabled={currentPage === 1} aria-label="Previous page">‹</button>
          {visiblePages(currentPage, totalPages).map(page => typeof page === "number"
            ? <button type="button" key={page} className={`page-button page-number ${page === currentPage ? "active" : ""}`}
                onClick={() => updateParams({ [pageParam]: page })} aria-label={`Page ${page}`}
                aria-current={page === currentPage ? "page" : undefined}>{page}</button>
            : <span className="page-ellipsis" key={page} aria-hidden="true">…</span>)}
          <button type="button" className="page-button" onClick={() => updateParams({ [pageParam]: currentPage + 1 })}
            disabled={currentPage === totalPages} aria-label="Next page">›</button>
          <button type="button" className="page-button" onClick={() => updateParams({ [pageParam]: totalPages })}
            disabled={currentPage === totalPages} aria-label="Last page">»</button>
        </div>
      </nav>
    </>
  );
}

export function updateListingParams(searchParams, setSearchParams, patch) {
  const next = new URLSearchParams(searchParams);
  Object.entries({ ...patch, page: 1 }).forEach(([key, value]) => {
    if (value === null || value === "") next.delete(key);
    else next.set(key, String(value));
  });
  setSearchParams(next);
}
