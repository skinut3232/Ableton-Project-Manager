"use client";

import { NAV_LINKS } from "@/lib/constants";

interface NavProps {
  onCtaClick: () => void;
}

export default function Nav({ onCtaClick }: NavProps) {
  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-md"
      style={{
        background: "linear-gradient(180deg, rgba(15,15,20,0.85), rgba(11,11,16,0.85))",
        borderBottom: "1px solid #1A1A22",
      }}
    >
      <div
        className="flex items-center justify-between"
        style={{ padding: "20px 56px", maxWidth: 1280, margin: "0 auto" }}
      >
        <a
          href="/"
          className="inline-flex items-center gap-[10px]"
          style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.4, color: "#FAFAFA" }}
        >
          <span
            aria-hidden
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
              position: "relative",
              display: "inline-block",
            }}
          >
            <span
              style={{
                position: "absolute",
                left: "30%",
                right: "30%",
                top: -3,
                height: 5,
                borderRadius: 3,
                background: "#0F0F14",
                display: "block",
              }}
            />
            <span
              style={{
                position: "absolute",
                inset: "6px 4px 4px 4px",
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(15,15,20,.55) 0 1.5px, transparent 1.5px 5px)",
                borderRadius: 2,
                display: "block",
              }}
            />
          </span>
          set
          <span style={{ color: "#C4B5FD", fontWeight: 700 }}>crate</span>
        </a>

        <nav
          className="hidden md:flex"
          style={{ gap: 32, fontSize: 12, color: "#A1A1AA" }}
        >
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-white transition-colors">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center" style={{ gap: 12 }}>
          <span
            className="hidden sm:inline-block"
            style={{
              fontSize: 10,
              letterSpacing: 1.5,
              color: "#52525B",
              textTransform: "uppercase",
            }}
          >
            v2.0.0
          </span>
          <button
            onClick={onCtaClick}
            style={{
              fontSize: 12,
              padding: "8px 14px",
              borderRadius: 6,
              background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
              color: "#fff",
              fontWeight: 500,
              fontFamily: "var(--font-mono)",
              boxShadow:
                "0 1px 0 rgba(255,255,255,.15) inset, 0 0 20px rgba(139,92,246,.25)",
              cursor: "pointer",
              border: 0,
            }}
          >
            Download · 14d Trial
          </button>
        </div>
      </div>
    </header>
  );
}
