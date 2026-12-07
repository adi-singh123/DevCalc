import Image from "next/image";

/**
 * Fixed-size sponsor creative for calculator pages. The fixed dimensions
 * reserve its complete space and prevent layout movement after load.
 */
export default function ElectriViewCalculatorBanner() {
  return (
    <aside
      aria-label="Sponsored link"
      className="mb-8 hidden w-[300px] md:block"
    >
      <p className="mb-1 text-center text-[10px] font-medium uppercase tracking-[0.12em] text-stone-500 dark:text-slate-400">
        Sponsored
      </p>
      <a
        href="https://electriview.com/"
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        className="block h-[100px] w-[300px] overflow-hidden rounded-md border border-stone-200 bg-stone-100 shadow-sm transition hover:border-[#1f3a5c] focus:outline-none focus:ring-2 focus:ring-[#1f3a5c] focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800"
        aria-label="Visit ElectriView, India's EV research platform (opens in a new tab)"
      >
        <Image
          src="/images/ads/electriview-300x100.jpeg"
          alt="ElectriView — Explore new EV car launches"
          width={300}
          height={100}
          sizes="300px"
          className="h-full w-full object-cover"
          priority
        />
      </a>
    </aside>
  );
}
