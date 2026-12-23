import type { Metadata } from "next";
import Hero from "@/src/components/home/Hero";
import Features from "@/src/components/home/Features";
import PopularCalculators from "@/src/components/home/PopularCalculators";
import CalculatorCategories from "@/src/components/home/Categories";
import ProudlyFeaturedOn from "@/src/components/home/ProudlyFeaturedOn";
import LatestCalculatorGuides from "@/src/components/home/LatestCalculatorGuides";
import FeaturedComparisons from "@/src/components/home/FeaturedComparisons";
import Container from "@/src/components/layout/Container";
import WebsiteSchema from "@/src/components/seo/WebsiteSchema";
import InContentAd from "@/src/components/ads/InContentAd";

export const metadata: Metadata = {
  title: "DevCalc — Free Online Calculators for Finance, Health & More",
  description:
    "100+ free calculators for EMI, BMI, mileage, GPA, and tax — with an AI assistant to help you find the right one. No signup required.",
  alternates: {
    canonical: "https://www.devcalc.in/",
  },
  openGraph: {
    title: "DevCalc — Free Online Calculators for Finance, Health & More",
    description:
      "100+ free calculators for EMI, BMI, mileage, GPA, and tax — with an AI assistant to help you find the right one.",
    url: "https://www.devcalc.in/",
    siteName: "DevCalc",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "DevCalc — Free online calculators for everyday decisions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DevCalc — Free Online Calculators for Finance, Health & More",
    description:
      "100+ free calculators for EMI, BMI, mileage, GPA, and tax — with an AI assistant to help you find the right one.",
    images: ["/opengraph-image"],
  },
};

// Keep the homepage server-rendered while avoiding repeated database work.
export const revalidate = false;
export default function HomePage() {
  return (
    <>
      <WebsiteSchema />

      <main>
        <Hero />

        <LatestCalculatorGuides />

        <Features />

        <FeaturedComparisons />

        <Container>
          <InContentAd />
        </Container>
        <section className="py-5">
          <Container>
            <PopularCalculators />
          </Container>
        </section>

        <CalculatorCategories />
        <ProudlyFeaturedOn />
      </main>
    </>
  );
}
