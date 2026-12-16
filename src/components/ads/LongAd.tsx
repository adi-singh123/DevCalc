import AdSenseSlot from "@/src/components/ads/AdSenseSlot";

/**
 * Large section divider: 970×90 responsive desktop placement and a separate
 * 300×100 mobile placement. Use separate AdSense unit IDs for reliable fills.
 */
export default function LongAd() {
  const desktopSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_LONG_AD;
  const mobileSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_LONG_AD_MOBILE;
  if (!desktopSlot && !mobileSlot) return null;

  return (
    <div className="w-full py-4">
      {mobileSlot && (
        <div className="mx-auto block h-[100px] w-[300px] sm:hidden">
          <AdSenseSlot
            slot={mobileSlot}
            format="horizontal"
            responsive={false}
            fixedSize
            className="h-[100px] w-[300px]"
            style={{ width: 300, height: 100, minWidth: 300, minHeight: 100 }}
          />
        </div>
      )}
      {desktopSlot && (
        <div className="mx-auto hidden w-full max-w-[970px] sm:block">
          <AdSenseSlot
            slot={desktopSlot}
            format="horizontal"
            className="h-[90px] w-full"
            style={{ width: "100%", height: 90, minHeight: 90 }}
          />
        </div>
      )}
    </div>
  );
}
