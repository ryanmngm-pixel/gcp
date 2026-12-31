/*
  Remembers how far down each visited page was, so Back returns there. The browser can't do this itself here:
  the new page is drawn after it has already tried. Kept for the tab, so it also survives leaving the site.
*/
const STORE = "gcp-scroll";

const positions = (() => {
  try { return JSON.parse(sessionStorage.getItem(STORE)) || {}; } catch { return {}; }
})();

// Each history entry gets its own id, so the same page visited twice keeps two positions
export function entryKey() {
  const known = window.history.state?.key;
  if (known) return known;
  const key = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  window.history.replaceState({ ...window.history.state, key }, "");
  return key;
}

export const savedPosition = (key) => positions[key];

export function rememberPosition(key) {
  positions[key] = window.scrollY;
  try { sessionStorage.setItem(STORE, JSON.stringify(positions)); } catch { /* storage is full or blocked */ }
}

// Goes to a saved position, else the section in the address, else the top. "instant" skips the site's smooth
// scrolling, which phones cut short when the page changes underneath it.
export function placeScroll(saved) {
  let section = window.location.hash.slice(1);
  try { section = decodeURIComponent(section); } catch { /* keep the original fragment */ }
  const target = saved === undefined && section ? document.getElementById(section) : null;
  const apply = () => (target
    ? target.scrollIntoView({ behavior: "instant" })
    : window.scrollTo({ top: saved ?? 0, behavior: "instant" }));

  apply();
  if (!target && !saved) return undefined;

  // Articles, dates and photos can still change the page's height: hold the spot until someone takes over
  const observer = new ResizeObserver(apply);
  const takeover = ["wheel", "touchstart", "pointerdown", "keydown"];
  const stop = () => {
    observer.disconnect();
    clearTimeout(timer);
    takeover.forEach((name) => window.removeEventListener(name, stop));
  };
  const timer = setTimeout(stop, 4000);
  takeover.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  observer.observe(document.body);
  return stop;
}
