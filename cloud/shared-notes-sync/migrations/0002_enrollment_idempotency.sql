-- 40.17.7: durable enrollment idempotency and one-time capability claims.
-- The initial schema is immutable; this numbered migration is additive.
PRAGMA foreign_keys = ON;

ALTER TABLE devices ADD COLUMN device_label TEXT
  CHECK (device_label IS NULL OR length(device_label) BETWEEN 1 AND 80);
ALTER TABLE devices ADD COLUMN fingerprint_sha256 TEXT
  CHECK (fingerprint_sha256 IS NULL OR (
    length(fingerprint_sha256) = 64 AND fingerprint_sha256 NOT GLOB '*[^0-9a-f]*'
  ));

CREATE UNIQUE INDEX IF NOT EXISTS idx_devices_signing_key_id_unique
  ON devices(signing_key_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_devices_ecdh_key_id_unique
  ON devices(ecdh_key_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_devices_signing_public_jwk_unique
  ON devices(signing_public_jwk);
CREATE UNIQUE INDEX IF NOT EXISTS idx_devices_ecdh_public_jwk_unique
  ON devices(ecdh_public_jwk);

CREATE TABLE IF NOT EXISTS device_enrollment_requests (
  request_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('bootstrap', 'pair')),
  request_hash TEXT NOT NULL CHECK (
    length(request_hash) = 64 AND request_hash NOT GLOB '*[^0-9a-f]*'
  ),
  status TEXT NOT NULL CHECK (status IN ('processing', 'completed')),
  claim_id TEXT NOT NULL UNIQUE,
  response_payload_json TEXT CHECK (
    response_payload_json IS NULL OR (
      json_valid(response_payload_json) AND json_type(response_payload_json) = 'object'
    )
  ),
  workspace_id TEXT REFERENCES workspaces(id),
  device_id TEXT REFERENCES devices(id),
  created_at TEXT NOT NULL,
  completed_at TEXT,
  CHECK (
    (status = 'processing' AND response_payload_json IS NULL
      AND workspace_id IS NULL AND device_id IS NULL AND completed_at IS NULL)
    OR
    (status = 'completed' AND response_payload_json IS NOT NULL
      AND workspace_id IS NOT NULL AND device_id IS NOT NULL AND completed_at IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS idx_device_enrollment_requests_created
  ON device_enrollment_requests(created_at);

CREATE TABLE IF NOT EXISTS workspace_bootstrap_tokens (
  token_hash TEXT PRIMARY KEY CHECK (
    length(token_hash) = 64 AND token_hash NOT GLOB '*[^0-9a-f]*'
  ),
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  request_id TEXT UNIQUE REFERENCES device_enrollment_requests(request_id),
  request_hash TEXT CHECK (
    request_hash IS NULL OR (
      length(request_hash) = 64 AND request_hash NOT GLOB '*[^0-9a-f]*'
    )
  ),
  created_at TEXT NOT NULL,
  CHECK (
    (consumed_at IS NULL AND request_id IS NULL AND request_hash IS NULL)
    OR
    (consumed_at IS NOT NULL AND request_id IS NOT NULL AND request_hash IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS device_pairing_sessions (
  session_id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  creator_device_id TEXT NOT NULL REFERENCES devices(id),
  code_hash TEXT NOT NULL UNIQUE CHECK (
    length(code_hash) = 64 AND code_hash NOT GLOB '*[^0-9a-f]*'
  ),
  nonce_hash TEXT NOT NULL UNIQUE CHECK (
    length(nonce_hash) = 64 AND nonce_hash NOT GLOB '*[^0-9a-f]*'
  ),
  status TEXT NOT NULL CHECK (status IN ('open', 'claimed', 'cancelled', 'expired', 'rejected')),
  expires_at TEXT NOT NULL,
  claimed_device_id TEXT REFERENCES devices(id),
  request_id TEXT UNIQUE REFERENCES device_enrollment_requests(request_id),
  request_hash TEXT CHECK (
    request_hash IS NULL OR (
      length(request_hash) = 64 AND request_hash NOT GLOB '*[^0-9a-f]*'
    )
  ),
  fingerprint_sha256 TEXT CHECK (
    fingerprint_sha256 IS NULL OR (
      length(fingerprint_sha256) = 64 AND fingerprint_sha256 NOT GLOB '*[^0-9a-f]*'
    )
  ),
  created_at TEXT NOT NULL,
  claimed_at TEXT,
  closed_at TEXT,
  CHECK (
    (status = 'open' AND claimed_device_id IS NULL AND request_id IS NULL
      AND request_hash IS NULL AND fingerprint_sha256 IS NULL AND claimed_at IS NULL)
    OR
    (status = 'claimed' AND claimed_device_id IS NOT NULL AND request_id IS NOT NULL
      AND request_hash IS NOT NULL AND fingerprint_sha256 IS NOT NULL AND claimed_at IS NOT NULL)
    OR status IN ('cancelled', 'expired', 'rejected')
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_device_pairing_one_open_per_workspace
  ON device_pairing_sessions(workspace_id) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_device_pairing_expiry
  ON device_pairing_sessions(status, expires_at);
