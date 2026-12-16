import Script from "next/script";

const ADSENSE_CLIENT = "ca-pub-3757135541422436";

/**
 * Loads Google AdSense Auto Ads once for the whole public site. Ad locations
 * remain controlled in the AdSense dashboard; this component intentionally
 * does not render manual ad slots or reserve content space.
 */
export default function AdSenseAutoAds() {
  return <Script
    id="google-adsense-auto-ads"
    async
    strategy="afterInteractive"
    src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
    crossOrigin="anonymous"
  />;
}
