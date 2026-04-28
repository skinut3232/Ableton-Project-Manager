import Screw from "./Screw";

interface RackPanelProps {
  children: React.ReactNode;
  screws?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function RackPanel({
  children,
  screws = true,
  className,
  style,
}: RackPanelProps) {
  return (
    <div
      className={className}
      style={{
        background: "linear-gradient(180deg, #1A1A22, #14141A)",
        border: "1px solid #2A2A35",
        borderRadius: 10,
        padding: 24,
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,.04), 0 30px 60px -20px rgba(0,0,0,.6)",
        position: "relative",
        ...style,
      }}
    >
      {screws && (
        <>
          <div style={{ position: "absolute", top: 8, left: 8 }}><Screw /></div>
          <div style={{ position: "absolute", top: 8, right: 8 }}><Screw /></div>
          <div style={{ position: "absolute", bottom: 8, left: 8 }}><Screw /></div>
          <div style={{ position: "absolute", bottom: 8, right: 8 }}><Screw /></div>
        </>
      )}
      {children}
    </div>
  );
}
