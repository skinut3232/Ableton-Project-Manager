import PanelHeader from "./studio/PanelHeader";
import MiniLibrary from "./MiniLibrary";

export default function MiniLibrarySection() {
  return (
    <section
      style={{
        padding: "80px 56px",
        borderBottom: "1px solid #1A1A22",
        background: "#0A0A0E",
      }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <PanelHeader number="06" title="TRY IT · LIVE" color="#34D399" />

        <div
          className="grid items-start"
          style={{ gridTemplateColumns: "1fr 2fr", gap: 40 }}
        >
          <div>
            <h2
              style={{
                fontSize: 36,
                fontWeight: 700,
                letterSpacing: -1,
                lineHeight: 1.1,
                marginBottom: 18,
                color: "#FAFAFA",
              }}
            >
              Search a sample<br />library. No signup.
            </h2>
            <p
              style={{
                fontSize: 13,
                color: "#A1A1AA",
                lineHeight: 1.7,
                marginBottom: 18,
              }}
            >
              This is a snippet of the real library view. Type, filter, sort — the index is local,
              the search is instant.
            </p>
            <div
              style={{
                padding: 16,
                background: "#11111A",
                border: "1px solid #1E1E26",
                borderRadius: 6,
                fontSize: 11,
                color: "#71717A",
                lineHeight: 1.7,
                fontFamily: "var(--font-mono)",
              }}
            >
              <div style={{ color: "#A78BFA", marginBottom: 4 }}>$ try</div>
              <div>· filter by status</div>
              <div>· sort by BPM</div>
              <div>· search &quot;downtempo&quot;</div>
            </div>
          </div>
          <MiniLibrary accent="#A78BFA" />
        </div>
      </div>
    </section>
  );
}
