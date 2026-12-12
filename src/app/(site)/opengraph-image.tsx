import { ImageResponse } from "next/og";

export const alt = "DevCalc — Free online calculators for finance, health, maths and everyday decisions";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(135deg, #07111f 0%, #10233d 55%, #163c54 100%)",
          color: "white",
          padding: "68px 76px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ position: "absolute", right: "-110px", top: "-120px", width: "530px", height: "530px", borderRadius: "999px", background: "#3b82f6", opacity: 0.16 }} />
        <div style={{ position: "absolute", right: "45px", bottom: "-190px", width: "570px", height: "570px", borderRadius: "999px", border: "2px solid #93c5fd", opacity: 0.2 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "64px", height: "64px", borderRadius: "16px", background: "#e0f2fe", color: "#0f4c81", fontSize: "39px", fontWeight: 800 }}>D</div>
            <div style={{ display: "flex", fontSize: "34px", fontWeight: 700, letterSpacing: "-1px" }}>DevCalc</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "820px" }}>
            <div style={{ display: "flex", color: "#bae6fd", fontSize: "23px", fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase" }}>Free online tools</div>
            <div style={{ display: "flex", marginTop: "18px", fontSize: "66px", lineHeight: 1.05, fontWeight: 800, letterSpacing: "-3px" }}>Smart calculators for smarter decisions</div>
            <div style={{ display: "flex", marginTop: "24px", color: "#dbeafe", fontSize: "29px", lineHeight: 1.35 }}>Finance · Health · Maths · Tax · Mileage · Everyday tools</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", color: "#bfdbfe", fontSize: "24px" }}>
            <div style={{ display: "flex", width: "12px", height: "12px", borderRadius: "999px", background: "#38bdf8" }} />
            Fast, clear and free to use — no sign-up required
          </div>
        </div>
      </div>
    ),
    size,
  );
}
