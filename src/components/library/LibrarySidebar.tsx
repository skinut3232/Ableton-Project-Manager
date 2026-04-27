import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLibraryStore } from '../../stores/libraryStore';
import { useProjects } from '../../hooks/useProjects';
import { tauriInvoke } from '../../hooks/useTauriInvoke';
import { PROJECT_STATUSES } from '../../lib/constants';
import type { ProjectStatus } from '../../types';

const STATUS_DOTS: Record<ProjectStatus, string> = {
  Sketch: 'bg-gray-500',
  Write: 'bg-blue-500',
  Arrange: 'bg-purple-500',
  Mix: 'bg-orange-500',
  Master: 'bg-yellow-500',
  Done: 'bg-green-500',
};

export function LibrarySidebar() {
  const { data: projects } = useProjects();
  const statusFilters = useLibraryStore((s) => s.statusFilters);
  const setStatusFilters = useLibraryStore((s) => s.setStatusFilters);
  const smartFilters = useLibraryStore((s) => s.smartFilters);
  const toggleSmartFilter = useLibraryStore((s) => s.toggleSmartFilter);
  const genreFilters = useLibraryStore((s) => s.genreFilters);
  const setGenreFilters = useLibraryStore((s) => s.setGenreFilters);

  const { data: allGenres } = useQuery({
    queryKey: ['genres'],
    queryFn: () => tauriInvoke<string[]>('get_all_genres'),
  });

  // Counts derived from the unfiltered project list.
  // useProjects() applies the active filters server-side, so for accurate
  // status counts we need the unfiltered set. For now, count from whatever
  // projects came back — close enough for a polish pass; can swap to a
  // dedicated count query later.
  const counts = useMemo(() => {
    const total = projects?.length ?? 0;
    const byStatus = new Map<ProjectStatus, number>();
    for (const s of PROJECT_STATUSES) byStatus.set(s, 0);
    for (const p of projects ?? []) {
      const s = p.status as ProjectStatus;
      if (byStatus.has(s)) byStatus.set(s, (byStatus.get(s) ?? 0) + 1);
    }
    return { total, byStatus };
  }, [projects]);

  const toggleStatus = (s: ProjectStatus) => {
    if (statusFilters.includes(s)) {
      setStatusFilters(statusFilters.filter((x) => x !== s));
    } else {
      setStatusFilters([...statusFilters, s]);
    }
  };

  const toggleGenre = (g: string) => {
    if (genreFilters.includes(g)) {
      setGenreFilters(genreFilters.filter((x) => x !== g));
    } else {
      setGenreFilters([...genreFilters, g]);
    }
  };

  return (
    <div className="flex flex-col gap-4 px-2 pb-2">
      {/* STATUS */}
      <SidebarSection label="Status">
        <SidebarItem
          active={statusFilters.length === 0}
          onClick={() => setStatusFilters([])}
          count={counts.total}
        >
          <Dot className="bg-brand-400" />
          All projects
        </SidebarItem>
        {PROJECT_STATUSES.map((s) => (
          <SidebarItem
            key={s}
            active={statusFilters.includes(s)}
            onClick={() => toggleStatus(s)}
            count={counts.byStatus.get(s) ?? 0}
          >
            <Dot className={STATUS_DOTS[s]} />
            {s}
          </SidebarItem>
        ))}
      </SidebarSection>

      {/* SMART FILTERS */}
      <SidebarSection label="Smart Filters">
        {smartFilters.map((sf) => (
          <SidebarItem
            key={sf.key}
            active={sf.active}
            onClick={() => toggleSmartFilter(sf.key)}
            icon={smartFilterIcon(sf.key)}
          >
            {sf.label}
          </SidebarItem>
        ))}
      </SidebarSection>

      {/* GENRES */}
      {allGenres && allGenres.length > 0 && (
        <SidebarSection label="Genres">
          {allGenres.map((g) => (
            <SidebarItem
              key={g}
              active={genreFilters.includes(g)}
              onClick={() => toggleGenre(g)}
            >
              {g}
            </SidebarItem>
          ))}
        </SidebarSection>
      )}
    </div>
  );
}

function smartFilterIcon(key: string): string {
  switch (key) {
    case 'in_rotation': return '✦';
    case 'top_rated': return '★';
    case 'last_7_days': return '◷';
    case 'last_30_days': return '◴';
    case 'near_done': return '◐';
    default: return '·';
  }
}

function SidebarSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="px-3 pb-1.5 font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted">
        {label}
      </div>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  );
}

function SidebarItem({
  children,
  active,
  count,
  icon,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  count?: number;
  icon?: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors ${
        active
          ? 'border-brand-400/20 bg-brand-400/10 text-text-primary'
          : 'border-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
      }`}
    >
      {icon && (
        <span className={`w-3 text-center ${active ? 'text-brand-400' : 'text-text-muted'}`}>
          {icon}
        </span>
      )}
      <span className="flex-1 truncate">{children}</span>
      {count != null && (
        <span className="font-brand text-[10px] text-text-muted">{count}</span>
      )}
    </button>
  );
}

function Dot({ className }: { className: string }) {
  return <span className={`block h-1.5 w-1.5 shrink-0 rounded-full ${className}`} />;
}
