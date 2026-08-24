import { ImageResponse } from "next/og";

export const alt = "LeadPilot AI — Lead qualification, CRM and appointment automation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#07120f", color: "#f4f8f6", padding: 72, fontFamily: "Arial, sans-serif", position: "relative" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 28, fontWeight: 700 }}><span style={{ width: 48, height: 48, borderRadius: 14, background: "#a8f29a", color: "#07120f", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 16 }}>L</span>LeadPilot AI</div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}><span style={{ color: "#a8f29a", fontSize: 22, letterSpacing: 3, textTransform: "uppercase", marginBottom: 22 }}>Applied AI workflow</span><span style={{ fontSize: 72, lineHeight: 1.04, fontWeight: 700, letterSpacing: -3 }}>From inquiry to qualified lead and confirmed appointment.</span></div>
        <div style={{ display: "flex", gap: 18, fontSize: 21, color: "#b9c6c1" }}><span>Lead qualification</span><span>•</span><span>CRM</span><span>•</span><span>Appointment agent</span></div>
      </div>
      <div style={{ position: "absolute", right: 68, top: 66, width: 220, height: 220, border: "1px solid #25423a", borderRadius: 999 }} />
    </div>,
    size,
  );
}
