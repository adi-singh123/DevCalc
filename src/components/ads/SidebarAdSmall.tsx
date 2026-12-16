import AdSenseSlot from "@/src/components/ads/AdSenseSlot";
import { adConfig } from "@/src/config/ads";

/** One fixed 300×250 placement for desktop sidebars only. */
export default function SidebarAdSmall() {
  const slot = adConfig.sidebar;
  if (!slot) return null;

  return (
    <aside className="hidden justify-center lg:flex" aria-label="Advertisement">
      <AdSenseSlot
        slot={slot}
        format="rectangle"
        responsive={false}
        fixedSize
        className="h-[250px] w-[300px] shrink-0"
        style={{ width: 300, height: 250, minWidth: 300, minHeight: 250 }}
      />
    </aside>
  );
}
