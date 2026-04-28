"use client";

import { CHECKOUT_URL } from "@/lib/constants";

interface FinalCTAProps {
  onCtaClick: () => void;
}

export default function FinalCTA({ onCtaClick }: FinalCTAProps) {
  return (
    <section style={{ padding: "60px 56px 40px", background: "#08080B" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div
          className="flex items-end justify-between"
          style={{ marginBottom: 60, gap: 24, flexWrap: "wrap" }}
        >
          <h2
            style={{
              fontSize: "clamp(36px, 5vw, 56px)",
              fontWeight: 700,
              letterSpacing: -2,
              lineHeight: 1.0,
              maxWidth: 700,
              color: "#FAFAFA",
            }}
          >
            Take control of<br />your sessions.
          </h2>
          <div className="flex" style={{ gap: 10 }}>
            <button
              onClick={onCtaClick}
              style={{
                padding: "16px 28px",
                borderRadius: 6,
                background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
                color: "#fff",
                fontFamily: "var(--font-mono)",
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: 0.5,
                cursor: "pointer",
                border: 0,
                boxShadow: "0 4px 14px rgba(139,92,246,.4)",
              }}
            >
              ▸ DOWNLOAD · 14d FREE
            </button>
            <a
              href={CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: "16px 24px",
                borderRadius: 6,
                background: "#0A0A0E",
                color: "#A1A1AA",
                border: "1px solid #2A2A35",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: 1,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              BUY · $29
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
