"use client";

import { useRef, useState } from "react";
import PanelHeader from "./studio/PanelHeader";
import Screw from "./studio/Screw";

export default function VideoDeck() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => setPlaying(false));
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const fmt = (s: number) => {
    if (!Number.isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const ss = Math.floor(s % 60);
    return `${m}:${ss.toString().padStart(2, "0")}`;
  };

  const pct = duration ? time / duration : 0;

  return (
    <section
      style={{
        padding: "20px 56px 80px",
        borderBottom: "1px solid #1A1A22",
        background: "#0B0B10",
      }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader
          number="02"
          title="TAPE DECK · DEMO REEL"
          color="#FBBF24"
          rightLabel="2:14 · 1080p"
        />

        {/* Tape Deck panel */}
        <div style={{
          background: "linear-gradient(180deg, #1A1A22, #14141A)",
          border: "1px solid #2A2A35", borderRadius: 12, padding: 28,
          boxShadow: "inset 0 1px 0 rgba(255,255,255,.04), 0 40px 80px -20px rgba(0,0,0,.7)",
          position: "relative",
        }}>
          {/* corner screws */}
          <div style={{ position: "absolute", top: 10, left: 10 }}><Screw/></div>
          <div style={{ position: "absolute", top: 10, right: 10 }}><Screw/></div>
          <div style={{ position: "absolute", bottom: 10, left: 10 }}><Screw/></div>
          <div style={{ position: "absolute", bottom: 10, right: 10 }}><Screw/></div>

          {/* Top strip — model + reels */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: 18, padding: "0 20px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <TapeReel spinning={playing}/>
              <div>
                <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "#FBBF24", letterSpacing: 1.5 }}>
                  ▶ DEMO_REEL_2.0.0
                </div>
                <div style={{ fontSize: 9, color: "#52525B", letterSpacing: 1.5, marginTop: 2 }}>
                  CH · 01 · STEREO · 48kHz
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{
                fontFamily: "var(--font-mono)", fontSize: 22,
                color: playing ? "#34D399" : "#52525B",
                letterSpacing: 2,
                textShadow: playing ? "0 0 8px rgba(52,211,153,.5)" : "none",
                transition: "all .2s",
              }}>
                {fmt(time)}<span style={{ color: "#3F3F46", margin: "0 6px" }}>/</span>
                <span style={{ color: "#52525B" }}>{fmt(duration)}</span>
              </div>
              <TapeReel spinning={playing}/>
            </div>
          </div>

          {/* Video screen — bezeled like an LCD */}
          <div style={{
            position: "relative", borderRadius: 8, overflow: "hidden",
            background: "#000",
            border: "1px solid #2A2A35",
            boxShadow: "inset 0 0 24px rgba(0,0,0,.9), 0 0 0 4px #08080B, 0 0 0 5px #2A2A35",
          }}>
            <video
              ref={videoRef}
              src="https://assets.setcrate.app/setcrate-launch-v3.mp4"
              poster="/screenshots/Project_List.jpg"
              style={{ width: "100%", aspectRatio: "16/9", display: "block", background: "#000" }}
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              playsInline
            />

            {/* Big play overlay */}
            {!playing && (
              <button
                onClick={toggle}
                aria-label="Play demo video"
                style={{
                  position: "absolute", inset: 0, display: "grid", placeItems: "center",
                  background: "linear-gradient(180deg, rgba(11,11,16,.4), rgba(11,11,16,.7))",
                  cursor: "pointer", border: "none",
                }}
              >
                <div style={{
                  width: 96, height: 96, borderRadius: "50%",
                  background: "radial-gradient(circle at 30% 30%, rgba(167,139,250,.95), rgba(124,58,237,.85))",
                  display: "grid", placeItems: "center",
                  boxShadow: "0 0 40px rgba(167,139,250,.5), inset 0 1px 0 rgba(255,255,255,.3)",
                }}>
                  <div style={{
                    width: 0, height: 0, marginLeft: 8,
                    borderLeft: "28px solid #fff",
                    borderTop: "18px solid transparent",
                    borderBottom: "18px solid transparent",
                  }}/>
                </div>
                <div style={{
                  position: "absolute", bottom: 24,
                  fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: 3,
                  color: "#A78BFA", textTransform: "uppercase",
                }}>▸ Play Demo · 2 min 14s</div>
              </button>
            )}

            {/* Scanlines / CRT overlay */}
            <div style={{
              position: "absolute", inset: 0, pointerEvents: "none",
              backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,.015) 0 1px, transparent 1px 3px)",
              mixBlendMode: "overlay",
            }}/>

            {/* Corner labels */}
            <div style={{
              position: "absolute", top: 12, left: 12,
              fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: 2,
              color: playing ? "#F87171" : "#52525B", display: "flex", gap: 6, alignItems: "center",
              background: "rgba(0,0,0,.4)", padding: "3px 8px", borderRadius: 3,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: "50%",
                background: playing ? "#F87171" : "#52525B",
                boxShadow: playing ? "0 0 6px #F87171" : "none",
                animation: playing ? "blink 1.2s infinite" : "none",
              }}/>
              {playing ? "REC · LIVE" : "READY"}
            </div>
            <div style={{
              position: "absolute", top: 12, right: 12,
              fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: 2, color: "#52525B",
              background: "rgba(0,0,0,.4)", padding: "3px 8px", borderRadius: 3,
            }}>SC · 1280</div>
          </div>

          {/* Transport controls */}
          <div style={{
            display: "grid", gridTemplateColumns: "auto 1fr auto auto", gap: 18,
            alignItems: "center", marginTop: 20, padding: "0 4px",
          }}>
            <div style={{ display: "flex", gap: 6 }}>
              <TransportBtn onClick={() => { const v = videoRef.current; if (v) v.currentTime = 0; }} sym="⏮" label="Restart"/>
              <TransportBtn onClick={toggle} primary active={playing} sym={playing ? "❚❚" : "▶"} label={playing ? "Pause" : "Play"}/>
              <TransportBtn onClick={() => { const v = videoRef.current; if (v) v.currentTime = Math.max(0, v.currentTime - 10); }} sym="⏪" label="Back 10 seconds"/>
              <TransportBtn onClick={() => { const v = videoRef.current; if (v) v.currentTime = Math.min(v.duration || 0, v.currentTime + 10); }} sym="⏩" label="Forward 10 seconds"/>
            </div>

            {/* Scrub bar */}
            <div
              onClick={(e: React.MouseEvent<HTMLDivElement>) => {
                const v = videoRef.current;
                if (!v || !duration) return;
                const r = e.currentTarget.getBoundingClientRect();
                v.currentTime = ((e.clientX - r.left) / r.width) * duration;
              }}
              style={{
                height: 10, background: "#050508",
                border: "1px solid #2A2A35", borderRadius: 4,
                boxShadow: "inset 0 1px 3px rgba(0,0,0,.6)",
                position: "relative", cursor: "pointer", overflow: "hidden",
              }}
            >
              <div style={{
                position: "absolute", inset: 1, width: `calc(${pct * 100}% - 2px)`,
                background: "linear-gradient(90deg, #7C3AED, #A78BFA)",
                borderRadius: 3,
                boxShadow: "0 0 8px rgba(167,139,250,.5)",
              }}/>
              {/* Tick marks */}
              {Array.from({ length: 11 }).map((_, i) => (
                <div key={i} style={{
                  position: "absolute", left: `${i * 10}%`, top: 0, bottom: 0, width: 1,
                  background: "rgba(255,255,255,.04)",
                }}/>
              ))}
            </div>

            {/* Mini VU */}
            <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
              <MiniVU active={playing}/>
              <MiniVU active={playing} delay={0.15}/>
            </div>

            {/* Caption pill */}
            <div style={{
              fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: 1.5,
              color: "#A78BFA", border: "1px solid rgba(167,139,250,.25)",
              padding: "6px 10px", borderRadius: 4,
              background: "rgba(167,139,250,.06)",
            }}>HD · 1080p</div>
          </div>
        </div>

        {/* Caption strip */}
        <div
          style={{
            marginTop: 14,
            fontSize: 12,
            color: "#71717A",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 4px",
          }}
        >
          <div>
            <span style={{ color: "#A1A1AA" }}>Watch how SetCrate</span> turns 312 messy folders
            into a searchable library — in under 2 minutes.
          </div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: 1.5,
              color: "#52525B",
            }}
          >
            v2.0.0 · APR 2026
          </div>
        </div>
      </div>
    </section>
  );
}

function TapeReel({ spinning }: { spinning: boolean }) {
  return (
    <div style={{
      width: 38, height: 38, borderRadius: "50%",
      background: "radial-gradient(circle at 35% 30%, #2A2A35, #0A0A0E)",
      border: "1px solid #2A2A35",
      boxShadow: "inset 0 0 8px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.04)",
      position: "relative",
      animation: spinning ? "spin-reel 2.4s linear infinite" : "none",
    }}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <div key={a} style={{
          position: "absolute", left: "50%", top: "50%",
          width: 2, height: 14, background: "#1A1A22",
          transformOrigin: "center 0",
          transform: `translate(-1px, 0) rotate(${a}deg)`,
        }}/>
      ))}
      <div style={{
        position: "absolute", inset: "40%", borderRadius: "50%",
        background: "radial-gradient(circle at 30% 30%, #FBBF24, #92400E)",
        boxShadow: "0 0 4px rgba(251,191,36,.4)",
      }}/>
    </div>
  );
}

function TransportBtn({
  sym,
  onClick,
  primary,
  active,
  label,
}: {
  sym: string;
  onClick?: () => void;
  primary?: boolean;
  active?: boolean;
  label: string;
}) {
  return (
    <button onClick={onClick} aria-label={label} style={{
      width: primary ? 44 : 34, height: 34, borderRadius: 5,
      background: active
        ? "linear-gradient(180deg, #7C3AED, #5B21B6)"
        : "linear-gradient(180deg, #1A1A22, #0E0E13)",
      border: "1px solid " + (active ? "#A78BFA" : "#2A2A35"),
      color: active ? "#fff" : "#A1A1AA",
      fontSize: 11, fontFamily: "var(--font-mono)",
      boxShadow: active
        ? "0 0 10px rgba(167,139,250,.4), inset 0 1px 0 rgba(255,255,255,.2)"
        : "inset 0 1px 0 rgba(255,255,255,.04), 0 1px 2px rgba(0,0,0,.4)",
      cursor: "pointer",
      display: "grid", placeItems: "center",
    }}>{sym}</button>
  );
}

function MiniVU({ active, delay = 0 }: { active: boolean; delay?: number }) {
  return (
    <div style={{
      width: 6, height: 22, display: "flex", flexDirection: "column-reverse",
      gap: 1, padding: 1, background: "#050508",
      border: "1px solid #2A2A35", borderRadius: 2,
    }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{
          flex: 1,
          background: active ? (i > 4 ? "#F87171" : i > 3 ? "#FBBF24" : "#34D399") : "#1A1A22",
          borderRadius: 0.5,
          animation: active ? `vu-pulse ${0.4 + i * 0.08}s ${delay}s infinite ease-in-out` : "none",
          transformOrigin: "bottom",
        }}/>
      ))}
    </div>
  );
}
