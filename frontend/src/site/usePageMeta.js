import { useEffect } from "react";

function setMeta(selector, attribute, value, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, value);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

export default function usePageMeta(title, description) {
  useEffect(() => {
    document.title = `${title} | Studio Belle`;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", `${title} | Studio Belle`);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
  }, [description, title]);
}
