interface PanelLabelProps {
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export default function PanelLabel({ children, color = "#52525B", className }: PanelLabelProps) {
  return (
    <span
      className={`font-mono uppercase ${className ?? ""}`}
      style={{ fontSize: 10, letterSpacing: 2, color }}
    >
      {children}
    </span>
  );
}
