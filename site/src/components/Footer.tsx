export default function Footer() {
  return (
    <footer style={{ padding: "0 56px 40px", background: "#08080B" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div
          className="flex items-center"
          style={{
            paddingTop: 24,
            borderTop: "1px solid #1A1A22",
            justifyContent: "space-between",
            fontSize: 11,
            color: "#52525B",
            letterSpacing: 1,
            fontFamily: "var(--font-mono)",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <a
            href="/"
            className="inline-flex items-center"
            style={{ gap: 10, color: "#FAFAFA", fontSize: 14 }}
          >
            <span
              aria-hidden
              style={{
                width: 22,
                height: 22,
                borderRadius: 5,
                background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
                display: "inline-block",
              }}
            />
            set
            <span style={{ color: "#C4B5FD", fontWeight: 700 }}>crate</span>
          </a>
          <div>v1.3.0 · macOS · Windows · Made by a producer, for producers.</div>
          <div className="flex" style={{ gap: 18 }}>
            <a href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </a>
            <a href="/terms" className="hover:text-white transition-colors">
              Terms
            </a>
            <a href="/refund" className="hover:text-white transition-colors">
              Refund
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
