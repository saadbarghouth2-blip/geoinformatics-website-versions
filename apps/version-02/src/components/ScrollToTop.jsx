import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

function forceScrollTop() {
  window.scrollTo(0, 0);
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export default function ScrollToTop() {
  const { pathname, key } = useLocation();

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useLayoutEffect(() => {
    // Some mobile browsers restore scroll after initial paint, so we enforce top more than once.
    forceScrollTop();
    const timer = setTimeout(forceScrollTop, 50);

    return () => {
      clearTimeout(timer);
    };
  }, [pathname, key]);

  return null;
}

