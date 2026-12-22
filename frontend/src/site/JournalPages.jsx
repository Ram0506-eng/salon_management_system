import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Pagination, { updateListingParams } from "./Pagination.jsx";
import PageIntro from "./PageIntro.jsx";
import { EmptyState } from "./PageState.jsx";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { articles, journalCategories, slugify } from "./siteData.js";

function articleDate(value) {
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

export function JournalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || journalCategories[0];
  const query = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "latest";
  usePageMeta("Journal", "Thoughtful notes on hair, care and making a salon visit your own.");
  useReveal(category);

  const results = useMemo(() => {
    let list = articles.filter(article => category === journalCategories[0] || article.category === category);
    const term = query.trim().toLowerCase();
    if (term) list = list.filter(article => `${article.title} ${article.excerpt} ${article.category}`.toLowerCase().includes(term));
    return [...list].sort((a, b) => sort === "oldest"
      ? a.published.localeCompare(b.published)
      : b.published.localeCompare(a.published));
  }, [category, query, sort]);

  return (
    <div className="content-page journal-page">
      <PageIntro eyebrow="THE STUDIO JOURNAL" title="A few good things to know."
        description="Notes on hair, the little rituals that help, and how to make the most of the time you spend in the chair." />
      <section className="journal-lead" data-reveal>
        <img src={articles[0].image} alt={articles[0].alt} width="1200" height="780" />
        <div><p className="site-kicker">A NOTE FROM THE STUDIO</p><h2>{articles[0].title}</h2><p>{articles[0].excerpt}</p>
          <span className="journal-date">{articleDate(articles[0].published)} <i /> {articles[0].readMinutes} min read</span>
          <Link className="site-underlined-link" to={`/journal/${articles[0].slug}`}>Read the story <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="listing-section" id="listing-results">
        <div className="listing-header">
          <div><p className="site-kicker">STUDIO NOTES</p><h2>Read at your own pace.</h2></div>
          <label className="listing-search"><span aria-hidden="true">⌕</span>
            <input type="search" value={query} placeholder="Search the journal" aria-label="Search journal articles"
              onChange={event => updateListingParams(searchParams, setSearchParams, { q: event.target.value })} />
          </label>
        </div>
        <div className="listing-toolbar">
          <div className="category-pills" role="group" aria-label="Filter journal by category">
            {journalCategories.map(item => <button key={item} type="button" className={`category-pill ${category === item ? "active" : ""}`}
              aria-pressed={category === item}
              onClick={() => updateListingParams(searchParams, setSearchParams, { category: item === journalCategories[0] ? "" : item })}>{item}</button>)}
          </div>
          <label className="sort-control">SORT
            <select value={sort} onChange={event => updateListingParams(searchParams, setSearchParams, { sort: event.target.value === "latest" ? "" : event.target.value })}><option value="latest">Latest first</option><option value="oldest">Oldest first</option></select>
          </label>
        </div>
        {results.length ? <Pagination items={results} label="stories">
          {pageItems => <div className="journal-card-grid">{pageItems.map(article => (
            <article className="journal-card" data-reveal key={article.slug}>
              <Link className="journal-card-image" to={`/journal/${article.slug}`}><img src={article.image} alt={article.alt} loading="lazy" width="900" height="640" /></Link>
              <p className="journal-card-meta">{article.category}<i />{articleDate(article.published)}<i />{article.readMinutes} min read</p>
              <h2><Link to={`/journal/${article.slug}`}>{article.title}</Link></h2>
              <p>{article.excerpt}</p>
              <Link className="site-underlined-link" to={`/journal/${article.slug}`}>Read more <span aria-hidden="true">↗</span></Link>
            </article>
          ))}</div>}
        </Pagination> : <EmptyState title="No stories found.">Try a different search or category.</EmptyState>}
      </section>
    </div>
  );
}

export function ArticlePage() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);
  const article = articles.find(item => item.slug === slug);
  const index = articles.indexOf(article);
  const previous = index > 0 ? articles[index - 1] : null;
  const next = index >= 0 && index < articles.length - 1 ? articles[index + 1] : null;
  usePageMeta(article?.title || "Journal story", article?.excerpt || "Studio Belle journal.");
  useReveal(slug);

  async function shareArticle() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: article.title, text: article.excerpt, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    } catch (error) {
      if (error.name !== "AbortError") setCopied(false);
    }
  }

  if (!article) return <div className="content-page"><EmptyState title="We couldn’t find that story."><Link to="/journal">Back to the journal</Link></EmptyState></div>;
  return (
    <article className="content-page article-page">
      <PageIntro eyebrow={article.category} title={article.title} description={article.excerpt}
        breadcrumbs={[["Journal", "/journal"], [article.title]]} />
      <header className="article-heading">
        <div className="article-byline"><span>STUDIO BELLE EDITORS</span><i />{articleDate(article.published)}<i />{article.readMinutes} min read</div>
        <button type="button" className="article-share" onClick={shareArticle}>{copied ? "Link copied" : "Share story"} <span aria-hidden="true">↗</span></button>
      </header>
      <figure className="article-hero-image"><img src={article.image} alt={article.alt} width="1600" height="900" fetchPriority="high" /></figure>
      <div className="article-layout">
        <aside className="article-side-note"><span className="site-kicker">IN THIS STORY</span><p>{article.category}</p><p>{article.readMinutes} minute read</p></aside>
        <div className="article-body">
          <p className="article-lede">{article.excerpt}</p>
          {article.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
          <blockquote>“The most useful advice is the advice that fits your life.”</blockquote>
          <p>If you would like to talk through your own routine or ideas, bring them to your next consultation. A good conversation is always a useful place to begin.</p>
          <Link className="button button-primary" to="/book">Find a time at the studio <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <nav className="article-neighbours" aria-label="More journal stories">
        {previous ? <Link to={`/journal/${previous.slug}`}><span>← PREVIOUS STORY</span><strong>{previous.title}</strong></Link> : <span />}
        {next ? <Link to={`/journal/${next.slug}`}><span>NEXT STORY →</span><strong>{next.title}</strong></Link> : <span />}
      </nav>
    </article>
  );
}

export { slugify };
