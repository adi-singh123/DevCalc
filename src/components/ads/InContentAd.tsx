import AdSenseSlot from "@/src/components/ads/AdSenseSlot";
import { adConfig } from "@/src/config/ads";

/** Responsive ad intended between two substantial content sections. */
export default function InContentAd() {
  const slot = adConfig.inContent;
  if (!slot) return null;

  return (
    <div className="w-full py-5">
      <AdSenseSlot
        slot={slot}
        format="auto"
        className="mx-auto min-h-[250px] w-full max-w-[1200px]"
        style={{ width: "100%", minHeight: 250 }}
      />
    </div>
  );
}
