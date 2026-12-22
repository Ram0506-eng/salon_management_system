import { Link } from "react-router-dom";
import usePageMeta from "./usePageMeta.js";

export default function NotFoundPage() {
  usePageMeta("Page not found", "The page you requested could not be found.");
  return (
    <section className="not-found-page">
      <p className="site-kicker">NOT QUITE THE RIGHT CHAIR</p>
      <h1>This page has stepped away.</h1>
      <p>The address may have changed, or the page may no longer be here.</p>
      <div><Link className="button button-primary" to="/">Back to Studio Belle</Link><Link className="site-underlined-link" to="/services">Browse services <span aria-hidden="true">↗</span></Link></div>
    </section>
  );
}
