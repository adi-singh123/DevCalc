import Link from "next/link";
import { ArrowUpRight, Calculator } from "lucide-react";
import { getCalculatorDirectory } from "@/src/lib/calculators/repository";

type Props = {
  calculatorSlugs: string[];
  title?: string;
};

/** Server-rendered related calculator section. The CMS controls the slugs. */
export default async function RelatedCalculators({
  calculatorSlugs,
  title = "Related calculators",
}: Props) {
  if (!calculatorSlugs.length) return null;

  const directory = await getCalculatorDirectory();
  const calculators = calculatorSlugs
    .map((slug) => directory.find((calculator) => calculator.slug === slug))
    .filter((calculator): calculator is NonNullable<typeof calculator> => Boolean(calculator));

  if (!calculators.length) return null;

  return (
    <section className="mt-12" aria-labelledby="related-calculators-title">
      <div>
        <div>
          <h2 id="related-calculators-title" className="text-2xl font-bold text-[#172a45] dark:text-white">{title}</h2>
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {calculators.map((calculator) => (
          <Link
            key={calculator.slug}
            href={`/${calculator.slug}`}
            className="group rounded-2xl border border-stone-200 bg-[#f4f5f7] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1f3a5c]/40 hover:bg-[#eef1f5] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf2f8] text-[#1f3a5c] dark:bg-slate-800 dark:text-blue-300"><Calculator size={18} aria-hidden="true" /></span>
              <ArrowUpRight size={17} className="text-stone-400 transition group-hover:text-[#1f3a5c] dark:text-slate-500 dark:group-hover:text-blue-300" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-bold leading-5 text-[#172a45] dark:text-white">{calculator.name}</h3>
            <p className="mt-2 line-clamp-3 text-sm leading-5 text-slate-600 dark:text-slate-300">{calculator.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
