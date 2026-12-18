import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const siteUrl = (import.meta.env.VITE_SITE_URL || "").replace(/\/+$/, "");

function setMeta(attribute, key, content) {
  const selector = `meta[${attribute}="${key}"]`;
  let element = document.head.querySelector(selector);

  if (!content) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setCanonical(pathname) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!siteUrl) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", new URL(pathname, `${siteUrl}/`).toString());
}

function PageMetadata({ title, description, image }) {
  const { pathname } = useLocation();

  useEffect(() => {
    const summary = String(description || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    let socialImage = "";
    if (image?.startsWith("http")) socialImage = image;
    else if (image && siteUrl) socialImage = new URL(image, `${siteUrl}/`).toString();
    document.title = title;
    setMeta("name", "description", summary);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", summary);
    setMeta("property", "og:url", siteUrl ? new URL(pathname, `${siteUrl}/`).toString() : "");
    setMeta("property", "og:image", socialImage);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", summary);
    setMeta("name", "twitter:card", socialImage ? "summary_large_image" : "summary");
    setCanonical(pathname);
  }, [description, image, pathname, title]);

  return null;
}

export default PageMetadata;
