import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { AudioPlayer } from '../components/audio/AudioPlayer';
import { useAudioStore } from '../stores/audioStore';
import { useState, useEffect, useCallback } from 'react';
import { listen } from '@tauri-apps/api/event';
import { useQueryClient } from '@tanstack/react-query';
import { useLibraryStore } from '../stores/libraryStore';
import { useProjects } from '../hooks/useProjects';
import { useSpotifyAuthStatus } from '../hooks/useSpotify';
import { useSpotifyPlayer } from '../hooks/useSpotifyPlayer';
import { useSpotifyPlayerStore } from '../stores/spotifyPlayerStore';
import { SyncIndicator } from '../components/ui/SyncIndicator';
import { TrialBanner } from '../components/license/TrialBanner';
import { useRestoreSession } from '../hooks/useAuth';
import { isModKey } from '../lib/platform';
import { CollectionsList } from '../components/collections/CollectionsList';
import { LibrarySidebar } from '../components/library/LibrarySidebar';
import { RecentProjects } from '../components/library/RecentProjects';
import { ScanStatusIndicator } from '../components/library/ScanStatusIndicator';
import { UpdateBanner } from '../components/ui/UpdateBanner';
import { useLicenseStatus } from '../hooks/useLicense';
import { openUrl } from '@tauri-apps/plugin-opener';
import { ScanProgressModal } from '../components/library/ScanProgressModal';
import type { ScanProgress } from '../types';

export function AppLayout() {
  const currentBounce = useAudioStore((s) => s.currentBounce);
  const navigate = useNavigate();
  const location = useLocation();
  const setSearchQuery = useLibraryStore((s) => s.setSearchQuery);
  const sidebarWidth = useLibraryStore((s) => s.sidebarWidth);
  const setSidebarWidth = useLibraryStore((s) => s.setSidebarWidth);
  const { data: license } = useLicenseStatus();
  const { data: projects } = useProjects();
  const queryClient = useQueryClient();
  const isLibraryRoute = location.pathname === '/' || location.pathname === '/library';
  const isProjectRoute = location.pathname.startsWith('/project/');
  const projectCount = projects?.length ?? 0;

  // Drag-to-resize sidebar.
  const [isResizing, setIsResizing] = useState(false);
  useEffect(() => {
    if (!isResizing) return;
    const onMove = (e: MouseEvent) => setSidebarWidth(e.clientX);
    const onUp = () => setIsResizing(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isResizing, setSidebarWidth]);

  // Global scan progress listener — works on every page (Settings, Library, etc.)
  const [scanProgress, setScanProgress] = useState<ScanProgress | null>(null);
  useEffect(() => {
    const unlistenPromise = listen<ScanProgress>('scan-progress', (event) => {
      if (event.payload.stage === 'complete') {
        setScanProgress(null);
        queryClient.invalidateQueries({ queryKey: ['projects'] });
      } else {
        setScanProgress(event.payload);
      }
    });
    return () => { unlistenPromise.then((fn) => fn()); };
  }, [queryClient]);

  // Restore Supabase session on mount
  const restoreSession = useRestoreSession();
  useEffect(() => {
    restoreSession.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Spotify auth status + SDK init
  const { data: authStatus } = useSpotifyAuthStatus();
  const setAuthStatus = useSpotifyPlayerStore((s) => s.setAuthStatus);
  useEffect(() => {
    if (authStatus) setAuthStatus(authStatus);
  }, [authStatus, setAuthStatus]);
  useSpotifyPlayer(authStatus?.logged_in ?? false, authStatus?.is_premium ?? false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';

    if ((isModKey(e) && e.key === 'f') || (e.key === '/' && !isInput)) {
      e.preventDefault();
      const searchInput = document.getElementById('search-input');
      searchInput?.focus();
    }

    if (e.key === ' ' && !isInput) {
      e.preventDefault();
      const audio = useAudioStore.getState().audioElement;
      if (audio.src) {
        if (audio.paused) audio.play();
        else audio.pause();
      }
    }

    if (e.key === 'Escape') {
      if (isInput) {
        (target as HTMLInputElement).blur();
        if (target.id === 'search-input') {
          setSearchQuery('');
        }
      } else {
        navigate('/');
      }
    }

    if (isModKey(e) && e.shiftKey && e.key === 'R') {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent('random-project'));
      return;
    }

    if (isModKey(e) && e.key === 'r') {
      e.preventDefault();
      // Trigger refresh via custom event
      window.dispatchEvent(new CustomEvent('refresh-library'));
    }
  }, [navigate, setSearchQuery]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex h-screen bg-bg-primary text-text-primary">
      {/* Global scan progress overlay — shows on any page */}
      {scanProgress && <ScanProgressModal progress={scanProgress} />}

      {/* Sidebar — studio-panel direction, drag-to-resize */}
      <nav
        className="relative flex shrink-0 flex-col border-r border-border-default bg-gradient-to-b from-bg-secondary to-bg-primary"
        style={{ width: sidebarWidth }}
      >
        {/* Brand chip */}
        <div className="border-b border-border-default px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div
              className="grid h-7 w-7 place-items-center rounded-md"
              style={{
                background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
                boxShadow: '0 1px 0 rgba(255,255,255,.2) inset, 0 4px 10px rgba(124,58,237,.4)',
              }}
            >
              <div className="h-2.5 w-2.5 rounded-sm bg-white/90" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-bold tracking-tight text-text-primary">SetCrate</div>
              <div className="font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted">
                v1.3.0 · {projectCount} PROJ
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable middle */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto py-3">
          {/* Navigation */}
          <div className="px-2">
            <div className="px-3 pb-1.5 font-brand text-[9px] uppercase tracking-[0.16em] text-text-muted">
              Navigation
            </div>
            <div className="flex flex-col gap-0.5">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                    isActive
                      ? 'border border-brand-400/20 bg-brand-400/10 text-text-primary'
                      : 'border border-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                  }`
                }
              >
                <span className="w-3 text-center">&#9835;</span>
                <span className="flex-1">Library</span>
              </NavLink>
              <NavLink
                to="/health"
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                    isActive
                      ? 'border border-brand-400/20 bg-brand-400/10 text-text-primary'
                      : 'border border-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                  }`
                }
              >
                <span className="w-3 text-center">&#9636;</span>
                <span className="flex-1">Dashboard</span>
              </NavLink>
            </div>
          </div>

          {/* Library filter sections — only on Library route */}
          {isLibraryRoute && <LibrarySidebar />}

          {/* Recent projects — only on Project Detail route */}
          {isProjectRoute && <RecentProjects />}

          {/* Collections */}
          <div className="border-t border-border-default pt-3">
            <CollectionsList />
          </div>
        </div>

        {/* Bottom: settings + upgrade + telemetry */}
        <div className="border-t border-border-default px-2 py-2">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                isActive
                  ? 'border border-brand-400/20 bg-brand-400/10 text-text-primary'
                  : 'border border-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
              }`
            }
          >
            <span className="w-3 text-center">&#9881;</span>
            <span className="flex-1">Settings</span>
          </NavLink>

          {license?.status === 'TrialActive' && license.checkout_url && (
            <button
              onClick={() => openUrl(license.checkout_url)}
              className="mt-2 w-full rounded-md bg-brand-600 p-2.5 text-center transition-colors hover:bg-brand-700"
            >
              <div className="text-xs font-semibold text-white">Upgrade</div>
              <div className="mt-0.5 font-brand text-[9px] uppercase tracking-[0.16em] text-brand-200">
                {license.days_remaining ?? 0} day{(license.days_remaining ?? 0) !== 1 ? 's' : ''} left
              </div>
            </button>
          )}
        </div>

        {/* Telemetry strip — scan status + sync */}
        <div className="space-y-2 border-t border-border-default px-4 py-2.5">
          <ScanStatusIndicator />
          <SyncIndicator />
        </div>

        {/* Drag-to-resize handle — thin strip on the right edge */}
        <div
          onMouseDown={(e) => {
            e.preventDefault();
            setIsResizing(true);
          }}
          onDoubleClick={() => setSidebarWidth(240)}
          title="Drag to resize · double-click to reset"
          className={`absolute right-0 top-0 z-10 h-full w-1.5 cursor-col-resize transition-colors ${
            isResizing ? 'bg-brand-400/60' : 'hover:bg-brand-400/40'
          }`}
        />
      </nav>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <UpdateBanner />
        <TrialBanner />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
        {currentBounce && <AudioPlayer />}
      </div>
    </div>
  );
}
