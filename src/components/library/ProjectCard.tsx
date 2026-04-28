import { StatusBadge } from '../ui/StatusBadge';
import { PlayButton } from '../audio/PlayButton';
import { CoverImage } from '../ui/CoverImage';
import { MiniWaveform } from './MiniWaveform';
import { useLibraryStore } from '../../stores/libraryStore';
import type { Project, ProjectStatus } from '../../types';

interface ProjectCardProps {
  project: Project;
  index: number;
  isFocused: boolean;
  onClick: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
}

export function ProjectCard({ project, index, isFocused, onClick, onContextMenu }: ProjectCardProps) {
  const selectedIds = useLibraryStore((s) => s.selectedProjectIds);
  const toggleSelection = useLibraryStore((s) => s.toggleProjectSelection);
  const isSelected = selectedIds.includes(project.id);
  const hasSelection = selectedIds.length > 0;
  const progress = project.progress ?? 0;
  const progressBg =
    progress >= 100
      ? '#34D399'
      : 'linear-gradient(90deg, #7C3AED, #A78BFA)';

  return (
    <div
      id={`project-card-${index}`}
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`group relative cursor-pointer overflow-hidden rounded-lg border bg-bg-elevated transition-all hover:border-text-muted hover:bg-bg-surface ${
        isFocused ? 'border-brand-500 ring-1 ring-brand-500' : 'border-border-default'
      }`}
    >
      {/* Cover area with overlays */}
      <div className="relative">
        <CoverImage project={project} size="md" className="!rounded-none w-full" />

        {/* Selection checkbox */}
        <div
          className={`absolute top-2 left-2 z-20 ${hasSelection || isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}
          onClick={(e) => { e.stopPropagation(); toggleSelection(project.id); }}
        >
          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer ${
            isSelected ? 'bg-brand-500 border-brand-500' : 'border-text-muted bg-bg-primary/80'
          }`}>
            {isSelected && <span className="text-white text-xs">&#10003;</span>}
          </div>
        </div>

        {/* Status pill — top-left, sits next to checkbox space */}
        <div className={`absolute top-2 z-10 transition-all ${hasSelection || isSelected ? 'left-9' : 'left-2 group-hover:left-9'}`}>
          <StatusBadge status={project.status as ProjectStatus} floating />
        </div>

        {/* Rating chip — top-right */}
        {(project.rating ?? 0) > 0 && (
          <div
            className="absolute top-2 right-2 z-10 flex items-center gap-px rounded-sm border px-1.5 py-0.5"
            style={{
              background: 'rgba(0,0,0,0.55)',
              borderColor: 'rgba(82,82,91,0.5)',
              backdropFilter: 'blur(4px)',
            }}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className="text-[9px]"
                style={{ color: i < (project.rating ?? 0) ? '#FBBF24' : '#3F3F46' }}
              >
                ★
              </span>
            ))}
          </div>
        )}

        {/* Play button — bottom-right hover */}
        <div
          className="absolute bottom-3 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <PlayButton projectId={project.id} project={project} />
        </div>

        {/* Mini-waveform sliver overlay — bottom of cover (real peaks) */}
        {project.current_bounce_peaks && project.current_bounce_peaks.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0.5 z-0 h-6 px-2 pt-2">
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
            <MiniWaveform peaks={project.current_bounce_peaks} bars={36} height={16} variant="sliver" className="relative" />
          </div>
        )}

        {/* Progress bar — last 2px of cover */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-0.5 bg-black/50">
          <div
            className="h-full transition-all"
            style={{ width: `${progress}%`, background: progressBg }}
          />
        </div>
      </div>

      {/* Body */}
      <div className="px-3.5 pb-3 pt-3">
        <div className="mb-1.5 flex items-start justify-between gap-2">
          <h3 className="flex-1 truncate text-sm font-semibold text-text-primary">{project.name}</h3>
          {project.in_rotation && (
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-green-400" title="In Rotation" />
          )}
        </div>

        {/* Mono BPM · key · genre row — design's hardware metadata feel */}
        <div className="flex items-center gap-1.5 font-brand text-[10px] tracking-[0.04em]">
          {project.bpm != null && (
            <span style={{ color: '#A78BFA' }}>
              {project.bpm}
              <span style={{ color: '#3F3F46' }}> BPM</span>
            </span>
          )}
          {project.musical_key && (
            <>
              <span style={{ color: '#3F3F46' }}>·</span>
              <span style={{ color: '#60A5FA' }}>{project.musical_key}</span>
            </>
          )}
          {project.genre_label && (
            <>
              <span style={{ color: '#3F3F46' }}>·</span>
              <span className="truncate text-text-secondary">{project.genre_label}</span>
            </>
          )}
        </div>

        {/* Tags + missing-deps callout */}
        {(project.tags.length > 0 || project.has_missing_deps) && (
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {project.has_missing_deps && (
              <span className="inline-flex items-center gap-1 rounded-sm bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-amber-400" title="Missing samples or plugins">
                &#9888; Missing
              </span>
            )}
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="rounded-sm border border-brand-400/20 bg-brand-400/10 px-1.5 py-0.5 font-brand text-[9px] text-brand-300"
              >
                #{tag.name}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="text-[9px] text-text-muted">+{project.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
