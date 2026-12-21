"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Calculator pages share the same dynamic route. Without an explicit reset,
 * browsers can retain the scroll position from the directory or prior tool.
 * Each calculator should always start with its title and form in view.
 */
export default function CalculatorRouteScrollTop() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}
