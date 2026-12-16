/**
 * Public AdSense identifiers. Environment variables may override these values
 * in Vercel, while the fallbacks ensure manual placement markup is not omitted
 * when a deployment has no copied .env.local file.
 */
export const adConfig = {
  client:
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-3757135541422436",
  longDesktop: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LONG_AD || "9429546268",
  longMobile:
    process.env.NEXT_PUBLIC_ADSENSE_SLOT_LONG_AD_MOBILE || "7800271723",
  inContent:
    process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT || "5365680072",
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || "7704068800",
} as const;
