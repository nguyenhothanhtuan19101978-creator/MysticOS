PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  schema_version INTEGER NOT NULL CHECK (schema_version = 1),
  status TEXT NOT NULL CHECK (status IN ('active', 'suspended')),
  data_mode TEXT NOT NULL CHECK (data_mode = 'synthetic-plaintext-v1'),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'revoked')),
  role TEXT NOT NULL CHECK (role IN ('admin')),
  signing_public_jwk TEXT NOT NULL,
  ecdh_public_jwk TEXT NOT NULL,
  signing_key_id TEXT NOT NULL,
  ecdh_key_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  approved_at TEXT,
  revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_devices_workspace_status ON devices(workspace_id, status);

CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL REFERENCES devices(id),
  method TEXT NOT NULL,
  path_and_query TEXT NOT NULL,
  body_sha256_hex TEXT NOT NULL,
  nonce_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_challenges_device_expiry ON challenges(device_id, expires_at);

CREATE TABLE IF NOT EXISTS notes (
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  synthetic_payload_json TEXT NOT NULL CHECK (
    json_valid(synthetic_payload_json)
    AND json_extract(synthetic_payload_json, '$.schemaVersion') = 1
    AND json_extract(synthetic_payload_json, '$.protection') = 'synthetic-plaintext-v1'
    AND json_type(synthetic_payload_json, '$.title') = 'text'
    AND json_type(synthetic_payload_json, '$.content') = 'text'
  ),
  deleted_at TEXT,
  last_modified_by_device_id TEXT NOT NULL REFERENCES devices(id),
  last_operation_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (workspace_id, id)
);

CREATE TABLE IF NOT EXISTS operations (
  operation_id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  device_id TEXT NOT NULL REFERENCES devices(id),
  entity_id TEXT NOT NULL,
  request_sha256_hex TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('processing', 'completed')),
  outcome_json TEXT CHECK (outcome_json IS NULL OR json_valid(outcome_json)),
  created_at TEXT NOT NULL,
  CHECK (
    (status = 'processing' AND outcome_json IS NULL)
    OR (status = 'completed' AND outcome_json IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS idx_operations_workspace_created ON operations(workspace_id, created_at);

CREATE TABLE IF NOT EXISTS changes (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  change_id TEXT NOT NULL UNIQUE,
  cursor_token TEXT NOT NULL UNIQUE,
  operation_id TEXT NOT NULL REFERENCES operations(operation_id),
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  entity_id TEXT NOT NULL,
  operation_type TEXT NOT NULL CHECK (operation_type IN ('CREATE', 'UPDATE', 'DELETE', 'RESTORE')),
  server_version INTEGER NOT NULL,
  synthetic_snapshot_json TEXT NOT NULL CHECK (json_valid(synthetic_snapshot_json)),
  changed_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_changes_workspace_sequence ON changes(workspace_id, sequence);


CREATE TABLE IF NOT EXISTS sync_cursors (
  cursor_token TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  device_id TEXT NOT NULL REFERENCES devices(id),
  sequence INTEGER NOT NULL CHECK (sequence >= 0),
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sync_cursors_scope_sequence
  ON sync_cursors(workspace_id, device_id, sequence);

CREATE TABLE IF NOT EXISTS conflicts (
  conflict_id TEXT PRIMARY KEY,
  operation_id TEXT NOT NULL UNIQUE REFERENCES operations(operation_id),
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  entity_id TEXT NOT NULL,
  expected_version INTEGER NOT NULL,
  actual_version INTEGER NOT NULL,
  synthetic_hub_snapshot_json TEXT NOT NULL CHECK (json_valid(synthetic_hub_snapshot_json)),
  synthetic_candidate_json TEXT NOT NULL CHECK (json_valid(synthetic_candidate_json)),
  status TEXT NOT NULL CHECK (status IN ('open', 'resolved')),
  created_at TEXT NOT NULL,
  resolved_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_conflicts_workspace_status ON conflicts(workspace_id, status);


CREATE TABLE IF NOT EXISTS resync_snapshots (
  snapshot_id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  device_id TEXT NOT NULL REFERENCES devices(id),
  request_id TEXT NOT NULL,
  snapshot_sequence INTEGER NOT NULL CHECK (snapshot_sequence >= 0),
  item_count INTEGER NOT NULL DEFAULT 0 CHECK (item_count >= 0),
  status TEXT NOT NULL CHECK (status IN ('building', 'completed')),
  created_at TEXT NOT NULL,
  UNIQUE (workspace_id, device_id, request_id)
);
CREATE INDEX IF NOT EXISTS idx_resync_snapshots_device_created
  ON resync_snapshots(workspace_id, device_id, created_at);

CREATE TABLE IF NOT EXISTS resync_snapshot_items (
  snapshot_id TEXT NOT NULL REFERENCES resync_snapshots(snapshot_id),
  note_id TEXT NOT NULL,
  server_version INTEGER NOT NULL CHECK (server_version > 0),
  snapshot_json TEXT NOT NULL CHECK (json_valid(snapshot_json)),
  PRIMARY KEY (snapshot_id, note_id)
);

CREATE TABLE IF NOT EXISTS resync_snapshot_cursors (
  cursor_token TEXT PRIMARY KEY,
  snapshot_id TEXT NOT NULL REFERENCES resync_snapshots(snapshot_id),
  after_note_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (snapshot_id, after_note_id)
);
