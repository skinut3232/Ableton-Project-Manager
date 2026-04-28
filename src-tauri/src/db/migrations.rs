// ============================================================================
// MIGRATION CHECKLIST (before writing a new migration)
// ============================================================================
// [ ] Is every CREATE TABLE guarded by a table-existence check?
// [ ] Is every ALTER TABLE ADD COLUMN guarded by a column-existence check?
// [ ] Are ALTER TABLE statements wrapped in .ok()?
// [ ] Is the version bump the LAST statement?
// [ ] Am I adding a searchable field? → Update FTS rebuild (see queries.rs)
// [ ] Did I add the new migration call to the migration runner function?
// [ ] Did I test with a fresh DB (no existing data)?
// [ ] Did I test with an existing DB (data already present)?
// ============================================================================

use rusqlite::Connection;

const SCHEMA_SQL: &str = include_str!("schema.sql");

pub fn run_migrations(conn: &Connection) -> Result<(), String> {
    // Check if schema_version table exists
    let has_schema: bool = conn
        .query_row(
            "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='schema_version'",
            [],
            |row| row.get::<_, i64>(0),
        )
        .map(|count| count > 0)
        .map_err(|e| format!("Failed to check schema: {}", e))?;

    if !has_schema {
        conn.execute_batch(SCHEMA_SQL)
            .map_err(|e| format!("Failed to run initial migration: {}", e))?;
        log::info!("Database schema created successfully");
    } else {
        let version: i64 = conn
            .query_row("SELECT MAX(version) FROM schema_version", [], |row| row.get(0))
            .map_err(|e| format!("Failed to get schema version: {}", e))?;
        log::info!("Database at schema version {}", version);

        // Migration v1 → v2: add musical_key column
        if version < 2 {
            conn.execute_batch(
                "ALTER TABLE projects ADD COLUMN musical_key TEXT NOT NULL DEFAULT '';
                 INSERT INTO schema_version (version) VALUES (2);"
            ).map_err(|e| format!("Migration v2 failed: {}", e))?;
            log::info!("Migrated database to schema version 2");
        }

        // Migration v2 → v3: add progress column
        if version < 3 {
            conn.execute_batch(
                "ALTER TABLE projects ADD COLUMN progress INTEGER DEFAULT NULL;
                 INSERT INTO schema_version (version) VALUES (3);"
            ).map_err(|e| format!("Migration v3 failed: {}", e))?;
            log::info!("Migrated database to schema version 3");
        }

        // Migration v3 → v4: add markers, tasks, project_references, assets tables
        // Also check table existence as a safety net (handles case where version
        // was bumped to 4 by schema.sql but tables weren't created)
        let has_tasks: bool = conn
            .query_row(
                "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='tasks'",
                [],
                |row| row.get::<_, i64>(0),
            )
            .map(|count| count > 0)
            .unwrap_or(false);

        if version < 4 || !has_tasks {
            conn.execute_batch(
                "CREATE TABLE IF NOT EXISTS markers (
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

                INSERT OR IGNORE INTO schema_version (version) VALUES (4);"
            ).map_err(|e| format!("Migration v4 failed: {}", e))?;
            log::info!("Migrated database to schema version 4");
        }

        // Migration v4 → v5: add cover columns to projects + mood_board table
        // Also check column existence as a safety net (handles partial migration
        // where version was bumped but ALTER TABLEs didn't apply)
        let has_cover_type: bool = conn
            .query_row(
                "SELECT COUNT(*) FROM pragma_table_info('projects') WHERE name='cover_type'",
                [],
                |row| row.get::<_, i64>(0),
            )
            .map(|count| count > 0)
            .unwrap_or(false);

        if version < 5 || !has_cover_type {
            // Run each ALTER TABLE individually so partial failures don't block the rest
            let alter_stmts = [
                "ALTER TABLE projects ADD COLUMN cover_type TEXT NOT NULL DEFAULT 'none'",
                "ALTER TABLE projects ADD COLUMN cover_locked INTEGER NOT NULL DEFAULT 0",
                "ALTER TABLE projects ADD COLUMN cover_seed TEXT",
                "ALTER TABLE projects ADD COLUMN cover_style_preset TEXT NOT NULL DEFAULT 'default'",
                "ALTER TABLE projects ADD COLUMN cover_asset_id INTEGER REFERENCES assets(id) ON DELETE SET NULL",
                "ALTER TABLE projects ADD COLUMN cover_updated_at TEXT",
            ];
            for stmt in &alter_stmts {
                conn.execute(stmt, []).ok(); // Ignore "duplicate column" errors
            }

            conn.execute_batch(
                "CREATE TABLE IF NOT EXISTS mood_board (
                     id INTEGER PRIMARY KEY AUTOINCREMENT,
                     project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                     asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
                     sort_order INTEGER NOT NULL DEFAULT 0,
                     created_at TEXT NOT NULL DEFAULT (datetime('now')),
                     UNIQUE(project_id, asset_id)
                 );
                 CREATE INDEX IF NOT EXISTS idx_mood_board_project_id ON mood_board(project_id);

                 -- Backfill existing artwork as 'uploaded'
                 UPDATE projects SET cover_type = 'uploaded' WHERE artwork_path IS NOT NULL AND artwork_path != '';

                 INSERT OR IGNORE INTO schema_version (version) VALUES (5);"
            ).map_err(|e| format!("Migration v5 failed: {}", e))?;
            log::info!("Migrated database to schema version 5 (cover columns + mood_board)");
        }

        // Migration v5 → v6: standalone FTS table (strip HTML from notes before indexing)
        if version < 6 {
            // Drop the content-sync triggers (they insert raw HTML into FTS)
            conn.execute_batch(
                "DROP TRIGGER IF EXISTS projects_ai;
                 DROP TRIGGER IF EXISTS projects_ad;
                 DROP TRIGGER IF EXISTS projects_au;
                 DROP TABLE IF EXISTS projects_fts;
                 CREATE VIRTUAL TABLE projects_fts USING fts5(name, genre_label, notes, tags_text);
                 INSERT INTO schema_version (version) VALUES (6);"
            ).map_err(|e| format!("Migration v6 failed: {}", e))?;

            // Rebuild entire FTS index with HTML-stripped notes
            crate::db::queries::rebuild_all_fts(conn)?;

            log::info!("Migrated database to schema version 6 (standalone FTS, HTML stripping)");
        }

        // Migration v6 → v7: add project_notes table + migrate existing notes
        if version < 7 {
            conn.execute_batch(
                "CREATE TABLE IF NOT EXISTS project_notes (
                     id INTEGER PRIMARY KEY AUTOINCREMENT,
                     project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                     content TEXT NOT NULL DEFAULT '',
                     created_at TEXT NOT NULL DEFAULT (datetime('now')),
                     updated_at TEXT NOT NULL DEFAULT (datetime('now'))
                 );
                 CREATE INDEX IF NOT EXISTS idx_project_notes_project_id ON project_notes(project_id);"
            ).map_err(|e| format!("Migration v7 failed (create table): {}", e))?;

            // Migrate existing projects.notes → project_notes (strip HTML, skip empty)
            let mut stmt = conn.prepare(
                "SELECT id, notes FROM projects WHERE notes IS NOT NULL AND notes != ''"
            ).map_err(|e| format!("Migration v7 failed (read notes): {}", e))?;

            let rows: Vec<(i64, String)> = stmt
                .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))
                .map_err(|e| format!("Migration v7 failed (query notes): {}", e))?
                .filter_map(|r| r.ok())
                .collect();
            drop(stmt);

            for (project_id, html_notes) in &rows {
                let plain = crate::db::queries::strip_html_tags(html_notes).trim().to_string();
                if !plain.is_empty() {
                    conn.execute(
                        "INSERT INTO project_notes (project_id, content) VALUES (?1, ?2)",
                        rusqlite::params![project_id, plain],
                    ).ok();
                }
            }

            conn.execute_batch(
                "INSERT INTO schema_version (version) VALUES (7);"
            ).map_err(|e| format!("Migration v7 failed (version bump): {}", e))?;

            // Rebuild FTS to use project_notes instead of projects.notes
            crate::db::queries::rebuild_all_fts(conn)?;

            log::info!("Migrated database to schema version 7 (project_notes table)");
        }

        // Migration v7 → v8: add spotify_references table
        if version < 8 {
            conn.execute_batch(
                "CREATE TABLE IF NOT EXISTS spotify_references (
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
                 INSERT INTO schema_version (version) VALUES (8);"
            ).map_err(|e| format!("Migration v8 failed: {}", e))?;
            log::info!("Migrated database to schema version 8 (spotify_references)");
        }

        // Migration v8 → v9: add sync tracking columns + sync_meta table
        if version < 9 {
            migrate_v8_to_v9(conn)?;
        }

        // Migration v9 → v10: add mp3_url column to bounces
        if version < 10 {
            conn.execute(
                "ALTER TABLE bounces ADD COLUMN mp3_url TEXT", [],
            ).ok();
            conn.execute_batch(
                "INSERT INTO schema_version (version) VALUES (10);"
            ).map_err(|e| format!("Migration v10 failed: {}", e))?;
            log::info!("Migrated database to schema version 10 (bounces.mp3_url)");
        }

        // Migration v10 → v11: add cover_url column to projects
        if version < 11 {
            conn.execute(
                "ALTER TABLE projects ADD COLUMN cover_url TEXT", [],
            ).ok();
            conn.execute_batch(
                "INSERT INTO schema_version (version) VALUES (11);"
            ).map_err(|e| format!("Migration v11 failed: {}", e))?;
            log::info!("Migrated database to schema version 11 (projects.cover_url)");
        }

        // Migration v11 → v12: .als parsing (plugins, samples, FTS plugins_text)
        #[allow(unused_assignments)]
        if version < 12 {
            // New tables for plugins and samples
            conn.execute_batch(
                "CREATE TABLE IF NOT EXISTS project_plugins (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                    name TEXT NOT NULL,
                    plugin_type TEXT NOT NULL DEFAULT 'unknown'
                );
                CREATE TABLE IF NOT EXISTS project_samples (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
                    path TEXT NOT NULL,
                    filename TEXT NOT NULL,
                    is_missing INTEGER NOT NULL DEFAULT 0
                );
                CREATE INDEX IF NOT EXISTS idx_project_plugins_project_id ON project_plugins(project_id);
                CREATE INDEX IF NOT EXISTS idx_project_plugins_name ON project_plugins(name);
                CREATE INDEX IF NOT EXISTS idx_project_samples_project_id ON project_samples(project_id);"
            ).map_err(|e| format!("Migration v12 tables failed: {}", e))?;

            // New columns on projects
            conn.execute("ALTER TABLE projects ADD COLUMN has_missing_deps INTEGER NOT NULL DEFAULT 0", []).ok();
            conn.execute("ALTER TABLE projects ADD COLUMN als_parsed_at INTEGER", []).ok();

            // Recreate FTS with plugins_text column
            conn.execute("DROP TABLE IF EXISTS projects_fts", []).ok();
            conn.execute_batch(
                "CREATE VIRTUAL TABLE IF NOT EXISTS projects_fts USING fts5(
                    name, genre_label, notes, tags_text, plugins_text
                );"
            ).map_err(|e| format!("Migration v12 FTS failed: {}", e))?;

            // Rebuild full FTS index
            crate::db::queries::rebuild_all_fts(conn)?;

            conn.execute_batch("INSERT INTO schema_version (version) VALUES (12);")
                .map_err(|e| format!("Migration v12 failed: {}", e))?;
            log::info!("Migrated database to schema version 12 (als parsing, plugins, samples, FTS plugins_text)");
        }

        // Migration v12 → v13: collections, version notes, bounce notes, file_size
        if version < 13 {
            migrate_v12_to_v13(conn)?;
        }

        if version < 14 {
            migrate_v13_to_v14(conn)?;
        }
    }

    Ok(())
}

fn migrate_v13_to_v14(conn: &Connection) -> Result<(), String> {
    // bounces.peaks — JSON-encoded array of f32 amplitude peaks (200 buckets).
    // Computed at scan time by parse_wav_peaks; NULL for bounces that haven't
    // been rescanned yet, or whose WAV format we couldn't decode.
    let has_peaks: bool = conn
        .prepare("SELECT COUNT(*) FROM pragma_table_info('bounces') WHERE name='peaks'")
        .and_then(|mut s| s.query_row([], |r| r.get::<_, i64>(0)))
        .unwrap_or(0)
        > 0;
    if !has_peaks {
        conn.execute("ALTER TABLE bounces ADD COLUMN peaks TEXT", []).ok();
    }

    conn.execute_batch("INSERT INTO schema_version (version) VALUES (14);")
        .map_err(|e| format!("Migration v14 version bump failed: {}", e))?;
    log::info!("Migrated database to schema version 14 (bounces.peaks)");
    Ok(())
}

fn migrate_v8_to_v9(conn: &Connection) -> Result<(), String> {
    // Create sync_meta table for storing sync-related key-value pairs
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS sync_meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL DEFAULT ''
        );"
    ).map_err(|e| format!("Migration v9 failed (sync_meta): {}", e))?;

    // Add sync tracking columns to all syncable tables.
    // Each ALTER TABLE is wrapped in .ok() to handle partial migrations gracefully.
    let syncable_tables = [
        "projects",
        "tags",
        "bounces",
        "ableton_sets",
        "sessions",
        "markers",
        "tasks",
        "project_notes",
        "project_references",
        "spotify_references",
        "assets",
        "mood_board",
    ];

    for table in &syncable_tables {
        conn.execute(
            &format!("ALTER TABLE {} ADD COLUMN remote_id INTEGER", table), [],
        ).ok();
        conn.execute(
            &format!("ALTER TABLE {} ADD COLUMN sync_status TEXT NOT NULL DEFAULT 'unsynced'", table), [],
        ).ok();
        conn.execute(
            &format!("ALTER TABLE {} ADD COLUMN sync_updated_at TEXT", table), [],
        ).ok();
    }

    // Also add sync columns to project_tags (junction table with composite PK)
    conn.execute(
        "ALTER TABLE project_tags ADD COLUMN sync_status TEXT NOT NULL DEFAULT 'unsynced'", [],
    ).ok();
    conn.execute(
        "ALTER TABLE project_tags ADD COLUMN sync_updated_at TEXT", [],
    ).ok();

    // Bump version
    conn.execute_batch(
        "INSERT INTO schema_version (version) VALUES (9);"
    ).map_err(|e| format!("Migration v9 failed (version bump): {}", e))?;

    log::info!("Migrated database to schema version 9 (sync tracking columns)");
    Ok(())
}

fn migrate_v12_to_v13(conn: &Connection) -> Result<(), String> {
    // --- Collections (smart and manual) ---
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS collections (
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
        CREATE INDEX IF NOT EXISTS idx_version_notes_set_id ON version_notes(set_id);"
    ).map_err(|e| format!("Migration v13 tables failed: {}", e))?;

    // --- ALTER TABLE additions ---
    conn.execute("ALTER TABLE bounces ADD COLUMN notes TEXT NOT NULL DEFAULT ''", []).ok();
    conn.execute("ALTER TABLE ableton_sets ADD COLUMN file_size INTEGER", []).ok();

    // Bump version
    conn.execute_batch("INSERT INTO schema_version (version) VALUES (13);")
        .map_err(|e| format!("Migration v13 version bump failed: {}", e))?;

    log::info!("Migrated database to schema version 13 (collections, version notes, bounce notes, file_size)");
    Ok(())
}

// ============================================================================
// MIGRATION TEMPLATE
// ============================================================================
// Copy this template when adding a new migration. Every migration MUST be
// idempotent — it must be safe to run multiple times without crashing.
//
// Rules:
//   1. Always check if a table exists before CREATE TABLE
//   2. Always check if a column exists before ALTER TABLE ADD COLUMN
//   3. Wrap ALTER TABLE statements in .ok() so partial migrations can recover
//   4. Bump the schema version as the last step (atomically)
//   5. Never rename or remove columns — add new ones and deprecate the old
//   6. Never delete data as part of a migration
//   7. If adding a searchable field (name, genre, notes, tags), also update
//      the FTS rebuild function (see Fix #4 in gotcha-fixes.md)
//
// fn migrate_vN_to_vN_plus_1(conn: &Connection) -> Result<(), String> {
//
//     // --- NEW TABLE (check existence first) ---
//     let table_exists: bool = conn
//         .query_row(
//             "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='my_new_table'",
//             [],
//             |row| row.get(0),
//         )
//         .unwrap_or(false);
//
//     if !table_exists {
//         conn.execute_batch(
//             "CREATE TABLE my_new_table (
//                 id INTEGER PRIMARY KEY AUTOINCREMENT,
//                 project_id INTEGER NOT NULL,
//                 value TEXT NOT NULL DEFAULT '',
//                 created_at TEXT NOT NULL DEFAULT (datetime('now')),
//                 FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
//             );"
//         ).map_err(|e| format!("Failed to create my_new_table: {}", e))?;
//     }
//
//     // --- NEW COLUMN (check existence first) ---
//     let has_column: bool = conn
//         .prepare("SELECT COUNT(*) FROM pragma_table_info('projects') WHERE name='my_new_column'")
//         .and_then(|mut stmt| stmt.query_row([], |row| row.get::<_, i64>(0)))
//         .unwrap_or(0) > 0;
//
//     if !has_column {
//         conn.execute(
//             "ALTER TABLE projects ADD COLUMN my_new_column TEXT NOT NULL DEFAULT ''",
//             [],
//         ).ok(); // .ok() so it won't crash if column was partially added before
//     }
//
//     // --- NEW INDEX (use IF NOT EXISTS) ---
//     conn.execute(
//         "CREATE INDEX IF NOT EXISTS idx_my_new_table_project_id ON my_new_table(project_id)",
//         [],
//     ).ok();
//
//     // --- BUMP VERSION (always last) ---
//     conn.execute("UPDATE schema_version SET version = N+1", [])
//         .map_err(|e| format!("Failed to update schema version: {}", e))?;
//
//     Ok(())
// }
// ============================================================================
