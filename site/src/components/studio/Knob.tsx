interface KnobProps {
  value?: number;
  label: string;
  sub?: string;
}

export default function Knob({ value = 0.7, label, sub }: KnobProps) {
  const angle = -135 + value * 270;
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          width: 64, height: 64, borderRadius: "50%",
          background: "radial-gradient(circle at 30% 28%, #2A2A36 0%, #16161E 60%, #0A0A0E 100%)",
          border: "1px solid #2D2D38",
          boxShadow:
            "0 2px 4px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.03), inset 0 -2px 4px rgba(0,0,0,.6)",
          position: "relative",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            position: "absolute", inset: 8, borderRadius: "50%",
            background: "radial-gradient(circle at 35% 30%, #1F1F28, #0E0E13)",
            transform: `rotate(${angle}deg)`,
            transition: "transform .3s ease",
          }}
        >
          <div
            style={{
              position: "absolute", left: "50%", top: 4, width: 2, height: 14,
              background: "#A78BFA", borderRadius: 1, transform: "translateX(-50%)",
              boxShadow: "0 0 6px rgba(167,139,250,.6)",
            }}
          />
        </div>
        {Array.from({ length: 11 }).map((_, i) => {
          const a = -135 + i * 27;
          return (
            <div
              key={i}
              style={{
                position: "absolute", left: "50%", top: "50%",
                width: 1, height: 4, background: "#3F3F46",
                transformOrigin: "0 28px",
                transform: `translate(-.5px, -28px) rotate(${a}deg)`,
              }}
            />
          );
        })}
      </div>
      <div
        style={{
          fontSize: 9, letterSpacing: 1.5, color: "#A1A1AA",
          marginTop: 6, textTransform: "uppercase",
        }}
      >
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: 8, letterSpacing: 1, color: "#52525B", marginTop: 2 }}>
          {sub}
        </div>
      )}
    </div>
  );
}
