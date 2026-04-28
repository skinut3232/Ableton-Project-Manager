import { useEffect, useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import { useSettings, getSettingValue } from '../../hooks/useSettings';

/**
 * Studio-panel telemetry strip showing the most recent library scan time
 * and the configured root folder. Reads dataUpdatedAt from useProjects()
 * — TanStack Query updates this whenever the projects query refetches
 * after a refresh, so it tracks scan freshness without needing a
 * dedicated server-side timestamp.
 */
export function ScanStatusIndicator() {
  const { dataUpdatedAt, isFetching, status } = useProjects();
  const { data: settings } = useSettings();
  const rootFolder = getSettingValue(settings, 'root_folder') ?? '';

  // Tick once a minute so "2 min ago" stays accurate without the parent
  // re-rendering on every event.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  let dotColor = '#52525B';
  let dotShadow = 'none';
  let label: string;
  if (status === 'pending') {
    label = 'Loading';
  } else if (status === 'error') {
    dotColor = '#F87171';
    label = 'Scan error';
  } else if (isFetching) {
    dotColor = '#FBBF24';
    dotShadow = '0 0 6px rgba(251,191,36,.6)';
    label = 'Scanning';
  } else if (dataUpdatedAt) {
    dotColor = '#34D399';
    dotShadow = '0 0 6px rgba(52,211,153,.5)';
    label = `Scan · OK · ${formatRelative(dataUpdatedAt)}`;
  } else {
    label = 'Not scanned';
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted">
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ background: dotColor, boxShadow: dotShadow }}
        />
        <span className="truncate">{label}</span>
      </div>
      {rootFolder && (
        <div
          className="font-brand text-[9px] tracking-[0.08em] text-text-muted/70 truncate"
          title={rootFolder}
        >
          {rootFolder}
        </div>
      )}
    </div>
  );
}

function formatRelative(ts: number): string {
  const diffMs = Date.now() - ts;
  const sec = Math.floor(diffMs / 1000);
  if (sec < 5) return 'just now';
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}
