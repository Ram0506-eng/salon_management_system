import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Pagination, { updateListingParams } from "./Pagination.jsx";
import PageIntro from "./PageIntro.jsx";
import { EmptyState } from "./PageState.jsx";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { galleryCategories, galleryItems } from "./siteData.js";

export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeId, setActiveId] = useState("");
  const lastTrigger = useRef(null);
  const lightboxCloseButton = useRef(null);
  const selectedCategory = searchParams.get("category") || galleryCategories[0];
  const filteredItems = useMemo(() => selectedCategory === galleryCategories[0]
    ? galleryItems
    : galleryItems.filter(item => item.category === selectedCategory), [selectedCategory]);
  const activeIndex = filteredItems.findIndex(item => item.id === activeId);
  const activeItem = activeIndex >= 0 ? filteredItems[activeIndex] : null;
  usePageMeta("Style moodboard", "Explore a curated moodboard of hair and beauty references. Images are editorial inspiration, not client portfolio work.");
  useReveal(selectedCategory);

  useEffect(() => {
    if (!activeItem) return undefined;
    document.body.style.overflow = "hidden";
    lightboxCloseButton.current?.focus();
    return () => {
      document.body.style.overflow = "";
      lastTrigger.current?.focus();
    };
  }, [Boolean(activeItem)]);

  useEffect(() => {
    if (!activeItem) return undefined;
    const handleKey = event => {
      if (event.key === "Escape") setActiveId("");
      if (event.key === "ArrowRight") setActiveId(filteredItems[(activeIndex + 1) % filteredItems.length].id);
      if (event.key === "ArrowLeft") setActiveId(filteredItems[(activeIndex - 1 + filteredItems.length) % filteredItems.length].id);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [activeIndex, activeItem, filteredItems]);

  function showImage(item, event) {
    lastTrigger.current = event.currentTarget;
    setActiveId(item.id);
  }

  function closeLightbox() {
    setActiveId("");
  }

  function moveLightbox(direction) {
    const nextIndex = (activeIndex + direction + filteredItems.length) % filteredItems.length;
    setActiveId(filteredItems[nextIndex].id);
  }

  return (
    <div className="content-page gallery-page">
      <PageIntro eyebrow="STYLE MOODBOARD" title="A starting point for your next look."
        description="A collection of editorial references to help you notice the shapes, textures and finishes you are drawn to."
        image="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1800&q=85"
        imageAlt="Editorial beauty portrait in warm natural light" />
      <section className="gallery-introduction" data-reveal>
        <p className="site-kicker">GATHER A FEW IDEAS</p>
        <p>Save a look you like and bring it to your consultation. The images here are a moodboard only; they are not photographs of Studio Belle clients or a record of salon results.</p>
      </section>
      <section className="listing-section" id="listing-results">
        <div className="listing-header"><div><p className="site-kicker">THE MOODBOARD</p><h2>Looks to explore</h2></div>
          <span className="editorial-disclaimer">Editorial inspiration · not client work</span></div>
        <div className="category-pills gallery-category-pills" role="group" aria-label="Filter moodboard by style">
          {galleryCategories.map(category => <button key={category} type="button"
            className={`category-pill ${selectedCategory === category ? "active" : ""}`}
            aria-pressed={selectedCategory === category}
            onClick={() => updateListingParams(searchParams, setSearchParams, { category: category === galleryCategories[0] ? "" : category })}>{category}</button>)}
        </div>
        {filteredItems.length ? <Pagination items={filteredItems} label="looks">
          {pageItems => <div className="moodboard-grid">{pageItems.map((item, index) => (
            <button type="button" className={`moodboard-card moodboard-${item.shape}`} key={item.id}
              onClick={event => showImage(item, event)} aria-label={`View ${item.title}`}>
              <img src={item.image} alt={item.alt} loading="lazy" width="1000" height="1200" />
              <span className="moodboard-caption"><span>{item.category}</span><strong>{item.title}</strong><i aria-hidden="true">↗</i></span>
            </button>
          ))}</div>}
        </Pagination> : <EmptyState title="No images in this category.">Try another style filter.</EmptyState>}
      </section>
      {activeItem && <div className="lightbox-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) closeLightbox(); }}>
        <section className="lightbox" role="dialog" aria-modal="true" aria-label={`${activeItem.title}, image ${activeIndex + 1} of ${filteredItems.length}`}>
          <button ref={lightboxCloseButton} type="button" className="lightbox-close" onClick={closeLightbox} aria-label="Close image viewer">×</button>
          <button type="button" className="lightbox-arrow lightbox-previous" onClick={() => moveLightbox(-1)} aria-label="Previous image">‹</button>
          <img src={activeItem.image} alt={activeItem.alt} />
          <button type="button" className="lightbox-arrow lightbox-next" onClick={() => moveLightbox(1)} aria-label="Next image">›</button>
          <div className="lightbox-caption"><span>{activeItem.category}</span><strong>{activeItem.title}</strong><small>{activeIndex + 1} / {filteredItems.length}</small></div>
        </section>
      </div>}
    </div>
  );
}
