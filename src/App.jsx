
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PublishedHome from "./components/PublishedHome";
import PublishedPage from "./components/PublishedPage";

import About from "./pages/About";
import News from "./pages/News";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import Volunteer from "./pages/Volunteer";
import Register from "./pages/Register";
import Donate from "./pages/Donate";
import Article from "./pages/Article";
import { articles, findArticle } from "./news";
import { publicPages } from "./publicPages";
import Dev from "./pages/Dev";

import "./index.css";
import "./App.css";
import "./GcpEditorial.css";

const routes = {
  "/": () => <PublishedHome />,
  "/about": () => (
    <PublishedPage pageId="about" component={About} />
  ),
  "/galleries": () => (
    <PublishedPage pageId="trips" contentKey="gallery_visual" component={Gallery} />
  ),
  "/volunteer": () => (
    <PublishedPage pageId="volunteer" component={Volunteer} />
  ),
  "/register": () => (
    <PublishedPage pageId="register" component={Register} />
  ),
  "/donate": () => (
    <PublishedPage pageId="donate" component={Donate} />
  ),
  "/news": () => (
    <PublishedPage pageId="news" component={News} />
  ),
  "/contact": () => (
    <PublishedPage pageId="contact" component={Contact} />
  ),
  // One page per article; photos edited in the Studio for a story card carry over to its page
  ...Object.fromEntries(articles.map(({ slug }) => [
    "/news/" + slug,
    () => <PublishedPage key={slug} pageId={"article_" + slug} contentKey="news_visual" component={Article} />,
  ])),
};

function normalizePath(path) {
  return path.replace(/\/+$/, "") || "/";
}

function resolvePath(path) {
  const normalized = normalizePath(path);
  return ["/gallery", "/trips"].includes(normalized) ? "/galleries" : normalized;
}

export default function App() {
  const [path, setPath] = useState(() =>
    resolvePath(window.location.pathname)
  );

  useEffect(() => {
    function handleLocationChange() {
      const nextPath = resolvePath(window.location.pathname);

      if (normalizePath(window.location.pathname) !== nextPath) {
        window.history.replaceState(
          {},
          "",
          nextPath + window.location.search + window.location.hash
        );
      }

      setPath(nextPath);
      if (!window.location.hash) window.scrollTo(0, 0);
    }

    function handleLinkClick(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target.closest("a[href]");

      if (
        !anchor ||
        anchor.target ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      const url = new URL(anchor.href);

      if (url.origin !== window.location.origin || (!Object.hasOwn(routes, resolvePath(url.pathname)) && url.pathname !== "/dev")) return;
      if (url.pathname === window.location.pathname && url.hash) return;

      event.preventDefault();

      const nextPath = resolvePath(url.pathname);

      if (
        nextPath !== resolvePath(window.location.pathname)
      ) {
        window.history.pushState(
          {},
          "",
          nextPath + url.search + url.hash
        );
      }

      handleLocationChange();
    }

    window.addEventListener("popstate", handleLocationChange);
    document.addEventListener("click", handleLinkClick);

    handleLocationChange();

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      document.removeEventListener("click", handleLinkClick);
    };
  }, []);

  useEffect(() => {
    const page = publicPages.find(({ href }) => href === path);
    const article = path.startsWith("/news/") && findArticle(path.slice(6));
    const title = article?.title ?? page?.label ?? { "/dev": "Studio", "/register": "Trip registration" }[path] ?? "Page not found";
    const description = article?.dek ?? page?.description ?? publicPages[0].description;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    // Keep the Studio and missing pages out of search results
    document.querySelector('meta[name="robots"]')?.setAttribute("content", page || article ? "index, follow, max-image-preview:large" : "noindex");
    if (window.location.hash) {
      let section = window.location.hash.slice(1);
      try { section = decodeURIComponent(section); } catch { /* keep the original fragment */ }
      document.getElementById(section)?.scrollIntoView();
    }
    document.title = path === "/"
      ? "Guatemala Children's Project"
      : `${title} | Guatemala Children's Project`;
  }, [path]);

  if (path === "/dev") {
    return <Dev />;
  }

  const Page = Object.hasOwn(routes, path) ? routes[path] : null;

  return (
    <div className="site-shell">
      <Navbar path={path} />

      <main id="main-content">
        {Page ? (
          <Page />
        ) : (
          <section className="not-found container">
            <span className="eyebrow">
              404 — PAGE NOT FOUND
            </span>

            <h1>
              Looks like you've taken a wrong turn.
            </h1>

            <p>
              The page you're looking for doesn't exist.
            </p>

            <a className="button button-dark" href="/">
              Back to home
            </a>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
