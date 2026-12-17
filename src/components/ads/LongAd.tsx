import AdSenseSlot from "@/src/components/ads/AdSenseSlot";
import { adConfig } from "@/src/config/ads";

/**
 * Large section divider: 970×90 responsive desktop placement and a separate
 * 300×100 mobile placement. Use separate AdSense unit IDs for reliable fills.
 */
export default function LongAd() {
  const desktopSlot = adConfig.longDesktop;
  const mobileSlot = adConfig.longMobile;
  if (!desktopSlot && !mobileSlot) return null;

  return (
    <div className="w-full px-0 py-2 sm:px-4 xl:px-10">
      <div className="mx-auto block h-[100px] w-[300px] sm:hidden">
        {mobileSlot && (
          <AdSenseSlot
            slot={mobileSlot}
            format="horizontal"
            responsive={false}
            fixedSize
            className="rounded-lg"
            style={{
              width: "300px",
              height: "100px",
              minWidth: "300px",
              minHeight: "100px",
            }}
          />
        )}
      </div>
      <div className="hidden sm:flex mx-auto justify-center w-full">
        <div className="w-full max-w-[970px] flex justify-center">
          {desktopSlot && (
            <AdSenseSlot
              slot={desktopSlot}
              format="horizontal"
              className="h-[90px] w-full"
              style={{ width: "100%", height: 90, minHeight: 90 }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
