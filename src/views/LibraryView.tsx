import { useState, useEffect, useCallback } from 'react';
import { open } from '@tauri-apps/plugin-dialog';
import { TopBar } from '../components/library/TopBar';
import { FilterBar } from '../components/library/FilterBar';
import { ProjectGrid } from '../components/library/ProjectGrid';
import { ProjectTable } from '../components/library/ProjectTable';
import { BulkActionBar } from '../components/library/BulkActionBar';
import { QuickCreateDialog } from '../components/library/QuickCreateDialog';
import { useProjects, useRefreshLibrary, useAddProject } from '../hooks/useProjects';
import { useSettings, getSettingValue } from '../hooks/useSettings';
import { tauriInvoke } from '../hooks/useTauriInvoke';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../stores/libraryStore';

export function LibraryView() {
  const { data: projects, isLoading, refetch } = useProjects();
  const { data: settings } = useSettings();
  const refreshLibrary = useRefreshLibrary();
  const addProject = useAddProject();
  const navigate = useNavigate();
  const searchQuery = useLibraryStore((s) => s.searchQuery);
  const viewMode = useLibraryStore((s) => s.viewMode);
  const statusFilters = useLibraryStore((s) => s.statusFilters);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const activeCollectionId = useLibraryStore((s) => s.activeCollectionId);
  const setActiveCollectionId = useLibraryStore((s) => s.setActiveCollectionId);

  const rootFolder = getSettingValue(settings, 'root_folder');
  const scanOnLaunch = getSettingValue(settings, 'scan_on_launch') !== 'false';

  // Refresh existing projects on launch
  useEffect(() => {
    if (rootFolder && scanOnLaunch) {
      refreshLibrary.mutate(undefined, { onSuccess: () => refetch() });
    }
  }, []); // Only on mount

  // Listen for refresh event (Ctrl+R)
  const handleRefresh = useCallback(() => {
    if (rootFolder) {
      refreshLibrary.mutate(undefined, { onSuccess: () => refetch() });
    }
  }, [rootFolder, refreshLibrary, refetch]);

  useEffect(() => {
    window.addEventListener('refresh-library', handleRefresh);
    return () => window.removeEventListener('refresh-library', handleRefresh);
  }, [handleRefresh]);

  // Add project via folder picker
  const handleAddProject = async () => {
    const selected = await open({ directory: true, multiple: false, title: 'Select Project Folder' });
    if (selected) {
      addProject.mutate(selected as string);
    }
  };

  // Random project selection
  const handleRandomProject = useCallback(async () => {
    if (!projects?.length) return;
    const project = projects[Math.floor(Math.random() * projects.length)];
    const mode = getSettingValue(settings, 'random_project_mode') || 'preview';

    if (mode === 'ableton' && project.current_set_path) {
      try {
        await tauriInvoke('open_in_ableton', { setPath: project.current_set_path });
      } catch {
        // Fall back to preview mode if Ableton launch fails
        navigate(`/project/${project.id}`, { state: { autoPreview: true } });
      }
    } else {
      navigate(`/project/${project.id}`, { state: { autoPreview: true } });
    }
  }, [projects, settings, navigate]);

  // Listen for random-project event (Ctrl+Shift+R)
  useEffect(() => {
    window.addEventListener('random-project', handleRandomProject);
    return () => window.removeEventListener('random-project', handleRandomProject);
  }, [handleRandomProject]);

  // No root folder configured
  if (!rootFolder) {
    return (
      <EmptyState
        title="Welcome to SetCrate"
        description="Set your root project folder in Settings to get started."
        action={<Button onClick={() => navigate('/settings')}>Go to Settings</Button>}
      />
    );
  }

  // Heading title reflects active filter scope.
  const headingTitle = (() => {
    if (searchQuery.trim()) return `"${searchQuery.trim()}"`;
    if (activeCollectionId !== null) return 'Collection';
    if (statusFilters.length === 1) return statusFilters[0];
    if (statusFilters.length > 1) return `${statusFilters.length} statuses`;
    return 'All projects';
  })();
  const projectCount = projects?.length ?? 0;

  return (
    <div className="space-y-4">
      <TopBar
        isAdding={addProject.isPending}
        onAddProject={handleAddProject}
        onRandomProject={handleRandomProject}
        onNewProject={() => setShowQuickCreate(true)}
        onRescan={handleRefresh}
        isRescanning={refreshLibrary.isPending}
        projectCount={projectCount}
      />
      {activeCollectionId !== null && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-text-secondary">Viewing collection</span>
          <button
            onClick={() => setActiveCollectionId(null)}
            className="text-xs text-brand-400 hover:text-brand-300"
          >
            Clear
          </button>
        </div>
      )}
      <FilterBar />

      {/* Heading row — studio-panel mono labels */}
      <div className="flex items-baseline justify-between gap-4 border-b border-border-default pb-3">
        <div>
          <div className="font-brand text-[9px] uppercase tracking-[0.2em] text-brand-400">
            [ Library · {projectCount} {projectCount === 1 ? 'project' : 'projects'} ]
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary">
            {headingTitle}
          </h1>
        </div>
        <div className="flex items-center gap-1.5 font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_6px_#34D399]" />
          <span>Local · SQLite FTS5</span>
        </div>
      </div>

      {refreshLibrary.isPending && !projects?.length ? (
        <div>
          <p className="text-sm text-text-secondary mb-4">Refreshing library...</p>
          <LoadingSkeleton />
        </div>
      ) : isLoading ? (
        <LoadingSkeleton />
      ) : !projects?.length ? (
        <EmptyState
          title={searchQuery ? 'No matching projects' : 'No projects found'}
          description={
            searchQuery
              ? 'Try a different search term or adjust your filters.'
              : "Click '+ Add Project' to add your first project, or import from Settings."
          }
        />
      ) : viewMode === 'table' ? (
        <ProjectTable projects={projects} />
      ) : (
        <ProjectGrid projects={projects} />
      )}

      <BulkActionBar />
      <QuickCreateDialog isOpen={showQuickCreate} onClose={() => setShowQuickCreate(false)} />

      {/* Refresh error banner */}
      {refreshLibrary.data?.errors && refreshLibrary.data.errors.length > 0 && (
        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3">
          <p className="text-sm font-medium text-yellow-300 mb-1">
            {refreshLibrary.data.errors.length} refresh warning(s)
          </p>
          <ul className="text-xs text-yellow-200/70 space-y-0.5">
            {refreshLibrary.data.errors.slice(0, 5).map((err, i) => (
              <li key={i}>{err}</li>
            ))}
            {refreshLibrary.data.errors.length > 5 && (
              <li>...and {refreshLibrary.data.errors.length - 5} more</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
