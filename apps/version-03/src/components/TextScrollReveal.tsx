import { useEffect } from "react";

/** Adds a restrained, one-time reveal to off-screen editorial text. */
export default function TextScrollReveal() {
  useEffect(() => {
    const root = document.querySelector("main");
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || motionPreference.matches || !("IntersectionObserver" in window)) return;

    const pending = new Set<HTMLElement>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        element.classList.add("text-scroll-visible");
        pending.delete(element);
        observer.unobserve(element);
      }
    }, { rootMargin: "0px 0px -32px 0px", threshold: 0.05 });

    const scan = () => {
      root.querySelectorAll<HTMLElement>("h1, h2, h3, p").forEach((element) => {
        if (element.dataset.scrollRevealPrepared || element.closest("#hero, [data-custom-reveal], [data-testid^='scrolly-'], button, a, [role='tab'], [aria-hidden='true']")) return;
        const rect = element.getBoundingClientRect();
        // Never hide text already on screen or in a collapsed/hidden panel.
        if (rect.width === 0 || rect.height === 0 || rect.top <= window.innerHeight + 24) return;
        element.dataset.scrollRevealPrepared = "true";
        element.classList.add("text-scroll-reveal");
        pending.add(element);
        observer.observe(element);
      });
    };

    scan();
    const mutations = new MutationObserver(scan);
    mutations.observe(root, { childList: true, subtree: true });
    const handleMotionChange = () => {
      if (!motionPreference.matches) return;
      pending.forEach((element) => element.classList.add("text-scroll-visible"));
      pending.clear();
      observer.disconnect();
      mutations.disconnect();
    };
    motionPreference.addEventListener("change", handleMotionChange);
    return () => {
      pending.forEach((element) => element.classList.add("text-scroll-visible"));
      observer.disconnect();
      mutations.disconnect();
      motionPreference.removeEventListener("change", handleMotionChange);
    };
  }, []);
  return null;
}
