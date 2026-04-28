import Image from "next/image";
import PanelLabel from "./PanelLabel";

interface FeatureRowProps {
  num: string;
  label: string;
  title: string;
  body: string;
  img: string;
  imgAlt: string;
  reverse: boolean;
  stats: ReadonlyArray<readonly [string, string]>;
}

export default function FeatureRow({
  num,
  label,
  title,
  body,
  img,
  imgAlt,
  reverse,
  stats,
}: FeatureRowProps) {
  return (
    <div
      className="grid items-center"
      style={{
        gridTemplateColumns: "1fr 1fr",
        gap: 48,
        padding: "48px 0",
        borderBottom: "1px dashed #1A1A22",
      }}
    >
      <div style={{ order: reverse ? 2 : 1 }}>
        <div className="flex items-center" style={{ gap: 10, marginBottom: 14 }}>
          <span
            style={{
              fontSize: 11,
              fontFamily: "var(--font-mono)",
              color: "#A78BFA",
              border: "1px solid #2A2A35",
              padding: "2px 8px",
              borderRadius: 3,
              background: "#11111A",
            }}
          >
            {num}
          </span>
          <PanelLabel>{label}</PanelLabel>
        </div>
        <h3
          style={{
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: -1,
            lineHeight: 1.15,
            marginBottom: 16,
            color: "#FAFAFA",
          }}
        >
          {title}
        </h3>
        <p style={{ fontSize: 14, color: "#A1A1AA", lineHeight: 1.7, marginBottom: 20 }}>
          {body}
        </p>
        <div className="flex" style={{ gap: 16 }}>
          {stats.map(([v, k]) => (
            <div
              key={k}
              style={{
                padding: "8px 14px",
                background: "#11111A",
                border: "1px solid #1E1E26",
                borderRadius: 5,
              }}
            >
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  fontFamily: "var(--font-mono)",
                  color: "#FAFAFA",
                }}
              >
                {v}
              </div>
              <div
                style={{
                  fontSize: 9,
                  color: "#52525B",
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                }}
              >
                {k}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ order: reverse ? 1 : 2 }}>
        <div className="sp-mac">
          <div className="titlebar">
            <div className="traffic">
              <span className="r" /><span className="y" /><span className="g" />
            </div>
            <div className="titlebar-title">SetCrate — {label.toLowerCase()}</div>
            <div style={{ width: 50 }} />
          </div>
          <Image
            src={img}
            alt={imgAlt}
            width={1280}
            height={800}
            sizes="(max-width: 768px) 100vw, 640px"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>
      </div>
    </div>
  );
}
