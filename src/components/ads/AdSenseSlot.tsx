"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { adConfig } from "@/src/config/ads";

type AdFormat = "auto" | "rectangle" | "horizontal" | "vertical" | "fluid";
const MIN_PRELOAD_DISTANCE_PX = 600;
type AdState = "pending" | "filled" | "optimized" | "empty";

interface AdSenseSlotProps {
  slot?: string;
  format?: AdFormat;
  responsive?: boolean;
  fixedSize?: boolean;
  className?: string;
  style?: CSSProperties;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

function defaultMinHeight(format: AdFormat) {
  if (format === "rectangle") return 250;
  if (format === "horizontal") return 90;
  if (format === "vertical") return 600;
  return 250;
}

/**
 * One manual AdSense placement with a reserved layout box.
 *
 * The unit enters AdSense's request queue only near the viewport. This keeps
 * below-the-fold ad requests from competing with calculator content while
 * avoiding cumulative layout shift when an ad arrives.
 */
export default function AdSenseSlot({
  slot,
  format = "auto",
  responsive = true,
  fixedSize = false,
  className = "",
  style,
}: AdSenseSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const [isEligible, setIsEligible] = useState(false);
  const [adState, setAdState] = useState<AdState>("pending");

  useEffect(() => {
    if (!slot || isEligible) return;
    const element = containerRef.current;
    if (!element) return;

    const hasRenderableSize = () =>
      element.offsetParent !== null &&
      element.clientWidth > 0 &&
      element.getClientRects().length > 0;
    const preloadDistance = Math.max(
      window.innerHeight,
      MIN_PRELOAD_DISTANCE_PX,
    );
    const isNearViewport = () => {
      const rect = element.getBoundingClientRect();
      return (
        rect.bottom >= -preloadDistance &&
        rect.top <= window.innerHeight + preloadDistance
      );
    };

    function activate() {
      if (!hasRenderableSize() || !isNearViewport()) return false;
      setIsEligible(true);
      intersectionObserver.disconnect();
      resizeObserver?.disconnect();
      return true;
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) activate();
      },
      { rootMargin: `${preloadDistance}px 0px`, threshold: 0 },
    );
    const resizeObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(activate)
      : undefined;

    if (activate()) return;

    intersectionObserver.observe(element);

    if (resizeObserver) {
      resizeObserver.observe(element);
    }
    window.addEventListener("resize", activate);

    return () => {
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", activate);
    };
  }, [isEligible, slot]);

  useEffect(() => {
    if (!slot || !isEligible || pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // Ad blockers and an unavailable AdSense script must never break page UI.
      pushed.current = true;
      // Defer the UI update out of the effect body to avoid a cascading
      // render while React is synchronising this external ad queue.
      window.setTimeout(() => setAdState("empty"), 0);
    }
  }, [isEligible, slot]);

  useEffect(() => {
    if (!slot || !isEligible) return;
    const element = insRef.current;
    if (!element) return;

    const updateState = () => {
      const status = element.getAttribute("data-ad-status");
      if (status === "filled" || element.querySelector("iframe")) {
        setAdState("filled");
      } else if (status === "unfill-optimized") {
        // Google may render an optimised/fallback outcome without a normal
        // display creative. Do not leave our loading layer over that content.
        setAdState("optimized");
      } else if (status === "unfilled") {
        setAdState("empty");
      }
    };

    updateState();
    const observer = new MutationObserver(updateState);
    observer.observe(element, {
      childList: true,
      attributes: true,
      attributeFilter: ["data-ad-status", "data-adsbygoogle-status"],
    });

    // Keep the reserved placeholder if an ad blocker or a no-fill response
    // never publishes an explicit status.
    const timeout = window.setTimeout(
      () => setAdState((current) => (current === "pending" ? "empty" : current)),
      60_000,
    );

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [isEligible, slot]);

  if (!slot) return null;

  const reservedMinHeight = style?.minHeight ?? style?.height ?? defaultMinHeight(format);
  const reservedStyle: CSSProperties = {
    width: style?.width ?? "100%",
    ...style,
    minHeight: reservedMinHeight,
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center transition-colors ${className}`.trim()}
      style={reservedStyle}
      data-ad-placement={format}
    >
      {adState !== "filled" && adState !== "optimized" && (
        <div
          className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center gap-2 bg-slate-50/80 ring-1 ring-inset ring-slate-200/70 dark:bg-slate-900/60 dark:ring-slate-700"
          aria-hidden="true"
        >
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-transparent border-r-orange-400 border-t-orange-400" />
          <span className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-slate-500 shadow-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400">
            AD
          </span>
        </div>
      )}
      {isEligible && (
        <ins
          ref={insRef}
          className="adsbygoogle relative z-10 block h-full w-full"
          style={reservedStyle}
          data-ad-client={adConfig.client}
          data-ad-slot={slot}
          {...(!fixedSize ? { "data-ad-format": format } : {})}
          {...(!fixedSize
            ? { "data-full-width-responsive": responsive ? "true" : "false" }
            : {})}
        />
      )}
    </div>
  );
}
