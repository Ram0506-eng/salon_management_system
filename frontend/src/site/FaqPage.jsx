import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageIntro from "./PageIntro.jsx";
import { EmptyState } from "./PageState.jsx";
import usePageMeta from "./usePageMeta.js";
import { faqItems } from "./siteData.js";
import { updateListingParams } from "./Pagination.jsx";

const categories = ["All questions", ...new Set(faqItems.map(item => item.category))];

export default function FaqPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || categories[0];
  const query = searchParams.get("q") || "";
  const results = useMemo(() => faqItems.filter(item =>
    (category === categories[0] || item.category === category)
    && (!query || `${item.question} ${item.answer}`.toLowerCase().includes(query.trim().toLowerCase()))), [category, query]);
  usePageMeta("Frequently asked questions", "Find answers about Studio Belle appointments, services and client accounts.");

  return (
    <div className="content-page faq-page">
      <PageIntro eyebrow="A FEW ANSWERS" title="Good to know before you go."
        description="The practical details, in one place. If you still have a question, get in touch with the studio." />
      <section className="faq-layout" id="listing-results">
        <aside className="faq-aside"><p className="site-kicker">HELPFUL NOTES</p><h2>Before your visit.</h2>
          <p>We want it to feel easy from the first click. Browse a topic or search for the detail you need.</p>
          <Link className="site-underlined-link" to="/contact">Still need a hand? <span aria-hidden="true">↗</span></Link>
        </aside>
        <div className="faq-main">
          <label className="listing-search faq-search"><span aria-hidden="true">⌕</span>
            <input type="search" value={query} placeholder="Search a question" aria-label="Search frequently asked questions"
              onChange={event => updateListingParams(searchParams, setSearchParams, { q: event.target.value })} />
          </label>
          <div className="category-pills faq-categories" role="group" aria-label="Filter questions by topic">
            {categories.map(item => <button key={item} type="button" className={`category-pill ${item === category ? "active" : ""}`}
              aria-pressed={item === category}
              onClick={() => updateListingParams(searchParams, setSearchParams, { category: item === categories[0] ? "" : item })}>{item}</button>)}
          </div>
          {results.length ? <div className="faq-list">{results.map((item, index) => (
            <details className="faq-item" key={item.question} open={index === 0 && !query && category === categories[0]}>
              <summary><span>{item.question}</span><i aria-hidden="true">+</i></summary><p>{item.answer}</p>
            </details>
          ))}</div> : <EmptyState title="No answers found.">Try another search or topic.</EmptyState>}
        </div>
      </section>
      <section className="faq-bottom-cta"><p className="site-kicker">LET’S MAKE A PLAN</p><h2>Ready to find your time?</h2>
        <Link className="button button-primary" to="/book">Book a visit <span aria-hidden="true">↗</span></Link></section>
    </div>
  );
}
