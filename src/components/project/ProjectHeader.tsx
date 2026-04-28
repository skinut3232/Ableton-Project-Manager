import { useState, useRef, useEffect } from 'react';
import { RatingStars } from '../ui/RatingStars';
import { CoverImage } from '../ui/CoverImage';
import { CoverLightbox } from '../cover/CoverLightbox';
import { ChangeCoverModal } from '../cover/ChangeCoverModal';
import { StatusBadge } from '../ui/StatusBadge';
import { PROJECT_STATUSES, MUSICAL_KEYS } from '../../lib/constants';
import { formatTimestamp, getRelativeTime } from '../../lib/utils';
import type { Project, Bounce, Session, ProjectStatus } from '../../types';
import { generateSongName } from '../../lib/songNameGenerator';

interface ProjectHeaderProps {
  project: Project;
  bounces?: Bounce[];
  sessions?: Session[];
  onUpdate: (field: string, value: unknown) => void;
}

export function ProjectHeader({ project, bounces = [], sessions = [], onUpdate }: ProjectHeaderProps) {
  const [showLightbox, setShowLightbox] = useState(false);
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(project.name);
  const [editingStatus, setEditingStatus] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameValue(project.name);
  }, [project.name]);

  useEffect(() => {
    if (editingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [editingName]);

  const commitName = () => {
    setEditingName(false);
    const trimmed = nameValue.trim();
    if (trimmed && trimmed !== project.name) {
      onUpdate('name', trimmed);
    } else {
      setNameValue(project.name);
    }
  };

  const primaryBounce = bounces[0];
  const durationLabel = primaryBounce?.duration_seconds != null
    ? formatDuration(primaryBounce.duration_seconds)
    : '—';
  const lastWorkedLabel = project.last_worked_on ? getRelativeTime(project.last_worked_on) : '—';

  return (
    <div className="flex gap-6">
      {/* Framed cover */}
      <div className="relative shrink-0 group">
        <div
          className="rounded-xl border border-border-default bg-gradient-to-b from-bg-elevated to-bg-secondary p-1.5"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.04), 0 12px 30px rgba(0,0,0,.5)' }}
        >
          <CoverImage
            project={project}
            size="lg"
            className="rounded-lg"
            onClick={() => setShowLightbox(true)}
            showLock
          />
        </div>
        <div
          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl cursor-pointer"
          onClick={() => setShowLightbox(true)}
        >
          <span className="text-xs text-white">View cover</span>
        </div>
      </div>

      {showLightbox && (
        <CoverLightbox
          project={project}
          onClose={() => setShowLightbox(false)}
          onChangeCover={() => { setShowLightbox(false); setShowCoverModal(true); }}
        />
      )}
      {showCoverModal && (
        <ChangeCoverModal
          project={project}
          onClose={() => setShowCoverModal(false)}
        />
      )}

      {/* Info column */}
      <div className="flex-1 min-w-0">
        {/* Mono section label + status pill */}
        <div className="mb-2 flex items-center gap-2.5">
          <span className="font-brand text-[10px] uppercase tracking-[0.2em] text-brand-400">
            [ Project{project.genre_label ? ` · ${project.genre_label}` : ''} / {project.name} ]
          </span>
          <button
            onClick={() => setEditingStatus(!editingStatus)}
            className="cursor-pointer transition-opacity hover:opacity-80"
            title="Click to change status"
          >
            <StatusBadge status={project.status as ProjectStatus} size="md" />
          </button>
          {editingStatus && (
            <select
              autoFocus
              value={project.status}
              onChange={(e) => { onUpdate('status', e.target.value); setEditingStatus(false); }}
              onBlur={() => setEditingStatus(false)}
              className="rounded-md border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}
        </div>

        {/* Big H1 — click to rename */}
        <div className="mb-3">
          {editingName ? (
            <div className="flex items-center gap-2">
              <input
                ref={nameInputRef}
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={commitName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitName();
                  if (e.key === 'Escape') { setNameValue(project.name); setEditingName(false); }
                }}
                className="flex-1 min-w-0 rounded-lg border border-border-default bg-bg-elevated px-2 py-0.5 text-3xl font-bold tracking-tight text-text-primary focus:border-brand-500 focus:outline-none"
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setNameValue(generateSongName())}
                className="shrink-0 flex items-center gap-1 rounded-md border border-border-default bg-bg-elevated px-2 py-1 text-[10px] text-text-secondary hover:text-text-primary hover:border-text-muted transition-colors"
                title="Generate a random song name"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
                  <path d="M13.5 2.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm2-9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-6 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm6 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-9 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm6 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm3-3a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm0 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/>
                </svg>
                Name it for me
              </button>
            </div>
          ) : (
            <h1
              className="cursor-pointer truncate text-3xl font-bold tracking-tight text-text-primary transition-colors hover:text-text-secondary"
              onClick={() => setEditingName(true)}
              title="Click to rename"
            >
              {project.name}
            </h1>
          )}
        </div>

        {/* Hardware metadata strip — 6 cells */}
        <div
          className="mb-3 grid grid-cols-6 overflow-hidden rounded-md border border-border-default bg-bg-primary"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.02)' }}
        >
          <MetaCellEditableNumber
            label="BPM"
            value={project.bpm}
            accent="#A78BFA"
            onCommit={(v) => onUpdate('bpm', v)}
          />
          <MetaCellEditableSelect
            label="Key"
            value={project.musical_key}
            options={MUSICAL_KEYS}
            accent="#60A5FA"
            onCommit={(v) => onUpdate('musicalKey', v)}
          />
          <MetaCellEditableText
            label="Genre"
            value={project.genre_label}
            onCommit={(v) => onUpdate('genreLabel', v)}
          />
          <MetaCell label="Duration" value={durationLabel} />
          <MetaCell label="Last Worked" value={lastWorkedLabel} />
          <MetaCell label="Sessions" value={String(sessions.length)} isLast />
        </div>

        {/* Rating + action pills row */}
        <div className="flex flex-wrap items-center gap-3">
          <RatingStars
            rating={project.rating}
            onChange={(r) => onUpdate('rating', r || null)}
            size="md"
          />
          <div className="h-4 w-px bg-border-default" />
          <ActionPill
            active={project.in_rotation}
            onClick={() => onUpdate('inRotation', !project.in_rotation)}
            activeColor="#34D399"
          >
            {project.in_rotation ? '● In Rotation' : '○ In Rotation'}
          </ActionPill>
          <ActionPill
            active={project.archived}
            onClick={() => onUpdate('archived', !project.archived)}
          >
            {project.archived ? 'Archived' : 'Archive'}
          </ActionPill>
        </div>

        {/* Progress slider — kept below the strip */}
        <div className="mt-3 flex items-center gap-3">
          <label className="font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted shrink-0">
            Done
          </label>
          <div className="flex flex-1 max-w-xs items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={project.progress ?? 0}
              onChange={(e) => onUpdate('progress', parseInt(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-bg-surface
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:w-4
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-brand-500
                [&::-webkit-slider-thumb]:hover:bg-brand-400
                [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(139,92,246,0.5)]
                [&::-webkit-slider-thumb]:transition-colors"
            />
            <span className={`w-10 text-right font-brand text-xs ${
              project.progress == null ? 'text-text-muted' : 'text-text-primary'
            }`}>
              {project.progress != null ? `${project.progress}%` : '—'}
            </span>
          </div>
        </div>

        {project.last_worked_on && (
          <p className="mt-2 text-xs text-text-muted">
            Last worked on: {formatTimestamp(project.last_worked_on)}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Metadata strip cells ────────────────────────────────────────

function MetaCell({ label, value, accent = '#FAFAFA', isLast = false }: {
  label: string;
  value: string;
  accent?: string;
  isLast?: boolean;
}) {
  return (
    <div className={`px-3 py-2.5 ${isLast ? '' : 'border-r border-border-default'}`}>
      <div className="font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted mb-1">
        {label}
      </div>
      <div className="font-brand text-sm font-semibold truncate" style={{ color: accent }}>
        {value}
      </div>
    </div>
  );
}

function MetaCellEditableNumber({ label, value, accent, onCommit }: {
  label: string;
  value: number | null;
  accent: string;
  onCommit: (v: number | null) => void;
}) {
  return (
    <div className="border-r border-border-default px-3 py-2.5">
      <div className="font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted mb-1">
        {label}
      </div>
      <input
        type="number"
        value={value ?? ''}
        onChange={(e) => onCommit(e.target.value ? parseFloat(e.target.value) : null)}
        placeholder="—"
        className="w-full bg-transparent font-brand text-sm font-semibold outline-none"
        style={{ color: value != null ? accent : '#52525B' }}
      />
    </div>
  );
}

function MetaCellEditableSelect({ label, value, options, accent, onCommit }: {
  label: string;
  value: string;
  options: readonly string[];
  accent: string;
  onCommit: (v: string) => void;
}) {
  return (
    <div className="border-r border-border-default px-3 py-2.5">
      <div className="font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted mb-1">
        {label}
      </div>
      <select
        value={value}
        onChange={(e) => onCommit(e.target.value)}
        className="-ml-1 w-[calc(100%+0.25rem)] cursor-pointer bg-transparent font-brand text-sm font-semibold outline-none"
        style={{ color: value ? accent : '#52525B' }}
      >
        {options.map((k) => (
          <option key={k} value={k} className="bg-bg-elevated">
            {k || '—'}
          </option>
        ))}
      </select>
    </div>
  );
}

function MetaCellEditableText({ label, value, onCommit }: {
  label: string;
  value: string;
  onCommit: (v: string) => void;
}) {
  return (
    <div className="border-r border-border-default px-3 py-2.5">
      <div className="font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted mb-1">
        {label}
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onCommit(e.target.value)}
        placeholder="—"
        className="w-full bg-transparent font-brand text-sm font-semibold text-text-primary outline-none placeholder:text-text-muted"
      />
    </div>
  );
}

function ActionPill({ children, active, onClick, activeColor }: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  activeColor?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1 font-brand text-[10px] uppercase tracking-[0.12em] transition-colors ${
        active
          ? 'border-brand-400/30 bg-brand-400/10 text-text-primary'
          : 'border-border-default bg-bg-elevated text-text-muted hover:text-text-secondary'
      }`}
      style={active && activeColor ? { color: activeColor, borderColor: `${activeColor}40` } : undefined}
    >
      {children}
    </button>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
