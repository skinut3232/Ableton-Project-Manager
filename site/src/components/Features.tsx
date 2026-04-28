import PanelHeader from "./studio/PanelHeader";
import FeatureRow from "./studio/FeatureRow";
import { FEATURES, FEATURE_SECTIONS } from "@/lib/constants";

const FEATURE_STATS: ReadonlyArray<ReadonlyArray<readonly [string, string]>> = [
  [["312", "projects"], ["1,847", ".als files"], ["94", "tags"]],
  [["SETS", "tracked"], ["BOUNCES", "versioned"], ["SESSIONS", "logged"]],
  [["BPM", "auto"], ["KEY", "auto"], ["PLUGINS", "indexed"]],
  [["CLICK", "to open"], ["NO", "folder dig"], ["INSTANT", "launch"]],
  [["NOTES", "per session"], ["PHOTOS", "attached"], ["IDEAS", "captured"]],
  [["ANDROID", "live"], ["iOS", "next"], ["OFFLINE", "ready"]],
];

export default function Features() {
  return (
    <section
      id="features"
      style={{ padding: "80px 56px", borderBottom: "1px solid #1A1A22" }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader number="05" title="MODULES" />

        <h2
          style={{
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: -1.5,
            marginBottom: 12,
            maxWidth: 800,
            color: "#FAFAFA",
          }}
        >
          Everything your sessions need.
        </h2>
        <p style={{ fontSize: 15, color: "#71717A", marginBottom: 48, maxWidth: 600 }}>
          Six modules that snap together. Use what you need.
        </p>

        {FEATURES.map((f, i) => (
          <FeatureRow
            key={f.screenshot ?? f.headline}
            num={`5.${i + 1}`}
            label={FEATURE_SECTIONS[i]?.label ?? "MODULE"}
            title={f.headline}
            body={f.body}
            img={f.screenshot ?? ""}
            imgAlt={f.screenshotLabel}
            reverse={i % 2 === 1}
            stats={FEATURE_STATS[i]}
          />
        ))}
      </div>
    </section>
  );
}
