"use client";

import PanelHeader from "./studio/PanelHeader";
import { PRICING_CARDS, CHECKOUT_URL } from "@/lib/constants";

interface PricingProps {
  onCtaClick: () => void;
}

export default function Pricing({ onCtaClick }: PricingProps) {
  const [desktop, mobile] = PRICING_CARDS;

  return (
    <section
      id="pricing"
      style={{ padding: "80px 56px", borderBottom: "1px solid #1A1A22" }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader number="08" title="OUTPUT · PRICING" />

        <h2
          style={{
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: -1.5,
            marginBottom: 8,
            color: "#FAFAFA",
          }}
        >
          Simple pricing.
        </h2>
        <p style={{ fontSize: 15, color: "#71717A", marginBottom: 40 }}>
          One-time desktop license. Optional cloud sync.
        </p>

        <div className="grid" style={{ gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
          {/* Desktop card — featured */}
          <div
            style={{
              background: "linear-gradient(180deg, #1A1A22, #14141A)",
              border: "1px solid #2A2A35",
              borderRadius: 10,
              padding: 32,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 18,
                right: 18,
                fontSize: 9,
                letterSpacing: 2,
                color: "#A78BFA",
                padding: "3px 8px",
                background: "rgba(167,139,250,.1)",
                border: "1px solid rgba(167,139,250,.3)",
                borderRadius: 3,
              }}
            >
              RECOMMENDED
            </div>
            <div
              style={{
                fontSize: 11,
                letterSpacing: 2,
                color: "#52525B",
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              {desktop.title}
            </div>
            <div className="flex items-baseline" style={{ gap: 10, marginBottom: 24 }}>
              <span
                style={{
                  fontSize: 64,
                  fontWeight: 700,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: -2,
                  color: "#FAFAFA",
                }}
              >
                {desktop.price}
              </span>
              <span style={{ fontSize: 12, color: "#71717A" }}>· one time · 3 machines</span>
            </div>
            <ul
              style={{
                display: "grid",
                gap: 10,
                marginBottom: 28,
                listStyle: "none",
                padding: 0,
              }}
            >
              {desktop.features.map((t) => (
                <li
                  key={t}
                  style={{
                    fontSize: 13,
                    color: "#A1A1AA",
                    display: "flex",
                    gap: 10,
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: "#34D399", fontFamily: "var(--font-mono)" }}>▸</span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="flex" style={{ gap: 10 }}>
              <button
                onClick={onCtaClick}
                style={{
                  padding: "14px 24px",
                  borderRadius: 6,
                  background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
                  color: "#fff",
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: 0.5,
                  cursor: "pointer",
                  border: 0,
                }}
              >
                ▸ START FREE TRIAL
              </button>
              <a
                href={CHECKOUT_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "14px 20px",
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

          {/* Mobile sync card */}
          <div
            style={{
              background: "#11111A",
              border: "1px solid #1E1E26",
              borderRadius: 10,
              padding: 32,
            }}
          >
            <div
              style={{
                fontSize: 11,
                letterSpacing: 2,
                color: "#52525B",
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              {mobile.title}
            </div>
            <div className="flex items-baseline" style={{ gap: 8, marginBottom: 6 }}>
              <span
                style={{
                  fontSize: 44,
                  fontWeight: 700,
                  fontFamily: "var(--font-mono)",
                  color: "#FAFAFA",
                }}
              >
                {mobile.price}
              </span>
              <span style={{ fontSize: 12, color: "#71717A" }}>{mobile.priceLabel}</span>
            </div>
            <div style={{ fontSize: 11, color: "#52525B", marginBottom: 24 }}>
              or {mobile.yearlyPrice}/yr · {mobile.yearlySavings}
            </div>
            <ul
              style={{
                display: "grid",
                gap: 8,
                marginBottom: 24,
                listStyle: "none",
                padding: 0,
              }}
            >
              {mobile.features.map((t) => (
                <li
                  key={t}
                  style={{
                    fontSize: 12,
                    color: "#A1A1AA",
                    display: "flex",
                    gap: 8,
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: "#34D399", fontFamily: "var(--font-mono)" }}>▸</span>
                  {t}
                </li>
              ))}
            </ul>
            <div
              style={{
                padding: 12,
                fontSize: 11,
                color: "#A78BFA",
                background: "rgba(167,139,250,.06)",
                border: "1px solid rgba(167,139,250,.2)",
                borderRadius: 4,
              }}
            >
              FREE during 14-day trial
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
