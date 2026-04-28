import type { ProjectStatus } from '../../types';

interface StatusBadgeProps {
  status: ProjectStatus;
  size?: 'sm' | 'md';
  /** Floating chrome (over a cover image). Adds blur + dark backdrop so the pill reads on any palette. */
  floating?: boolean;
}

/**
 * Studio-panel dot pill — `● MIX` mono uppercase with a colored dot keyed
 * to the status. Replaces the old solid colored block badge.
 */
export function StatusBadge({ status, size = 'sm', floating = false }: StatusBadgeProps) {
  const palette = STATUS_PALETTE[status];
  const sizeClasses =
    size === 'sm'
      ? 'px-1.5 py-0.5 text-[9px] tracking-[0.12em]'
      : 'px-2 py-1 text-[10px] tracking-[0.14em]';
  const dotSize = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border font-brand uppercase ${sizeClasses}`}
      style={{
        color: palette.fg,
        borderColor: palette.bd,
        background: floating ? 'rgba(0,0,0,0.55)' : palette.bg,
        backdropFilter: floating ? 'blur(4px)' : undefined,
      }}
    >
      <span className={`shrink-0 rounded-full ${dotSize}`} style={{ background: palette.fg }} />
      {status}
    </span>
  );
}

const STATUS_PALETTE: Record<ProjectStatus, { fg: string; bg: string; bd: string }> = {
  Sketch: { fg: '#A1A1AA', bg: 'rgba(82,82,91,0.15)', bd: 'rgba(82,82,91,0.4)' },
  Write: { fg: '#60A5FA', bg: 'rgba(96,165,250,0.10)', bd: 'rgba(96,165,250,0.3)' },
  Arrange: { fg: '#A78BFA', bg: 'rgba(167,139,250,0.10)', bd: 'rgba(167,139,250,0.3)' },
  Mix: { fg: '#FB923C', bg: 'rgba(251,146,60,0.10)', bd: 'rgba(251,146,60,0.3)' },
  Master: { fg: '#FBBF24', bg: 'rgba(251,191,36,0.10)', bd: 'rgba(251,191,36,0.3)' },
  Done: { fg: '#34D399', bg: 'rgba(52,211,153,0.10)', bd: 'rgba(52,211,153,0.3)' },
};
