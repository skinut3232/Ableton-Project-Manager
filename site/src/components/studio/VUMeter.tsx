interface VUMeterProps {
  level?: number;
  label: string;
}

export default function VUMeter({ level = 0.6, label }: VUMeterProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div
        style={{
          width: 18, height: 90,
          background: "linear-gradient(180deg, #050507, #0E0E13)",
          border: "1px solid #2D2D38", borderRadius: 3, padding: 2,
          display: "flex", flexDirection: "column-reverse",
        }}
      >
        {Array.from({ length: 14 }).map((_, i) => {
          const lit = i / 14 < level;
          const danger = i > 11;
          const warn = i > 9;
          return (
            <div
              key={i}
              style={{
                flex: 1, marginBottom: 1, borderRadius: 1,
                background: lit
                  ? danger
                    ? "#F87171"
                    : warn
                      ? "#FBBF24"
                      : "#34D399"
                  : "#1A1A22",
                boxShadow: lit ? "0 0 4px currentColor" : "none",
              }}
            />
          );
        })}
      </div>
      <div
        style={{ fontSize: 8, letterSpacing: 1, color: "#52525B", textTransform: "uppercase" }}
      >
        {label}
      </div>
    </div>
  );
}
