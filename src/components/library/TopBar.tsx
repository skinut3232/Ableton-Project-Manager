import { useLibraryStore } from '../../stores/libraryStore';
import { SORT_OPTIONS } from '../../lib/constants';
import { Button } from '../ui/Button';
import { ColumnSelector } from './ColumnSelector';
import { MOD_KEY_LABEL } from '../../lib/platform';

interface TopBarProps {
  isAdding: boolean;
  onAddProject: () => void;
  onRandomProject: () => void;
  onNewProject: () => void;
  onRescan?: () => void;
  isRescanning?: boolean;
  projectCount: number;
}

export function TopBar({
  isAdding,
  onAddProject,
  onRandomProject,
  onNewProject,
  onRescan,
  isRescanning,
  projectCount,
}: TopBarProps) {
  const searchQuery = useLibraryStore((s) => s.searchQuery);
  const setSearchQuery = useLibraryStore((s) => s.setSearchQuery);
  const sortBy = useLibraryStore((s) => s.sortBy);
  const setSortBy = useLibraryStore((s) => s.setSortBy);
  const viewMode = useLibraryStore((s) => s.viewMode);
  const setViewMode = useLibraryStore((s) => s.setViewMode);

  return (
    <div className="flex items-center gap-3">
      {/* Search */}
      <div className="relative flex-1 max-w-md">
        <input
          id="search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search projects, tags, plugins…"
          className="w-full rounded-md border border-border-default bg-bg-primary pl-9 pr-14 py-2 text-sm text-text-primary placeholder-text-muted shadow-[inset_0_1px_2px_rgba(0,0,0,.4)] focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <span className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm border border-border-default px-1.5 py-0.5 font-brand text-[9px] uppercase tracking-[0.12em] text-text-muted">
          {MOD_KEY_LABEL}&thinsp;F
        </span>
      </div>

      {/* Sort — only in grid view (table uses column headers) */}
      {viewMode === 'grid' && (
        <div className="flex items-center gap-1.5">
          <span className="font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted">
            Sort
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-md border border-border-default bg-bg-primary px-2.5 py-1.5 text-xs text-text-secondary focus:border-brand-500 focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Column selector — only in table view */}
      {viewMode === 'table' && <ColumnSelector />}

      {/* View toggle */}
      <div className="flex overflow-hidden rounded-md border border-border-default">
        <button
          onClick={() => setViewMode('grid')}
          className={`grid h-8 w-8 place-items-center transition-colors ${
            viewMode === 'grid'
              ? 'bg-bg-elevated text-brand-400'
              : 'bg-transparent text-text-muted hover:text-text-primary'
          }`}
          title="Grid view"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </button>
        <button
          onClick={() => setViewMode('table')}
          className={`grid h-8 w-8 place-items-center border-l border-border-default transition-colors ${
            viewMode === 'table'
              ? 'bg-bg-elevated text-brand-400'
              : 'bg-transparent text-text-muted hover:text-text-primary'
          }`}
          title="Table view"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Rescan — gradient hardware-style button */}
      {onRescan && (
        <button
          onClick={onRescan}
          disabled={isRescanning}
          className="flex items-center gap-1.5 rounded-md border border-border-default bg-gradient-to-b from-bg-elevated to-bg-secondary px-3 py-1.5 font-brand text-[10px] uppercase tracking-[0.12em] text-brand-400 transition-colors hover:border-brand-400/40 disabled:cursor-not-allowed disabled:opacity-50"
          title={`Rescan library (${MOD_KEY_LABEL}+R)`}
        >
          <span className={isRescanning ? 'animate-spin' : ''}>↻</span>
          {isRescanning ? 'Scanning' : 'Rescan'}
        </button>
      )}

      {/* Random Project */}
      <Button
        variant="secondary"
        size="sm"
        onClick={onRandomProject}
        disabled={projectCount === 0}
        title={`Random project (${MOD_KEY_LABEL}+Shift+R)`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <rect x="3" y="3" width="18" height="18" rx="3" strokeWidth={2} />
          <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </Button>

      {/* New Project */}
      <Button variant="secondary" size="sm" onClick={onNewProject}>
        New
      </Button>

      {/* Add Project */}
      <Button size="sm" onClick={onAddProject} disabled={isAdding}>
        {isAdding ? (
          <span className="inline-flex items-center gap-1.5">
            <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Adding...
          </span>
        ) : (
          '+ Add Project'
        )}
      </Button>
    </div>
  );
}
