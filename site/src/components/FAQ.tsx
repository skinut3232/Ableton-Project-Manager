import PanelHeader from "./studio/PanelHeader";
import { FAQ_ITEMS } from "@/lib/constants";

export default function FAQ() {
  return (
    <section id="faq" style={{ padding: "80px 56px", borderBottom: "1px solid #1A1A22" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader number="10" title="FAQ" />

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
          Questions, answered.
        </h2>

        <div
          style={{
            background: "#11111A",
            border: "1px solid #1E1E26",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          {FAQ_ITEMS.map((item, i) => (
            <details
              key={item.question}
              style={{
                borderBottom: i < FAQ_ITEMS.length - 1 ? "1px solid #1E1E26" : "none",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  listStyle: "none",
                  fontSize: 14,
                  color: "#E4E4E7",
                  fontWeight: 500,
                }}
              >
                <span
                  className="faq-marker"
                  style={{
                    color: "#A78BFA",
                    fontFamily: "var(--font-mono)",
                    fontSize: 18,
                    width: 14,
                    display: "inline-block",
                    transition: "transform .2s",
                  }}
                  aria-hidden
                >
                  +
                </span>
                <span style={{ flex: 1 }}>{item.question}</span>
              </summary>
              <div
                style={{
                  padding: "0 24px 20px 52px",
                  fontSize: 13,
                  color: "#A1A1AA",
                  lineHeight: 1.7,
                }}
              >
                {item.answer}
              </div>
            </details>
          ))}
        </div>

        <style>{`
          details[open] .faq-marker { transform: rotate(45deg); }
          details > summary::-webkit-details-marker { display: none; }
        `}</style>
      </div>
    </section>
  );
}
