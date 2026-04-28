interface MiniWaveformProps {
  /** Stable seed — pass project.id so the same project always draws the same bars. */
  seed: number;
  /** Bar count — 36 for cover slivers, 40 for inline list rows. */
  bars?: number;
  /** Bar height ceiling, px. */
  height?: number;
  /**
   * Render style:
   *   "sliver"  — translucent white bars on a dark gradient, for cover overlays
   *   "inline"  — colored bars where the first ~40% are purple (progress), rest dim
   */
  variant?: 'sliver' | 'inline';
  /** Override the proportion of bars that show as "played" in inline variant (0..1). */
  progress?: number;
  className?: string;
}

/**
 * Deterministic-from-seed waveform bars. Same project id always renders the
 * same shape — fast, no audio decode, no peaks-pipeline plumbing required.
 * The seed math matches the design's `Math.sin(i*1.3 + seed)` formula.
 */
export function MiniWaveform({
  seed,
  bars = 40,
  height = 20,
  variant = 'inline',
  progress = 0.4,
  className = '',
}: MiniWaveformProps) {
  const playedCount = Math.floor(bars * progress);
  return (
    <div
      className={`flex items-end gap-px ${className}`}
      style={{ height }}
      aria-hidden
    >
      {Array.from({ length: bars }, (_, i) => {
        const h = 2 + Math.abs(Math.sin(i * 1.3 + seed)) * (height - 2);
        const isPlayed = i < playedCount;
        let bg = '';
        let opacity = 1;
        if (variant === 'sliver') {
          bg = 'bg-white';
          opacity = 0.55;
        } else if (isPlayed) {
          bg = 'bg-brand-400';
          opacity = 0.8;
        } else {
          bg = 'bg-text-muted';
          opacity = 0.5;
        }
        return (
          <div
            key={i}
            className={`w-0.5 rounded-[1px] ${bg}`}
            style={{ height: h, opacity }}
          />
        );
      })}
    </div>
  );
}
