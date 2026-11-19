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

CREATE UNIQUE INDEX IF NOT EXISTS idx_devices_one_pending_per_workspace
  ON devices(workspace_id) WHERE status = 'pending';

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

-- The synthetic Pilot has one workspace and at most two approved devices.
CREATE UNIQUE INDEX IF NOT EXISTS idx_workspaces_singleton
  ON workspaces ((1));
CREATE TRIGGER IF NOT EXISTS trg_devices_public_key_unique_insert
BEFORE INSERT ON devices
WHEN EXISTS (
  SELECT 1 FROM devices d
  WHERE d.signing_public_jwk IN (NEW.signing_public_jwk, NEW.ecdh_public_jwk)
     OR d.ecdh_public_jwk IN (NEW.signing_public_jwk, NEW.ecdh_public_jwk)
)
BEGIN
  SELECT RAISE(ABORT, 'device public key is already bound');
END;

CREATE TRIGGER IF NOT EXISTS trg_devices_public_key_unique_update
BEFORE UPDATE OF signing_public_jwk, ecdh_public_jwk ON devices
WHEN EXISTS (
  SELECT 1 FROM devices d
  WHERE d.id <> OLD.id
    AND (
      d.signing_public_jwk IN (NEW.signing_public_jwk, NEW.ecdh_public_jwk)
      OR d.ecdh_public_jwk IN (NEW.signing_public_jwk, NEW.ecdh_public_jwk)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'device public key is already bound');
END;

CREATE TRIGGER IF NOT EXISTS trg_devices_approved_limit_insert
BEFORE INSERT ON devices
WHEN NEW.status = 'approved'
  AND (SELECT COUNT(*) FROM devices WHERE workspace_id = NEW.workspace_id AND status = 'approved') >= 2
BEGIN
  SELECT RAISE(ABORT, 'workspace approved device limit reached');
END;

CREATE TRIGGER IF NOT EXISTS trg_devices_approved_limit_update
BEFORE UPDATE OF status, workspace_id ON devices
WHEN NEW.status = 'approved'
  AND (OLD.status <> 'approved' OR OLD.workspace_id <> NEW.workspace_id)
  AND (
    SELECT COUNT(*) FROM devices
    WHERE workspace_id = NEW.workspace_id AND status = 'approved' AND id <> OLD.id
  ) >= 2
BEGIN
  SELECT RAISE(ABORT, 'workspace approved device limit reached');
END;

CREATE TRIGGER IF NOT EXISTS trg_devices_revoked_terminal
BEFORE UPDATE OF status ON devices
WHEN OLD.status = 'revoked' AND NEW.status <> 'revoked'
BEGIN
  SELECT RAISE(ABORT, 'revoked device identity is terminal');
END;

CREATE TRIGGER IF NOT EXISTS trg_bootstrap_token_consumed_immutable
BEFORE UPDATE ON workspace_bootstrap_tokens
WHEN OLD.consumed_at IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'consumed bootstrap token is immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_pairing_session_no_reopen
BEFORE UPDATE OF status ON device_pairing_sessions
WHEN OLD.status <> 'open' AND NEW.status = 'open'
BEGIN
  SELECT RAISE(ABORT, 'pairing session cannot be reopened');
END;

CREATE TRIGGER IF NOT EXISTS trg_pairing_session_terminal
BEFORE UPDATE OF status ON device_pairing_sessions
WHEN OLD.status IN ('cancelled', 'expired', 'rejected')
  AND NEW.status <> OLD.status
BEGIN
  SELECT RAISE(ABORT, 'terminal pairing session is immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_enrollment_result_immutable
BEFORE UPDATE ON device_enrollment_requests
WHEN OLD.status = 'completed'
BEGIN
  SELECT RAISE(ABORT, 'completed enrollment result is immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_devices_identity_immutable
BEFORE UPDATE OF id, workspace_id, signing_public_jwk, ecdh_public_jwk,
                 signing_key_id, ecdh_key_id, fingerprint_sha256 ON devices
WHEN NEW.id IS NOT OLD.id
  OR NEW.workspace_id IS NOT OLD.workspace_id
  OR NEW.signing_public_jwk IS NOT OLD.signing_public_jwk
  OR NEW.ecdh_public_jwk IS NOT OLD.ecdh_public_jwk
  OR NEW.signing_key_id IS NOT OLD.signing_key_id
  OR NEW.ecdh_key_id IS NOT OLD.ecdh_key_id
  OR NEW.fingerprint_sha256 IS NOT OLD.fingerprint_sha256
BEGIN
  SELECT RAISE(ABORT, 'device identity and key binding are immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_bootstrap_token_material_immutable
BEFORE UPDATE OF token_hash, expires_at, created_at ON workspace_bootstrap_tokens
BEGIN
  SELECT RAISE(ABORT, 'bootstrap token material is immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_pairing_session_binding_immutable
BEFORE UPDATE OF session_id, workspace_id, creator_device_id, code_hash,
                 nonce_hash, expires_at, created_at ON device_pairing_sessions
BEGIN
  SELECT RAISE(ABORT, 'pairing session binding is immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_enrollment_request_binding_immutable
BEFORE UPDATE OF request_id, kind, request_hash, claim_id, created_at ON device_enrollment_requests
BEGIN
  SELECT RAISE(ABORT, 'enrollment request binding is immutable');
END;

CREATE TRIGGER IF NOT EXISTS trg_devices_no_approved_downgrade
BEFORE UPDATE OF status ON devices
WHEN OLD.status = 'approved' AND NEW.status = 'pending'
BEGIN
  SELECT RAISE(ABORT, 'approved device cannot return to pending');
END;
