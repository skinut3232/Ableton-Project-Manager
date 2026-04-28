export type ProjectStatus = 'Sketch' | 'Write' | 'Arrange' | 'Mix' | 'Master' | 'Done';

export interface Project {
  id: number;
  name: string;
  project_path: string;
  genre_label: string;
  musical_key: string;
  status: ProjectStatus;
  rating: number | null;
  bpm: number | null;
  in_rotation: boolean;
  notes: string;
  artwork_path: string | null;
  current_set_path: string | null;
  archived: boolean;
  missing: boolean;
  progress: number | null;
  last_worked_on: string | null;
  created_at: string;
  updated_at: string;
  tags: Tag[];
  cover_type: 'none' | 'generated' | 'uploaded' | 'moodboard';
  cover_locked: boolean;
  cover_seed: string | null;
  cover_style_preset: string;
  cover_asset_id: number | null;
  cover_updated_at: string | null;
  has_missing_deps: boolean;
  als_parsed_at: number | null;
  /** Amplitude peaks of the project's primary (newest) bounce, ~200 floats in 0..1.
   *  null when the project has no bounces, or its WAV couldn't be decoded. */
  current_bounce_peaks: number[] | null;
}

export interface ProjectDetail {
  project: Project;
  sets: AbletonSet[];
  bounces: Bounce[];
  sessions: Session[];
}

export interface AbletonSet {
  id: number;
  project_id: number;
  set_path: string;
  modified_time: string;
  file_size: number | null;
}

export interface Bounce {
  id: number;
  project_id: number;
  bounce_path: string;
  modified_time: string;
  duration_seconds: number | null;
  notes: string;
  /** Amplitude peaks (0..1), ~200 buckets. null if not yet computed. */
  peaks: number[] | null;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Session {
  id: number;
  project_id: number;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number | null;
  note: string;
}

export interface Setting {
  key: string;
  value: string;
}

export interface ScanSummary {
  found: number;
  new: number;
  updated: number;
  missing: number;
  errors: string[];
}

export interface DiscoveredProject {
  path: string;
  name: string;
  genre_label: string;
}

export interface ProjectFilters {
  statuses?: string[];
  tag_ids?: number[];
  genres?: string[];
  in_rotation?: boolean;
  min_rating?: number;
  updated_since_days?: number;
  search_query?: string;
  show_archived?: boolean;
  sort_by?: string;
  sort_dir?: string;
  collection_id?: number;
}

export interface IncompleteSession {
  session: Session;
  project_name: string;
}

// ── Studio Timeline types ──

export type MarkerType = 'note' | 'mix' | 'task' | 'idea' | 'issue';

export interface Marker {
  id: number;
  project_id: number;
  bounce_id: number | null;
  timestamp_seconds: number;
  type: MarkerType;
  text: string;
  created_at: string;
  updated_at: string;
}

export type TaskCategory = 'Drums' | 'Bass' | 'Synths' | 'Arrangement' | 'Mix' | 'Master' | 'Release';

export interface ProjectTask {
  id: number;
  project_id: number;
  title: string;
  done: boolean;
  category: TaskCategory;
  linked_marker_id: number | null;
  linked_timestamp_seconds: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectReference {
  id: number;
  project_id: number;
  url: string;
  title: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface MoodBoardPin {
  id: number;
  project_id: number;
  asset_id: number;
  sort_order: number;
  created_at: string;
  stored_path: string;
  original_filename: string;
}

export interface ProjectNote {
  id: number;
  project_id: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface SpotifyReference {
  id: number;
  project_id: number;
  spotify_id: string;
  spotify_type: 'track' | 'album';
  name: string;
  artist_name: string;
  album_name: string;
  album_art_url: string;
  duration_ms: number | null;
  spotify_url: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface SpotifySearchResult {
  spotify_id: string;
  spotify_type: 'track' | 'album';
  name: string;
  artist_name: string;
  album_name: string;
  album_art_url: string;
  duration_ms: number | null;
  spotify_url: string;
}

export interface SpotifyAuthStatus {
  logged_in: boolean;
  display_name: string | null;
  is_premium: boolean;
}

// ── SoundCloud types ──

export interface SoundCloudAuthStatus {
  logged_in: boolean;
  username: string | null;
}

export interface SoundCloudUploadResult {
  permalink_url: string;
  title: string;
}

// ── ALS Parsing types ──

export interface PluginInfo {
  name: string;
  plugin_type: string;
}

export interface SampleInfo {
  path: string;
  filename: string;
  is_missing: boolean;
}

// ── Scan Progress types ──

export interface ScanProgress {
  current: number;
  total: number;
  project_name: string;
  stage: 'scanning' | 'generating_covers' | 'complete';
}

export type AssetType = 'image' | 'audio' | 'generic';

export interface ProjectAsset {
  id: number;
  project_id: number;
  original_filename: string;
  stored_path: string;
  asset_type: AssetType;
  tags: string;
  created_at: string;
  updated_at: string;
}

// ── Cloud Sync types ──

export interface AuthStatus {
  logged_in: boolean;
  email: string | null;
  user_id: string | null;
  configured: boolean;
}

export interface SyncStatus {
  enabled: boolean;
  pending_push: number;
  last_push_at: string | null;
  last_pull_at: string | null;
}

// ── License types ──

export type LicenseStatus = 'TrialActive' | 'TrialExpired' | 'Activated' | 'Expired' | 'OfflineGrace';

export interface LicenseInfo {
  status: LicenseStatus;
  days_remaining: number | null;
  checkout_url: string;
  license_key_masked: string | null;
}

// ── Version Timeline types ──

export interface VersionNote {
  id: number;
  set_id: number;
  project_id: number;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface VersionTimelineEntry {
  set: AbletonSet;
  note: string | null;
  note_id: number | null;
}

// ── Collections types ──

export type CollectionType = 'smart' | 'manual';

export interface Collection {
  id: number;
  name: string;
  collection_type: CollectionType;
  icon: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  project_count: number;
}

export interface SmartCollectionRule {
  id: number;
  collection_id: number;
  field: SmartFilterField;
  operator: SmartFilterOperator;
  value: string;
  sort_order: number;
}

export interface SmartCollectionRuleInput {
  field: string;
  operator: string;
  value: string;
}

export type SmartFilterField =
  | 'bpm' | 'key' | 'genre' | 'status' | 'tag' | 'plugin'
  | 'in_rotation' | 'rating' | 'last_worked_on' | 'has_missing_deps' | 'progress';

export type SmartFilterOperator =
  | 'gt' | 'lt' | 'eq' | 'gte' | 'lte' | 'between'
  | 'is' | 'is_not' | 'has' | 'has_not' | 'contains'
  | 'within_days' | 'older_than_days';

// ── Health Dashboard types ──

export interface LibraryHealth {
  total_projects: number;
  total_als_files: number;
  total_bounces: number;
  total_disk_size_bytes: number;
  missing_deps_count: number;
  stale_projects_count: number;
  stale_threshold_days: number;
  status_breakdown: StatusCount[];
  genre_breakdown: GenreCount[];
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface GenreCount {
  genre: string;
  count: number;
}

// ── Update Checker types ──

export interface UpdateInfo {
  update_available: boolean;
  current_version: string;
  latest_version: string;
  release_url: string;
  release_notes: string;
}
