interface ScrewProps {
  size?: number;
}

export default function Screw({ size = 8 }: ScrewProps) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: "50%",
        background: "radial-gradient(circle at 30% 30%, #4A4A56, #1A1A22)",
        border: "1px solid #0A0A0E",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute", left: 1, right: 1, top: "50%", height: 1,
          background: "#0A0A0E",
          transform: "translateY(-.5px) rotate(35deg)",
        }}
      />
    </div>
  );
}
