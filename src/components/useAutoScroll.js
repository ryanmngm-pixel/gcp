import { useEffect } from "react";

const SPEED = 40; // pixels per second
const RESUME_AFTER = 2500; // ms after someone stops touching or scrolling it

/*
  Glides a horizontal scroller to the end, then back to the start, over and over.
  Pauses while it's hovered, focused, touched, scrolled by hand, off screen, or the tab is hidden;
  never runs for people who ask for reduced motion.
*/
export default function useAutoScroll(ref, enabled = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    let direction = 1;
    let pos = el.scrollLeft;
    let visible = false;
    let hovered = false;
    let focused = false;
    let heldUntil = 0;

    const running = () => visible && !hovered && !focused && !document.hidden && performance.now() > heldUntil;

    function tick(now) {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(now - last, 64) : 0;
      last = now;
      const active = running();
      if (!active) { last = 0; return; }
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      pos += direction * SPEED * dt / 1000;
      if (pos >= max) { pos = max; direction = -1; }
      if (pos <= 0) { pos = 0; direction = 1; }
      el.scrollLeft = pos;
    }

    // A scroll we didn't make means a person is scrolling: hold, then carry on from where they left it
    function onScroll() {
      if (Math.abs(el.scrollLeft - pos) < 2) return;
      pos = el.scrollLeft;
      heldUntil = performance.now() + RESUME_AFTER;
    }
    const hold = () => { heldUntil = performance.now() + RESUME_AFTER; pos = el.scrollLeft; };
    const enter = () => { hovered = true; };
    const leave = () => { hovered = false; pos = el.scrollLeft; };
    const focusIn = () => { focused = true; };
    const focusOut = () => { focused = false; pos = el.scrollLeft; };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", hold);
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("wheel", hold, { passive: true });
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    // Snapping to photos would fight the glide
    el.classList.add("has-auto-scroll");
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.classList.remove("has-auto-scroll");
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", hold);
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("wheel", hold);
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
    };
  }, [ref, enabled]);
}
