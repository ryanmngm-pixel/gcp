
import { useEffect, useLayoutEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PublishedHome from "./components/PublishedHome";
import PublishedPage from "./components/PublishedPage";

import About from "./pages/About";
import Projects from "./pages/Projects";
import News from "./pages/News";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import Volunteer from "./pages/Volunteer";
import Register from "./pages/Register";
import Donate from "./pages/Donate";
import Article from "./pages/Article";
import { publicPages } from "./publicPages";
import { entryKey, placeScroll, rememberPosition, savedPosition } from "./scroll";
import Dev from "./pages/Dev";

import "./index.css";
import "./App.css";
import "./GcpEditorial.css";

const routes = {
  "/": () => <PublishedHome />,
  "/about": () => (
    <PublishedPage pageId="about" component={About} />
  ),
  "/projects": () => <Projects />,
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
};

// Articles are managed in the Studio, so any /news/<slug> goes to the article page, which shows a 404 for unknown slugs
function routeFor(path) {
  if (Object.hasOwn(routes, path)) return routes[path];
  if (/^\/news\/[a-z0-9-]+$/.test(path)) return renderArticle;
  return null;
}

const renderArticle = (path) => <Article key={path} />;

function normalizePath(path) {
  return path.replace(/\/+$/, "") || "/";
}

function resolvePath(path) {
  const normalized = normalizePath(path);
  return ["/gallery", "/trips"].includes(normalized) ? "/galleries" : normalized;
}

export default function App() {
  const [place, setPlace] = useState(() => ({
    path: resolvePath(window.location.pathname),
    saved: savedPosition(entryKey()),
  }));
  const { path } = place;

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    let entry = entryKey();
    const remember = () => rememberPosition(entry);

    function showLocation(restore) {
      const nextPath = resolvePath(window.location.pathname);

      if (normalizePath(window.location.pathname) !== nextPath) {
        window.history.replaceState(
          window.history.state,
          "",
          nextPath + window.location.search + window.location.hash
        );
      }

      entry = entryKey();
      setPlace({ path: nextPath, saved: restore ? savedPosition(entry) : undefined });
    }

    function handlePopState() {
      remember();
      showLocation(true);
    }

    // Back from another website: the browser can bring this page back asleep, without its position
    function handlePageShow(event) {
      if (event.persisted) showLocation(true);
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

      if (url.origin !== window.location.origin || (!routeFor(resolvePath(url.pathname)) && url.pathname !== "/dev")) return;

      event.preventDefault();

      const next = resolvePath(url.pathname) + url.search + url.hash;
      const { pathname, search, hash } = window.location;

      // A link to the page you're already on glides back up
      if (next === pathname + search + hash && !hash) {
        window.scrollTo(0, 0);
        return;
      }

      remember();
      if (next !== pathname + search + hash) window.history.pushState({}, "", next);
      showLocation(false);
    }

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("pagehide", remember);
    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("click", handleLinkClick);

    showLocation(true);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("pagehide", remember);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("click", handleLinkClick);
    };
  }, []);

  // Once the new page is on screen. The Studio always opens at the top.
  useLayoutEffect(() => placeScroll(place.path === "/dev" ? undefined : place.saved), [place]);

  useEffect(() => {
    // Article pages set their own title and description once the article has loaded
    if (path.startsWith("/news/")) return;
    const page = publicPages.find(({ href }) => href === path);
    const title = page?.label ?? { "/dev": "Studio", "/register": "Trip registration" }[path] ?? "Page not found";
    document.querySelector('meta[name="description"]')?.setAttribute("content", page?.description ?? publicPages[0].description);
    // Keep the Studio, the registration link and missing pages out of search results
    document.querySelector('meta[name="robots"]')?.setAttribute("content", page ? "index, follow, max-image-preview:large" : "noindex");
    document.title = path === "/"
      ? "Guatemala Children's Project"
      : `${title} | Guatemala Children's Project`;
  }, [path]);

  if (path === "/dev") {
    return <Dev />;
  }

  const page = routeFor(path)?.(path);

  return (
    <div className="site-shell">
      <Navbar path={path} />

      <main id="main-content">
        {page ?? (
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
