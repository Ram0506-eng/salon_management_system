import { Link } from "react-router-dom";

export default function PageIntro({ eyebrow, title, description, image, imageAlt, action, breadcrumbs = [] }) {
  return (
    <header className={`page-intro ${image ? "page-intro-with-image" : ""}`}>
      {image && <img className="page-intro-image" src={image} alt={imageAlt || ""} loading="eager" width="1800" height="850" />}
      {image && <span className="page-intro-shade" />}
      <div className="page-intro-content">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          {breadcrumbs.map(([label, path]) => <span key={label}><i aria-hidden="true">/</i>{path ? <Link to={path}>{label}</Link> : <strong aria-current="page">{label}</strong>}</span>)}
        </nav>
        <p className="site-kicker">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="page-intro-description">{description}</p>}
        {action && <div className="page-intro-action">{action}</div>}
      </div>
      {image && <span className="page-intro-number">STUDIO BELLE <i>·</i> {eyebrow}</span>}
    </header>
  );
}
