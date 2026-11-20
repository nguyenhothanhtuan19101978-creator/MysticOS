-- Supports the scheduled, bounded scan of expired device challenges.
CREATE INDEX IF NOT EXISTS idx_challenges_expiry
  ON challenges(expires_at);
