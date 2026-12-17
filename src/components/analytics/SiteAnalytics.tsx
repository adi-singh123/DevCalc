"use client";

import { useEffect } from "react";
import { adConfig } from "@/src/config/ads";

// Kept as a fallback so the production ad loader remains configured even when
// an environment variable has not yet been added in Vercel.
const ADSENSE_CLIENT = adConfig.client;

declare global {
  interface Window {
    __devcalcAdSenseLoaderInjected?: boolean;
    __devcalcAdSenseLoaderAttempts?: number;
    adsbygoogle?: unknown[];
  }
}

const MAX_ADSENSE_LOADER_ATTEMPTS = 2;

/**
 * Layout-managed AdSense loader. It mirrors the Phoenix SiteAnalytics pattern:
 * one idle-time script injection, then all manual slots use its shared queue.
 */
export default function SiteAnalytics() {
  useEffect(() => {
    const injectAdSense = () => {
      if (!ADSENSE_CLIENT || window.__devcalcAdSenseLoaderInjected) return;
      if (
        (window.__devcalcAdSenseLoaderAttempts ?? 0) >=
        MAX_ADSENSE_LOADER_ATTEMPTS
      ) {
        return;
      }
      if (document.getElementById("devcalc-adsense-loader")) {
        window.__devcalcAdSenseLoaderInjected = true;
        return;
      }

      window.__devcalcAdSenseLoaderAttempts =
        (window.__devcalcAdSenseLoaderAttempts ?? 0) + 1;
      window.__devcalcAdSenseLoaderInjected = true;
      window.adsbygoogle = window.adsbygoogle || [];

      const script = document.createElement("script");
      script.id = "devcalc-adsense-loader";
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`;
      script.onerror = () => {
        script.remove();
        window.__devcalcAdSenseLoaderInjected = false;

        // Recover once from a transient network failure. The queued ad slots
        // remain in adsbygoogle and are consumed if the retry loads. Do not
        // retry indefinitely when a blocker or network policy prevents access.
        if (
          (window.__devcalcAdSenseLoaderAttempts ?? 0) <
          MAX_ADSENSE_LOADER_ATTEMPTS
        ) {
          window.setTimeout(injectAdSense, 1_000);
        }
      };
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
