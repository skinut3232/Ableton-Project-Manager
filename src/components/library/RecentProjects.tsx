import { useNavigate, useParams } from 'react-router-dom';
import { useRecentProjects } from '../../hooks/useProjects';
import { CoverImage } from '../ui/CoverImage';

const RECENT_LIMIT = 8;

/**
 * "Recent" sidebar section — small list of the last N projects the user
 * worked on. Shown only on /project/* routes (handled by the parent
 * AppLayout). Click a row to navigate.
 */
export function RecentProjects() {
  const navigate = useNavigate();
  const params = useParams<{ id: string }>();
  const activeId = params.id ? parseInt(params.id) : null;
  const { data: projects } = useRecentProjects();

  if (!projects || projects.length === 0) return null;

  const recents = projects.slice(0, RECENT_LIMIT);

  return (
    <div className="px-2">
      <div className="px-3 pb-1.5 font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted">
        Recent
      </div>
      <div className="flex flex-col gap-0.5">
        {recents.map((p) => {
          const isActive = activeId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => navigate(`/project/${p.id}`)}
              className={`flex w-full items-center gap-2.5 rounded-md border px-2 py-1.5 text-left transition-colors ${
                isActive
                  ? 'border-brand-400/20 bg-brand-400/10 text-text-primary'
                  : 'border-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
              }`}
            >
              <CoverImage project={p} size="sm" className="shrink-0 rounded" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-medium leading-tight">
                  {p.name}
                </div>
                <div className="font-brand text-[9px] uppercase tracking-[0.08em] text-text-muted leading-tight">
                  {p.bpm != null ? `${p.bpm}` : '—'}
                  {p.musical_key && ` · ${p.musical_key.split(' ')[0]}`}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
