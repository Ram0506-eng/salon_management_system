import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function useReveal(dependency) {
  const { key } = useLocation();

  useEffect(() => {
    const items = [...document.querySelectorAll("[data-reveal]")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach(item => item.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    items.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, [dependency, key]);
}
