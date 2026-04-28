interface MiniWaveformProps {
  /** Amplitude peaks, 0..1, computed in the Rust scanner. */
  peaks: number[] | null | undefined;
  /** Number of bars to render. We resample peaks down to this count. */
  bars?: number;
  /** Bar height ceiling, px. */
  height?: number;
  /**
   *   "sliver"  — translucent white bars on a dark gradient (cover overlay)
   *   "inline"  — purple "played" prefix + dim "unplayed" suffix (list rows)
   */
  variant?: 'sliver' | 'inline';
  /** Played proportion (0..1) for inline variant. Defaults to 0. */
  progress?: number;
  className?: string;
}

/**
 * Renders the amplitude waveform of the project's primary bounce. Peaks are
 * precomputed during the WAV scan (see `parse_wav_peaks` in Rust) and stored
 * as JSON on the bounces row. When peaks are missing (sketch with no bounce
 * yet, or undecodable WAV), renders nothing — more honest than faking it.
 */
export function MiniWaveform({
  peaks,
  bars = 40,
  height = 20,
  variant = 'inline',
  progress = 0,
  className = '',
}: MiniWaveformProps) {
  if (!peaks || peaks.length === 0) {
    return <div className={className} style={{ height }} aria-hidden />;
  }

  const samples = downsample(peaks, bars);
  const playedCount = Math.floor(bars * progress);

  return (
    <div
      className={`flex items-end gap-px ${className}`}
      style={{ height }}
      aria-hidden
    >
      {samples.map((amp, i) => {
        // Peaks are 0..1. Floor at 0.04 of height so quiet sections still draw a sliver.
        const h = Math.max(height * 0.04, amp * (height - 2));
        const isPlayed = i < playedCount;
        let bg: string;
        let opacity: number;
        if (variant === 'sliver') {
          bg = 'bg-white';
          opacity = 0.55;
        } else if (isPlayed) {
          bg = 'bg-brand-400';
          opacity = 0.85;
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

/**
 * Resample a peaks array down to `targetLen` buckets. We take the max of
 * each source slice — preserves transient hits at lower bar counts.
 */
function downsample(peaks: number[], targetLen: number): number[] {
  if (peaks.length <= targetLen) return peaks;
  const out = new Array<number>(targetLen);
  for (let i = 0; i < targetLen; i++) {
    const start = Math.floor((i * peaks.length) / targetLen);
    const end = Math.floor(((i + 1) * peaks.length) / targetLen);
    let max = 0;
    for (let j = start; j < end; j++) {
      if (peaks[j] > max) max = peaks[j];
    }
    out[i] = max;
  }
  return out;
}
