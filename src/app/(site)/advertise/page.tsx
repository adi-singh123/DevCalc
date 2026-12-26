import type { Metadata } from "next";
import Breadcrumb from "@/src/components/seo/Breadcrumb";
import BreadcrumbSchema from "@/src/components/seo/BreadcrumbSchema";
import WebPageSchema from "@/src/components/seo/WebPageSchema";

const title = "Advertise with DevCalc";
const description =
  "Book a banner placement or sponsor a relevant calculator on DevCalc. Contact us for pricing and availability.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/advertise" },
  openGraph: { title, description, url: "/advertise", type: "website" },
};

export default function AdvertisePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <WebPageSchema title={title} path="/advertise" description={description} />
      <BreadcrumbSchema items={[{ name: "Home", url: "/" }, { name: "Advertise" }]} />
      <Breadcrumb items={[{ label: "Advertise" }]} />

      <h1 className="font-serif text-3xl font-semibold text-[#26364a] dark:text-white sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-stone-700 dark:text-slate-300">
        Reach people using calculators for finance, vehicles, education, construction,
        health, and technology. We offer banner ads on selected pages and sponsorships
        for relevant calculators.
      </p>

      <section className="mt-8 rounded-xl border border-stone-200 bg-[#f5f4f1] p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-7">
        <h2 className="text-xl font-semibold text-[#26364a] dark:text-white">
          Request pricing and availability
        </h2>
        <p className="mt-2 leading-7 text-stone-700 dark:text-slate-300">
          Send your brand name, website, preferred page or category, campaign dates, and budget.
        </p>
        <a
          href="mailto:devcalc@devcalc.in?subject=Advertising%20enquiry%20for%20DevCalc"
          className="mt-5 inline-flex rounded-lg bg-[#1f3a5c] px-4 py-3 text-sm font-semibold text-white hover:bg-[#294d77] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Email devcalc@devcalc.in
        </a>
      </section>

      <p className="mt-5 text-sm leading-6 text-stone-600 dark:text-slate-400">
        Paid placements are clearly labelled and kept separate from calculator results.
      </p>
    </div>
  );
}
