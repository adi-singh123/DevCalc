import Image from "next/image";

/** A small trust section shown once on the homepage, after calculator categories. */
export default function ProudlyFeaturedOn() {
  return (
    <section className="bg-[#f1ece3] pb-16 dark:bg-slate-950" aria-labelledby="featured-on-title">
      <div className="mx-auto max-w-7xl px-4">
        <div className="rounded-2xl border border-stone-200 bg-[#faf7f0] px-5 py-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:px-8">
          <h2 id="featured-on-title" className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Proudly Featured On
          </h2>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <a
              href="https://launchbuff.com"
              target="_blank"
              rel="noopener noreferrer"
              title="Featured on LaunchBuff"
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 transition hover:border-[#1f3a5c]/40 hover:shadow-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <h3 className="sr-only">LaunchBuff</h3>
              <Image
                src="https://launchbuff.com/badge-featured-light.svg"
                alt="Featured on LaunchBuff"
                width={200}
                height={60}
                className="h-auto w-[170px] sm:w-[200px]"
              />
            </a>
            <a
              href="https://tools.cafe"
              target="_blank"
              rel="noopener noreferrer"
              title="Featured on tools.cafe"
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 transition hover:border-[#1f3a5c]/40 hover:shadow-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <h3 className="sr-only">tools.cafe</h3>
              {/* tools.cafe supplies this external badge as a raster/SVG image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://tools.cafe/b/light.svg"
                alt="Featured on tools.cafe"
                width={200}
                height={60}
                loading="lazy"
                className="h-auto w-[170px] sm:w-[200px]"
              />
            </a>
            <a
              href="https://www.alltoolsdirectory.com/tools/devcalc-c52201"
              target="_blank"
              rel="noopener noreferrer"
              data-atd-token="4deef4c152dac7d0d350f42ed4bf0e67"
              title="Featured on AllToolsDirectory"
              className="rounded-xl border border-stone-200 bg-white px-4 py-3 transition hover:border-[#1f3a5c]/40 hover:shadow-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <h3 className="sr-only">AllToolsDirectory</h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://www.alltoolsdirectory.com/badges/featured-on.svg"
                alt="Featured on AllToolsDirectory"
                width={160}
                height={60}
                loading="lazy"
                className="h-auto w-[150px] sm:w-[160px]"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
