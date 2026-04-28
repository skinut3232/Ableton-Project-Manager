import PanelHeader from "./studio/PanelHeader";
import { PAIN_HEADLINE, PAIN_POINTS } from "@/lib/constants";

const SYMBOLS = ["▢", "?", "✕", "◌"];

export default function PainSection() {
  return (
    <section style={{ padding: "80px 56px", borderBottom: "1px solid #1A1A22" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader number="04" title="SIGNAL CHAIN" suffix={PAIN_HEADLINE.toLowerCase()} />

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
          Every producer&rsquo;s daily<br />routing nightmare.
        </h2>

        <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {PAIN_POINTS.map((p, i) => (
            <div
              key={p.title}
              style={{
                background: "#11111A",
                border: "1px solid #1E1E26",
                borderRadius: 8,
                padding: 22,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 8,
                  right: 10,
                  fontSize: 9,
                  color: "#3F3F46",
                  letterSpacing: 1.5,
                }}
              >
                0{i + 1}
              </div>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 6,
                  background: "radial-gradient(circle at 30% 30%, #2A2A35, #0E0E13)",
                  border: "1px solid #2A2A35",
                  display: "grid",
                  placeItems: "center",
                  marginBottom: 16,
                  color: "#F87171",
                  fontSize: 18,
                  fontFamily: "var(--font-mono)",
                  boxShadow: "inset 0 0 8px rgba(248,113,113,.15)",
                }}
              >
                {SYMBOLS[i] ?? "▢"}
              </div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  marginBottom: 8,
                  color: "#E4E4E7",
                }}
              >
                {p.title}
              </div>
              <div style={{ fontSize: 12, color: "#71717A", lineHeight: 1.6 }}>
                {p.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
