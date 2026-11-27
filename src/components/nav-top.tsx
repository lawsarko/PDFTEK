"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Every page opens at its top.
 *
 * After a link takes you to another page, the window is put back at the top (and kept there while
 * the page settles), whatever a phone browser, a late image or an auto-focused box would otherwise
 * do. Back and Forward keep their usual "return to where you were", and links to a section
 * (/#faq) still go to that section.
 *
 * A thin bar also runs along the top from the moment a link is tapped, so a slow connection
 * never looks like nothing happened.
 */
export function NavTop() {
  const pathname = usePathname();
  const first = useRef(true);
  const popped = useRef(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onPop = () => {
      popped.current = true;
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === location.pathname) return; // same page (a section, a tab or a filter)
      setLoading(true);
    };
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    setLoading(false);
    if (first.current) {
      first.current = false;
      return;
    }
    if (popped.current) {
      popped.current = false;
      return;
    }
    if (window.location.hash) return;
    let userScrolled = false;
    const top = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    top();
    // Keep it there while the new page lays out (fonts, images and late content can push it down).
    const frame = requestAnimationFrame(top);
    const timers = [60, 200, 450].map((ms) => setTimeout(() => window.scrollY > 0 && !userScrolled && top(), ms));
    const mark = () => {
      userScrolled = true;
    };
    window.addEventListener("wheel", mark, { passive: true });
    window.addEventListener("touchmove", mark, { passive: true });
    window.addEventListener("keydown", mark);
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      window.removeEventListener("wheel", mark);
      window.removeEventListener("touchmove", mark);
      window.removeEventListener("keydown", mark);
    };
  }, [pathname]);

  // A link that never navigates (an error, a download) shouldn't leave the bar running.
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 15000);
    return () => clearTimeout(t);
  }, [loading]);

  return loading ? <div className="nav-progress" role="progressbar" aria-label="Loading" /> : null;
}
