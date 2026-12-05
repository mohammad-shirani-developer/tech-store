"use client";

import { useEffect, useState } from "react";

import { ARROW_UP_ICON } from "./ui/icons";
import { focusRingClasses } from "./ui/styles";

/* The button appears once the page is scrolled past this depth — deep
   enough that scrolling back by hand is tedious (the unpaginated catalog
   can run hundreds of cards), shallow enough that it shows up early on
   long pages. */
const SHOW_AFTER_PX = 400;

/**
 * Floating "back to top" button for long pages. It sits fixed in the
 * bottom-right corner (z-40, so the z-50 CartToast briefly overlays it
 * while a toast is showing), fades in after SHOW_AFTER_PX of scrolling
 * and smooth-scrolls back to the top, falling back to an instant jump
 * for users who opt out of motion.
 */
const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    /* rAF-throttled so long catalog pages don't run a setState on every
       scroll event. */
    let frame = 0;

    const sync = () => {
      frame = 0;
      setIsVisible(window.scrollY > SHOW_AFTER_PX);
    };

    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(sync);
      }
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  const scrollToTop = () => {
    /* behavior: "smooth" overrides the CSS reduced-motion rule, so the
       media query has to be checked explicitly and replaced with an
       instant jump for users who opt out of motion. */
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      className={`fixed bottom-4 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-900 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-gray-100 hover:shadow-xl focus:outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800 sm:bottom-6 sm:right-6 ${focusRingClasses} ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d={ARROW_UP_ICON}
        />
      </svg>
    </button>
  );
};

export default BackToTop;
