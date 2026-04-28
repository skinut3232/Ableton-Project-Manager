"use client";

import { useMemo, useState } from "react";

interface Project {
  name: string;
  status: "Done" | "WIP" | "Sketch";
  bpm: number;
  key: string;
  genre: string;
  tags: string[];
  done: number;
  rating: number;
  color: [string, string];
}

const DEMO_PROJECTS: readonly Project[] = [
  { name: "Running",         status: "Done",   bpm: 85,   key: "F# Minor", genre: "Bass",      tags: ["dubstep"],    done: 100, rating: 5, color: ["#7C3AED", "#F59E0B"] },
  { name: "Neon Drift",      status: "Done",   bpm: 96,   key: "F# Minor", genre: "Downtempo", tags: ["lofi"],       done: 100, rating: 4, color: ["#0EA5E9", "#1E1B4B"] },
  { name: "What I Think",    status: "WIP",    bpm: 80,   key: "D Minor",  genre: "Dubstep",   tags: ["aggressive"], done:  88, rating: 4, color: ["#A78BFA", "#3B0764"] },
  { name: "Syntax",          status: "WIP",    bpm: 130,  key: "E Minor",  genre: "Bangers",   tags: [],             done:  32, rating: 3, color: ["#22D3EE", "#0F766E"] },
  { name: "Paper Tides",     status: "WIP",    bpm: 115,  key: "C Minor",  genre: "Downtempo", tags: ["chill"],      done:  64, rating: 3, color: ["#F472B6", "#7C3AED"] },
  { name: "Quantum Lattice", status: "WIP",    bpm: 115,  key: "F Minor",  genre: "Downtempo", tags: [],             done:   9, rating: 4, color: ["#34D399", "#064E3B"] },
  { name: "Liminal",         status: "WIP",    bpm: 110,  key: "F# Minor", genre: "Downtempo", tags: ["dreamy"],     done:  18, rating: 4, color: ["#818CF8", "#312E81"] },
  { name: "Tangled Wires",   status: "WIP",    bpm: 110,  key: "F Minor",  genre: "Downtempo", tags: [],             done:  42, rating: 4, color: ["#FB923C", "#7C2D12"] },
  { name: "Hidden Orbit",    status: "Sketch", bpm: 91.7, key: "A Minor",  genre: "—",         tags: [],             done:   5, rating: 0, color: ["#A3E635", "#365314"] },
  { name: "Loud",            status: "WIP",    bpm: 160,  key: "C Minor",  genre: "Bangers",   tags: ["club"],       done:  50, rating: 2, color: ["#F87171", "#7F1D1D"] },
  { name: "Apartment",       status: "WIP",    bpm: 110,  key: "G Minor",  genre: "—",         tags: [],             done:  56, rating: 1, color: ["#FBBF24", "#78350F"] },
  { name: "Basic-line",      status: "Sketch", bpm: 130,  key: "—",        genre: "Dubstep",   tags: [],             done:   4, rating: 0, color: ["#60A5FA", "#1E3A8A"] },
];

const STATUS_STYLE: Record<Project["status"], { bg: string; fg: string; bd: string }> = {
  Done:   { bg: "rgba(52,211,153,.12)",  fg: "#34D399", bd: "rgba(52,211,153,.3)" },
  WIP:    { bg: "rgba(96,165,250,.12)",  fg: "#60A5FA", bd: "rgba(96,165,250,.3)" },
  Sketch: { bg: "rgba(82,82,91,.18)",    fg: "#A1A1AA", bd: "rgba(82,82,91,.4)" },
};

interface CoverProps {
  p: Project;
  size?: number;
}

export function Cover({ p, size = 36 }: CoverProps) {
  const [a, b] = p.color;
  const seed = p.name.length;
  return (
    <div style={{
      width: size, height: size, borderRadius: 6, flex: "none", position: "relative",
      background: `linear-gradient(135deg, ${a}, ${b})`,
      overflow: "hidden", boxShadow: "0 1px 0 rgba(255,255,255,.05) inset",
    }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: .35 }}>
        <circle cx={20 + seed * 4} cy={30 + seed * 2} r="30" fill="#fff" opacity=".3" />
        <circle cx={80 - seed * 2} cy={70} r="22" fill="#000" opacity=".25" />
      </svg>
    </div>
  );
}

interface MiniLibraryProps {
  accent?: string;
  compact?: boolean;
}

type FilterValue = "All" | Project["status"];
type SortValue = "recent" | "bpm" | "rating" | "done";

const FILTERS: readonly FilterValue[] = ["All", "Done", "WIP", "Sketch"];

export default function MiniLibrary({ accent = "#8B5CF6", compact = false }: MiniLibraryProps) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<FilterValue>("All");
  const [sort, setSort] = useState<SortValue>("recent");

  const filtered = useMemo(() => {
    let rows = DEMO_PROJECTS.filter((p) => {
      if (filter !== "All" && p.status !== filter) return false;
      if (q && !`${p.name} ${p.genre} ${p.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
    if (sort === "bpm")    rows = [...rows].sort((a, b) => a.bpm - b.bpm);
    if (sort === "rating") rows = [...rows].sort((a, b) => b.rating - a.rating);
    if (sort === "done")   rows = [...rows].sort((a, b) => b.done - a.done);
    return rows;
  }, [q, filter, sort]);

  return (
    <div style={{
      background: "#0E0E13", border: "1px solid #22222A", borderRadius: 10,
      fontFamily: "var(--font-mono)", color: "#FAFAFA", overflow: "hidden",
    }}>
      {/* Topbar */}
      <div style={{ display: "flex", gap: 10, padding: 12, borderBottom: "1px solid #1E1E26", alignItems: "center" }}>
        <div style={{
          flex: 1, display: "flex", alignItems: "center", gap: 8,
          background: "#16161E", border: "1px solid #22222C",
          borderRadius: 6, padding: "7px 10px",
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#52525B" strokeWidth="2">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            placeholder="Search projects, plugins, samples…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{
              background: "transparent", border: 0, color: "#FAFAFA",
              outline: 0, fontFamily: "inherit", fontSize: 12, width: "100%",
            }}
          />
          <kbd style={{
            fontSize: 10, color: "#52525B", border: "1px solid #2A2A33",
            borderRadius: 3, padding: "2px 5px",
          }}>⌘F</kbd>
        </div>
        <div style={{ display: "flex", gap: 4, background: "#16161E", border: "1px solid #22222C", borderRadius: 6, padding: 3 }}>
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                fontSize: 11, padding: "4px 9px", borderRadius: 4,
                background: filter === f ? accent : "transparent",
                color: filter === f ? "#fff" : "#A1A1AA", fontWeight: 500,
                transition: "background .12s",
                border: 0, cursor: "pointer", fontFamily: "inherit",
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortValue)}
          style={{
            fontSize: 11, padding: "6px 10px", background: "#16161E",
            color: "#A1A1AA", border: "1px solid #22222C", borderRadius: 6,
            fontFamily: "inherit", outline: 0,
          }}
        >
          <option value="recent">Last worked</option>
          <option value="bpm">BPM</option>
          <option value="rating">Rating</option>
          <option value="done">% done</option>
        </select>
      </div>
      {/* Header row */}
      <div style={{
        display: "grid", gridTemplateColumns: "32px 1.6fr 80px 60px 110px 1fr 100px",
        padding: "8px 14px", fontSize: 9, letterSpacing: 1.5, color: "#52525B",
        textTransform: "uppercase", borderBottom: "1px solid #1A1A22",
      }}>
        <div></div><div>Name</div><div>Status</div><div>BPM</div><div>Key</div><div>Genre</div><div>% done</div>
      </div>
      {/* Rows */}
      <div style={{ maxHeight: compact ? 280 : 380, overflow: "auto" }}>
        {filtered.map((p, i) => {
          const st = STATUS_STYLE[p.status];
          return (
            <div key={p.name} style={{
              display: "grid", gridTemplateColumns: "32px 1.6fr 80px 60px 110px 1fr 100px",
              alignItems: "center", padding: "8px 14px", fontSize: 12,
              borderBottom: "1px solid #14141A",
              background: i % 2 ? "transparent" : "rgba(255,255,255,.005)",
            }}>
              <Cover p={p} size={26} />
              <div style={{ fontWeight: 500 }}>{p.name}</div>
              <div>
                <span style={{
                  fontSize: 9, padding: "2px 7px", borderRadius: 10,
                  background: st.bg, color: st.fg, border: `1px solid ${st.bd}`,
                  fontWeight: 600, letterSpacing: .8,
                }}>{p.status.toUpperCase()}</span>
              </div>
              <div style={{ color: "#A1A1AA" }}>{p.bpm}</div>
              <div style={{ color: "#A1A1AA" }}>{p.key}</div>
              <div style={{ color: "#A1A1AA" }}>{p.genre}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ flex: 1, height: 4, background: "#1E1E26", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{
                    width: `${p.done}%`, height: "100%",
                    background: `linear-gradient(90deg, ${accent}, #6D28D9)`,
                  }} />
                </div>
                <div style={{ fontSize: 10, color: "#71717A", width: 28, textAlign: "right" }}>{p.done}%</div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ padding: 30, textAlign: "center", color: "#52525B", fontSize: 12 }}>
            No projects match your filter.
          </div>
        )}
      </div>
      {/* Status footer */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "8px 14px", fontSize: 10, color: "#52525B",
        borderTop: "1px solid #1E1E26", background: "#0A0A0E",
        letterSpacing: 1, textTransform: "uppercase",
      }}>
        <span>{filtered.length} of {DEMO_PROJECTS.length} projects</span>
        <span>· live demo · scroll to browse</span>
      </div>
    </div>
  );
}

export { DEMO_PROJECTS };
