-- 40.17.18: durable receipt signing outbox and lease state machine.
-- Additive only. Apply to local D1 test runtime through the normal test harness;
-- this migration is not authorized for remote/production D1.
PRAGMA foreign_keys = ON;

CREATE TABLE enrollment_signing_jobs (
  job_id TEXT PRIMARY KEY CHECK (
    length(job_id) = 36 AND
    substr(job_id, 9, 1) = '-' AND
    substr(job_id, 14, 1) = '-' AND
    substr(job_id, 15, 1) = '4' AND
    substr(job_id, 19, 1) = '-' AND
    substr(job_id, 20, 1) IN ('8', '9', 'a', 'b') AND
    substr(job_id, 24, 1) = '-' AND
    job_id NOT GLOB '*[^0-9a-f-]*'
  ),
  request_id TEXT NOT NULL UNIQUE
    REFERENCES device_enrollment_requests(request_id),
  key_id TEXT NOT NULL CHECK (length(key_id) BETWEEN 1 AND 128),
  purpose TEXT NOT NULL
    CHECK (purpose = 'mysticos.shared-notes.enrollment-receipt.v1'),
  algorithm TEXT NOT NULL CHECK (algorithm = 'ECDSA_SHA_256'),
  payload_json TEXT NOT NULL CHECK (
    json_valid(payload_json) AND json_type(payload_json) = 'object'
    AND length(CAST(payload_json AS BLOB)) BETWEEN 1 AND 16384
  ),
  payload_sha256 TEXT NOT NULL CHECK (
    length(payload_sha256) = 64 AND payload_sha256 NOT GLOB '*[^0-9a-f]*'
  ),
  status TEXT NOT NULL CHECK (
    status IN ('pending', 'signing', 'signed', 'quarantined')
  ),
  lease_token TEXT UNIQUE,
  lease_expires_at TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  signature_p1363_hex TEXT CHECK (
    signature_p1363_hex IS NULL OR (
      length(signature_p1363_hex) = 128 AND
      signature_p1363_hex NOT GLOB '*[^0-9a-f]*'
    )
  ),
  signed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (
    (status = 'pending' AND lease_token IS NULL AND lease_expires_at IS NULL
      AND signature_p1363_hex IS NULL AND signed_at IS NULL)
    OR
    (status = 'signing' AND lease_token IS NOT NULL AND lease_expires_at IS NOT NULL
      AND signature_p1363_hex IS NULL AND signed_at IS NULL)
    OR
    (status = 'signed' AND lease_token IS NULL AND lease_expires_at IS NULL
      AND signature_p1363_hex IS NOT NULL AND signed_at IS NOT NULL)
    OR
    (status = 'quarantined' AND lease_token IS NULL AND lease_expires_at IS NULL
      AND signature_p1363_hex IS NULL AND signed_at IS NULL)
  )
);

CREATE INDEX idx_enrollment_signing_jobs_claim
  ON enrollment_signing_jobs(status, lease_expires_at, created_at);

CREATE TRIGGER trg_enrollment_signing_job_binding_immutable
BEFORE UPDATE OF job_id, request_id, key_id, purpose, algorithm,
                 payload_json, payload_sha256, created_at
ON enrollment_signing_jobs
BEGIN
  SELECT RAISE(ABORT, 'enrollment signing job binding is immutable');
END;

CREATE TRIGGER trg_enrollment_signing_job_terminal
BEFORE UPDATE ON enrollment_signing_jobs
WHEN OLD.status IN ('signed', 'quarantined')
BEGIN
  SELECT RAISE(ABORT, 'terminal enrollment signing job is immutable');
END;

CREATE TRIGGER trg_enrollment_signing_job_state_transition
BEFORE UPDATE OF status ON enrollment_signing_jobs
WHEN NOT (
  (OLD.status = 'pending' AND NEW.status = 'signing')
  OR (OLD.status = 'signing' AND NEW.status IN ('signing', 'pending', 'signed', 'quarantined'))
)
BEGIN
  SELECT RAISE(ABORT, 'invalid enrollment signing job state transition');
END;

CREATE TRIGGER trg_enrollment_signing_job_no_delete
BEFORE DELETE ON enrollment_signing_jobs
BEGIN
  SELECT RAISE(ABORT, 'enrollment signing jobs are append-only');
END;
