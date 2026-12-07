import Image from "next/image";

/**
 * Fixed-size sponsor creative for calculator pages. The fixed dimensions
 * reserve its complete space and prevent layout movement after load.
 */
export default function ElectriViewCalculatorBanner() {
  return (
    <aside
      aria-label="ElectriView advertisement"
      className="mb-8 hidden w-full md:block"
    >
      <a
        href="https://electriview.com/"
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        className="block h-[100px] w-full overflow-hidden rounded-md border border-stone-200 bg-[#f7f7f5] shadow-sm transition hover:border-[#1f3a5c] focus:outline-none focus:ring-2 focus:ring-[#1f3a5c] focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800"
        aria-label="Visit ElectriView, India's EV research platform (opens in a new tab)"
      >
        <Image
          src="/images/ads/electriview-300x100.jpeg"
          alt="ElectriView — Explore new EV car launches"
          width={1600}
          height={533}
          sizes="(min-width: 768px) 100vw, 0px"
          className="h-full w-full object-contain"
          priority
        />
      </a>
    </aside>
  );
}
