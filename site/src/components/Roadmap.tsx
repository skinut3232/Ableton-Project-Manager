import PanelHeader from "./studio/PanelHeader";
import { ROADMAP_HEADLINE, ROADMAP_ITEMS } from "@/lib/constants";

export default function Roadmap() {
  return (
    <section style={{ padding: "80px 56px", borderBottom: "1px solid #1A1A22" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader number="09" title="ROADMAP" />

        <h2
          style={{
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: -1.5,
            marginBottom: 40,
            maxWidth: 700,
            color: "#FAFAFA",
          }}
        >
          {ROADMAP_HEADLINE}
        </h2>

        <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {ROADMAP_ITEMS.map((item) => (
            <div
              key={item.phase}
              className={item.opacity}
              style={{
                background: "#11111A",
                border: "1px solid #1E1E26",
                borderRadius: 8,
                padding: 24,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  letterSpacing: 2,
                  color: "#A78BFA",
                  textTransform: "uppercase",
                  marginBottom: 12,
                  fontWeight: 600,
                  display: "inline-block",
                  padding: "3px 10px",
                  background: "rgba(167,139,250,.08)",
                  border: "1px solid rgba(167,139,250,.25)",
                  borderRadius: 3,
                }}
              >
                {item.phase}
              </div>
              <div style={{ fontSize: 14, color: "#E4E4E7", lineHeight: 1.5 }}>
                {item.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
