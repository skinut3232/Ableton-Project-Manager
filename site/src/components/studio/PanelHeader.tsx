import PanelLabel from "./PanelLabel";

interface PanelHeaderProps {
  number: string;
  title: string;
  suffix?: string;
  color?: string;
  rightLabel?: string;
}

export default function PanelHeader({
  number,
  title,
  suffix,
  color = "#A78BFA",
  rightLabel,
}: PanelHeaderProps) {
  const label = suffix ? `[ ${number} — ${title} ] · ${suffix}` : `[ ${number} — ${title} ]`;
  return (
    <div className="flex items-center gap-3 mb-7">
      <PanelLabel color={color}>{label}</PanelLabel>
      <div
        className="flex-1 h-px"
        style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
      />
      {rightLabel && <PanelLabel color="#52525B">{rightLabel}</PanelLabel>}
    </div>
  );
}
