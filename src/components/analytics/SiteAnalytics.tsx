"use client";

import { useEffect } from "react";

// Kept as a fallback so the production ad loader remains configured even when
// an environment variable has not yet been added in Vercel.
const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-3757135541422436";

declare global {
  interface Window {
    __devcalcAdSenseLoaderInjected?: boolean;
    adsbygoogle?: unknown[];
  }
}

/**
 * Layout-managed AdSense loader. It mirrors the Phoenix SiteAnalytics pattern:
 * one idle-time script injection, then all manual slots use its shared queue.
 */
export default function SiteAnalytics() {
  useEffect(() => {
    const injectAdSense = () => {
      if (!ADSENSE_CLIENT || window.__devcalcAdSenseLoaderInjected) return;
      if (document.getElementById("devcalc-adsense-loader")) {
        window.__devcalcAdSenseLoaderInjected = true;
        return;
      }

      window.__devcalcAdSenseLoaderInjected = true;
      window.adsbygoogle = window.adsbygoogle || [];

      const script = document.createElement("script");
      script.id = "devcalc-adsense-loader";
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`;
      document.head.appendChild(script);
    };

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(injectAdSense, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timer = window.setTimeout(injectAdSense, 200);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
