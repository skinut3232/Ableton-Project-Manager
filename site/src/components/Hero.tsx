"use client";

import PanelHeader from "./studio/PanelHeader";
import RackPanel from "./studio/RackPanel";
import Knob from "./studio/Knob";
import VUMeter from "./studio/VUMeter";
import { CHECKOUT_URL } from "@/lib/constants";

interface HeroProps {
  onCtaClick: () => void;
}

export default function Hero({ onCtaClick }: HeroProps) {
  return (
    <section
      id="top"
      className="relative"
      style={{
        padding: "56px 56px 40px",
        borderBottom: "1px solid #1A1A22",
        maxWidth: 1280,
        margin: "0 auto",
      }}
    >
      <div
        className="hidden md:flex"
        style={{
          position: "absolute",
          top: 56,
          right: 56,
          gap: 8,
          fontSize: 9,
          letterSpacing: 2,
          color: "#52525B",
        }}
      >
        <span>SC-1280 · MK II</span>
        <span style={{ color: "#34D399" }}>● ONLINE</span>
      </div>

      <PanelHeader number="01" title="INPUT" />

      <h1
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "clamp(40px, 7vw, 86px)",
          fontWeight: 700,
          letterSpacing: -3,
          lineHeight: 1.0,
          marginBottom: 24,
          maxWidth: 1100,
          color: "#FAFAFA",
        }}
      >
        Your sessions deserve<br />
        better than a folder<br />
        of{" "}
        <span
          style={{
            background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontStyle: "italic",
          }}
        >
          &ldquo;final_v2_REAL.als&rdquo;
        </span>
      </h1>

      <p
        style={{
          fontSize: 16,
          color: "#A1A1AA",
          maxWidth: 640,
          lineHeight: 1.6,
          marginBottom: 36,
        }}
      >
        SetCrate scans your Ableton library, reads{" "}
        <span style={{ color: "#C4B5FD" }}>.als</span> files to extract BPM, key, and plugins,
        catches missing samples before you open the DAW — and syncs everything to your phone.
      </p>

      <RackPanel>
        <div
          className="grid items-center"
          style={{ gridTemplateColumns: "auto 1fr auto auto", gap: 28 }}
        >
          <div
            className="flex"
            style={{ gap: 18, paddingRight: 24, borderRight: "1px solid #27272F" }}
          >
            <Knob value={0.85} label="Library" sub="312 PROJ" />
            <Knob value={0.6} label="BPM" sub="60–180" />
            <Knob value={0.4} label="Drive" />
          </div>

          <div
            style={{
              background: "#050508",
              border: "1px solid #2A2A35",
              borderRadius: 6,
              padding: 14,
              fontFamily: "var(--font-mono)",
              boxShadow:
                "inset 0 0 12px rgba(0,0,0,.7), inset 0 0 0 1px rgba(167,139,250,.06)",
            }}
          >
            <div
              style={{ fontSize: 10, color: "#52525B", letterSpacing: 1.5, marginBottom: 6 }}
            >
              NOW SCANNING ›
            </div>
            <div style={{ fontSize: 14, color: "#34D399", marginBottom: 8 }}>
              ✓ Running.als <span style={{ color: "#A78BFA" }}>· 85 BPM · F# Minor</span>
            </div>
            <div style={{ fontSize: 14, color: "#34D399", marginBottom: 8 }}>
              ✓ Neon_Drift.als <span style={{ color: "#A78BFA" }}>· 96 BPM · F# Minor</span>
            </div>
            <div style={{ fontSize: 14, color: "#FBBF24", marginBottom: 8 }}>
              ⚠ Loud_v3.als <span style={{ color: "#71717A" }}>· 4 missing samples</span>
            </div>
            <div style={{ fontSize: 14, color: "#A1A1AA" }}>
              ▸ Hidden_Orbit.als <span style={{ color: "#52525B" }}>· parsing…</span>
            </div>
          </div>

          <div
            className="flex"
            style={{ gap: 10, paddingLeft: 16, borderLeft: "1px solid #27272F" }}
          >
            <VUMeter level={0.78} label="L" />
            <VUMeter level={0.65} label="R" />
          </div>

          <div className="flex flex-col" style={{ gap: 10, minWidth: 180 }}>
            <button
              onClick={onCtaClick}
              style={{
                padding: "16px 20px",
                borderRadius: 6,
                background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
                color: "#fff",
                fontFamily: "var(--font-mono)",
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: 0.5,
                boxShadow:
                  "0 1px 0 rgba(255,255,255,.2) inset, 0 4px 14px rgba(139,92,246,.4)",
                cursor: "pointer",
                border: 0,
              }}
            >
              ▸ START 14-DAY TRIAL
            </button>
            <a
              href={CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: "12px 18px",
                borderRadius: 6,
                background: "#0A0A0E",
                color: "#A1A1AA",
                border: "1px solid #2A2A35",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: 1,
                textAlign: "center",
                textDecoration: "none",
              }}
            >
              BUY · $29 ONE-TIME
            </a>
            <div
              style={{
                fontSize: 9,
                color: "#52525B",
                letterSpacing: 1,
                textAlign: "center",
                marginTop: 4,
              }}
            >
              MAC · WIN · NO CARD
            </div>
          </div>
        </div>
      </RackPanel>

      <div
        className="grid"
        style={{
          marginTop: 14,
          gridTemplateColumns: "repeat(4, 1fr)",
          background: "#0A0A0E",
          border: "1px solid #1E1E26",
          borderRadius: 6,
          fontFamily: "var(--font-mono)",
        }}
      >
        {(
          [
            ["BPM + KEY", "auto-extracted"],
            ["MISSING SAMPLES", "flagged before launch"],
            ["MOBILE SYNC", "Android · iOS"],
            ["LOCAL SQLITE", "your library, your machine"],
          ] as const
        ).map(([k, v], i, arr) => (
          <div
            key={k}
            style={{
              padding: "16px 18px",
              borderRight: i < arr.length - 1 ? "1px solid #1E1E26" : 0,
            }}
          >
            <div
              style={{ fontSize: 9, letterSpacing: 2, color: "#A78BFA", marginBottom: 6 }}
            >
              ● {k}
            </div>
            <div style={{ fontSize: 12, color: "#A1A1AA" }}>{v}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
