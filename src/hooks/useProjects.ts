import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tauriInvoke } from './useTauriInvoke';
import type { Project, ProjectDetail, ProjectFilters, ScanSummary, DiscoveredProject } from '../types';
import { useLibraryStore } from '../stores/libraryStore';

export function useProjects() {
  const searchQuery = useLibraryStore(s => s.searchQuery);
  const sortBy = useLibraryStore(s => s.sortBy);
  const showArchived = useLibraryStore(s => s.showArchived);
  const statusFilters = useLibraryStore(s => s.statusFilters);
  const tagFilters = useLibraryStore(s => s.tagFilters);
  const genreFilters = useLibraryStore(s => s.genreFilters);
  const smartFilters = useLibraryStore(s => s.smartFilters);
  const tableSortDir = useLibraryStore(s => s.tableSortDir);
  const activeCollectionId = useLibraryStore(s => s.activeCollectionId);

  const filters = useMemo(() => {
    const f: ProjectFilters = {
      sort_by: sortBy,
      sort_dir: tableSortDir,
      show_archived: showArchived,
    };
    if (searchQuery.trim()) f.search_query = searchQuery.trim();
    if (statusFilters.length > 0) f.statuses = statusFilters;
    if (tagFilters.length > 0) f.tag_ids = tagFilters;
    if (genreFilters.length > 0) f.genres = genreFilters;
    if (activeCollectionId !== null) f.collection_id = activeCollectionId;

    for (const sf of smartFilters) {
      if (!sf.active) continue;
      switch (sf.key) {
        case 'in_rotation': f.in_rotation = true; break;
        case 'top_rated': f.min_rating = 4; break;
        case 'last_7_days': f.updated_since_days = 7; break;
        case 'last_30_days': f.updated_since_days = 30; break;
        case 'near_done': f.statuses = [...(f.statuses || []), 'Mix', 'Master']; break;
      }
    }
    return f;
  }, [searchQuery, sortBy, tableSortDir, showArchived, statusFilters, tagFilters, genreFilters, smartFilters, activeCollectionId]);

  return useQuery({
    queryKey: ['projects', filters],
    queryFn: () => tauriInvoke<Project[]>('get_projects', { filters }),
  });
}

/**
 * Unfiltered list of projects sorted by last_worked_on (most recent first).
 * Used by the sidebar "Recent" section on project detail pages so it stays
 * meaningful regardless of what filters the library has active.
 */
export function useRecentProjects() {
  return useQuery({
    queryKey: ['projects', 'recent'],
    queryFn: () => tauriInvoke<Project[]>('get_projects', {
      filters: {
        sort_by: 'last_worked_on',
        sort_dir: 'desc',
        show_archived: false,
      } satisfies ProjectFilters,
    }),
  });
}

export function useProjectDetail(id: number) {
  return useQuery({
    queryKey: ['project', id],
    queryFn: () => tauriInvoke<ProjectDetail>('get_project_detail', { id }),
    enabled: id > 0,
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      id: number;
      name?: string;
      status?: string;
      rating?: number;
      bpm?: number;
      inRotation?: boolean;
      notes?: string;
      genreLabel?: string;
      musicalKey?: string;
      archived?: boolean;
      progress?: number;
    }) => tauriInvoke<Project>('update_project', args),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.id] });
    },
  });
}

export function useScanLibrary() {
  return useMutation({
    // scan_library now returns immediately and runs in a background thread.
    // The "scan-progress" event with stage "complete" (handled in AppLayout)
    // triggers the project list refresh when the scan actually finishes.
    mutationFn: () => tauriInvoke<void>('scan_library'),
  });
}

export function useRefreshLibrary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => tauriInvoke<ScanSummary>('refresh_library'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useAddProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (folderPath: string) => tauriInvoke<ScanSummary>('add_project', { folderPath }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useDiscoverProjects() {
  return useMutation({
    mutationFn: () => tauriInvoke<DiscoveredProject[]>('discover_untracked_projects'),
  });
}

export function useImportProjects() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projects: DiscoveredProject[]) => tauriInvoke<ScanSummary>('import_projects', { projects }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useQuickCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: { name: string; parentFolder: string }) =>
      tauriInvoke<Project>('quick_create_project', args),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
