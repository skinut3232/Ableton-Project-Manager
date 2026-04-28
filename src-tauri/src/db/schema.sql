-- Schema Version Tracking
CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO schema_version (version) VALUES (14);

-- Settings (key-value pairs)
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Default settings
INSERT OR IGNORE INTO settings (key, value) VALUES ('bounce_folder_name', 'Bounces');
INSERT OR IGNORE INTO settings (key, value) VALUES ('scan_on_launch', 'true');

-- Projects
CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    project_path TEXT NOT NULL UNIQUE,
    genre_label TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Sketch',
    rating INTEGER CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
    bpm REAL,
    musical_key TEXT NOT NULL DEFAULT '',
    in_rotation INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    artwork_path TEXT,
    current_set_path TEXT,
    archived INTEGER NOT NULL DEFAULT 0,
    missing INTEGER NOT NULL DEFAULT 0,
    progress INTEGER DEFAULT NULL,
    last_worked_on TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    cover_type TEXT NOT NULL DEFAULT 'none',
    cover_locked INTEGER NOT NULL DEFAULT 0,
    cover_seed TEXT,
    cover_style_preset TEXT NOT NULL DEFAULT 'default',
    cover_asset_id INTEGER REFERENCES assets(id) ON DELETE SET NULL,
    cover_updated_at TEXT,
    cover_url TEXT,
    has_missing_deps INTEGER NOT NULL DEFAULT 0,
    als_parsed_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_archived ON projects(archived);
CREATE INDEX IF NOT EXISTS idx_projects_genre_label ON projects(genre_label);
CREATE INDEX IF NOT EXISTS idx_projects_last_worked_on ON projects(last_worked_on);

-- Ableton Sets
CREATE TABLE IF NOT EXISTS ableton_sets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    set_path TEXT NOT NULL UNIQUE,
    modified_time TEXT NOT NULL,
    file_size INTEGER
);

CREATE INDEX IF NOT EXISTS idx_ableton_sets_project_id ON ableton_sets(project_id);

-- Bounces
CREATE TABLE IF NOT EXISTS bounces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    bounce_path TEXT NOT NULL UNIQUE,
    modified_time TEXT NOT NULL,
    duration_seconds REAL,
    mp3_url TEXT,
    notes TEXT NOT NULL DEFAULT '',
    peaks TEXT
);

CREATE INDEX IF NOT EXISTS idx_bounces_project_id ON bounces(project_id);

-- Tags
CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

-- Project Tags (many-to-many)
CREATE TABLE IF NOT EXISTS project_tags (
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_project_tags_tag_id ON project_tags(tag_id);

-- Sessions
CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    started_at TEXT NOT NULL DEFAULT (datetime('now')),
    ended_at TEXT,
    duration_seconds INTEGER,
    note TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_sessions_project_id ON sessions(project_id);

-- Markers (timestamped annotations on bounces)
CREATE TABLE IF NOT EXISTS markers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    bounce_id INTEGER REFERENCES bounces(id) ON DELETE SET NULL,
    timestamp_seconds REAL NOT NULL DEFAULT 0,
    type TEXT NOT NULL DEFAULT 'note',
    text TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_markers_project_id ON markers(project_id);
CREATE INDEX IF NOT EXISTS idx_markers_bounce_id ON markers(bounce_id);

-- Tasks (per-project, category-grouped, optionally linked to markers)
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT '',
    done INTEGER NOT NULL DEFAULT 0,
    category TEXT NOT NULL DEFAULT 'Arrangement',
    linked_marker_id INTEGER REFERENCES markers(id) ON DELETE SET NULL,
    linked_timestamp_seconds REAL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);

-- References (URL links with notes)
CREATE TABLE IF NOT EXISTS project_references (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    title TEXT,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_project_references_project_id ON project_references(project_id);

-- Assets (uploaded files copied to app data)
CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    original_filename TEXT NOT NULL,
    stored_path TEXT NOT NULL,
    asset_type TEXT NOT NULL DEFAULT 'generic',
    tags TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_assets_project_id ON assets(project_id);

-- Mood Board (pinned images from assets)
CREATE TABLE IF NOT EXISTS mood_board (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(project_id, asset_id)
);
CREATE INDEX IF NOT EXISTS idx_mood_board_project_id ON mood_board(project_id);

-- Project Notes (multiple small notes per project)
CREATE TABLE IF NOT EXISTS project_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    content TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_project_notes_project_id ON project_notes(project_id);

-- Spotify References (saved Spotify tracks/albums per project)
CREATE TABLE IF NOT EXISTS spotify_references (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    spotify_id TEXT NOT NULL,
    spotify_type TEXT NOT NULL DEFAULT 'track',
    name TEXT NOT NULL,
    artist_name TEXT NOT NULL DEFAULT '',
    album_name TEXT NOT NULL DEFAULT '',
    album_art_url TEXT NOT NULL DEFAULT '',
    duration_ms INTEGER,
    spotify_url TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(project_id, spotify_id)
);

CREATE INDEX IF NOT EXISTS idx_spotify_references_project_id ON spotify_references(project_id);

-- Project Plugins (extracted from .als files)
CREATE TABLE IF NOT EXISTS project_plugins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    plugin_type TEXT NOT NULL DEFAULT 'unknown'
);

CREATE INDEX IF NOT EXISTS idx_project_plugins_project_id ON project_plugins(project_id);
CREATE INDEX IF NOT EXISTS idx_project_plugins_name ON project_plugins(name);

-- Project Samples (extracted from .als files)
CREATE TABLE IF NOT EXISTS project_samples (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    path TEXT NOT NULL,
    filename TEXT NOT NULL,
    is_missing INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_project_samples_project_id ON project_samples(project_id);

-- Collections (smart and manual)
CREATE TABLE IF NOT EXISTS collections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    collection_type TEXT NOT NULL DEFAULT 'manual',
    icon TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    remote_id INTEGER,
    sync_status TEXT NOT NULL DEFAULT 'unsynced',
    sync_updated_at TEXT
);

-- Smart collection filter rules (AND logic)
CREATE TABLE IF NOT EXISTS smart_collection_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    collection_id INTEGER NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    field TEXT NOT NULL,
    operator TEXT NOT NULL,
    value TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    remote_id INTEGER,
    sync_status TEXT NOT NULL DEFAULT 'unsynced',
    sync_updated_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_smart_collection_rules_collection_id ON smart_collection_rules(collection_id);

-- Manual collection membership (ordered)
CREATE TABLE IF NOT EXISTS collection_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    collection_id INTEGER NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    remote_id INTEGER,
    sync_status TEXT NOT NULL DEFAULT 'unsynced',
    sync_updated_at TEXT,
    UNIQUE(collection_id, project_id)
);

CREATE INDEX IF NOT EXISTS idx_collection_projects_collection_id ON collection_projects(collection_id);
CREATE INDEX IF NOT EXISTS idx_collection_projects_project_id ON collection_projects(project_id);

-- Version notes (annotations on .als files)
CREATE TABLE IF NOT EXISTS version_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    set_id INTEGER NOT NULL REFERENCES ableton_sets(id) ON DELETE CASCADE,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    remote_id INTEGER,
    sync_status TEXT NOT NULL DEFAULT 'unsynced',
    sync_updated_at TEXT,
    UNIQUE(set_id)
);

CREATE INDEX IF NOT EXISTS idx_version_notes_project_id ON version_notes(project_id);
CREATE INDEX IF NOT EXISTS idx_version_notes_set_id ON version_notes(set_id);

-- FTS5 Virtual Table (standalone — Rust manages inserts/deletes with HTML stripping)
CREATE VIRTUAL TABLE IF NOT EXISTS projects_fts USING fts5(
    name,
    genre_label,
    notes,
    tags_text,
    plugins_text
);
