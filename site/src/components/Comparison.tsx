import PanelHeader from "./studio/PanelHeader";
import { COMPARISON_HEADLINE, COMPARISON_ROWS } from "@/lib/constants";

export default function Comparison() {
  return (
    <section style={{ padding: "80px 56px", borderBottom: "1px solid #1A1A22" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader number="07" title="COMPARISON · WITH/WITHOUT" />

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
          {COMPARISON_HEADLINE}
        </h2>

        <div
          className="grid"
          style={{
            gridTemplateColumns: "1fr 1fr",
            background: "#1E1E26",
            gap: 1,
            borderRadius: 10,
            overflow: "hidden",
            border: "1px solid #1E1E26",
          }}
        >
          <div style={{ background: "#11111A", padding: 24 }}>
            <div
              style={{
                fontSize: 10,
                letterSpacing: 2,
                color: "#F87171",
                textTransform: "uppercase",
                marginBottom: 16,
                fontWeight: 600,
              }}
            >
              ● WITHOUT SETCRATE
            </div>
            <ul style={{ display: "grid", gap: 10, listStyle: "none", padding: 0, margin: 0 }}>
              {COMPARISON_ROWS.map((r) => (
                <li
                  key={r.without}
                  style={{
                    fontSize: 13,
                    color: "#A1A1AA",
                    display: "flex",
                    gap: 10,
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: "#F87171", fontFamily: "var(--font-mono)" }}>✕</span>
                  {r.without}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ background: "#11111A", padding: 24 }}>
            <div
              style={{
                fontSize: 10,
                letterSpacing: 2,
                color: "#34D399",
                textTransform: "uppercase",
                marginBottom: 16,
                fontWeight: 600,
              }}
            >
              ● WITH SETCRATE
            </div>
            <ul style={{ display: "grid", gap: 10, listStyle: "none", padding: 0, margin: 0 }}>
              {COMPARISON_ROWS.map((r) => (
                <li
                  key={r.with}
                  style={{
                    fontSize: 13,
                    color: "#E4E4E7",
                    display: "flex",
                    gap: 10,
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: "#34D399", fontFamily: "var(--font-mono)" }}>▸</span>
                  {r.with}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
